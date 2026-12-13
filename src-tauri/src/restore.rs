//! Restore from a backup (Settings → Files and safety → Restore…; spec docs/specs/2026-12-14-restore.md).
//! A restore puts back exactly what a backup holds, for one day or the whole journal, never mixed
//! line by line. It saves a copy of now first (`before-restore-…`, never thinned), checks the backup
//! before touching anything, replaces file by file (each one atomically, not a folder swap: Windows
//! won't rename a folder Obsidian is watching), puts everything back if any file fails, and the page
//! offers Undo (a restore from the copy). Only the dashboard's own folders are touched, never
//! `.dashboard/` (the logs and settings stay as they are now). The page sends names, never paths.

use std::{
    collections::BTreeMap,
    fs,
    io::Read,
    path::{Path, PathBuf},
};

use serde::Serialize;
use tauri::State;

use crate::{
    files::FILES,
    places::Places,
    safety::{backup, checked_name, files_under, replace, Existing, OWN_FOLDERS},
};

fn message(error: impl std::fmt::Display) -> String {
    error.to_string()
}

/// The folders a restore puts back: the dashboard's own, without `.dashboard/`.
fn restorable(relative: &Path) -> bool {
    let first = relative.components().next().map(|c| c.as_os_str().to_string_lossy().into_owned());
    matches!(first.as_deref(), Some(f) if OWN_FOLDERS.contains(&f) && f != ".dashboard")
        && relative.extension().is_some_and(|e| e == "md")
}

/// "Days/2026/2026-12-10.md" for a date, after checking it is one.
fn day_path(date: &str) -> Result<PathBuf, String> {
    let b = date.as_bytes();
    let ok = b.len() == 10 && b[4] == b'-' && b[7] == b'-' && b.iter().enumerate().all(|(i, c)| i == 4 || i == 7 || c.is_ascii_digit());
    if !ok {
        return Err(format!("Not a date: {date}"));
    }
    Ok(PathBuf::from("Days").join(&date[..4]).join(format!("{date}.md")))
}

/// The backup's journal files, checked: every name inside the journal, every `.md` readable text.
/// Anything wrong stops here, before a file is touched.
fn read_backup(zip_path: &Path) -> Result<BTreeMap<PathBuf, Vec<u8>>, String> {
    let file = fs::File::open(zip_path).map_err(|e| format!("The backup can't be opened: {e}"))?;
    let mut zip = zip::ZipArchive::new(file).map_err(|e| format!("The backup isn't a readable zip: {e}"))?;
    let mut out = BTreeMap::new();
    for i in 0..zip.len() {
        let mut entry = zip.by_index(i).map_err(message)?;
        if entry.is_dir() {
            continue;
        }
        let Some(relative) = entry.enclosed_name() else {
            return Err(format!("The backup has a file outside the journal: {}", entry.name()));
        };
        if !restorable(&relative) {
            continue;
        }
        let mut bytes = Vec::new();
        entry.read_to_end(&mut bytes).map_err(message)?;
        if std::str::from_utf8(&bytes).is_err() {
            return Err(format!("{} in the backup isn't readable text", relative.display()));
        }
        out.insert(relative, bytes);
    }
    Ok(out)
}

/// The journal's restorable files now.
fn read_now(root: &Path) -> Result<BTreeMap<PathBuf, Vec<u8>>, String> {
    let mut found = Vec::new();
    for own in OWN_FOLDERS.iter().filter(|f| **f != ".dashboard") {
        let dir = root.join(own);
        if dir.is_dir() {
            files_under(root, &dir, &mut found).map_err(message)?;
        }
    }
    let mut out = BTreeMap::new();
    for relative in found.into_iter().filter(|r| restorable(r)) {
        out.insert(relative.clone(), fs::read(root.join(&relative)).map_err(message)?);
    }
    Ok(out)
}

fn lines(bytes: &[u8]) -> usize {
    String::from_utf8_lossy(bytes).lines().filter(|l| !l.trim().is_empty()).count()
}

/// The backups in the folder, by name (no ".zip"); the page sorts and words them.
#[tauri::command]
pub fn list_backups(places: State<Places>) -> Result<Vec<String>, String> {
    let folder = places.backups()?;
    let Ok(entries) = fs::read_dir(&folder) else { return Ok(vec![]) };
    Ok(entries
        .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().into_owned()))
        .filter_map(|n| n.strip_suffix(".zip").map(str::to_owned))
        .filter(|n| checked_name(n).is_ok())
        .collect())
}

/// One journal file that differs between a backup and now (`then`/`now`: its lines; none = no file).
#[derive(Serialize, Debug, PartialEq)]
pub struct Difference {
    path: String,
    then: Option<usize>,
    now: Option<usize>,
}

#[tauri::command]
pub fn compare_backup(places: State<Places>, name: String) -> Result<Vec<Difference>, String> {
    let zip = places.backups()?.join(format!("{}.zip", checked_name(&name)?));
    compare(&read_backup(&zip)?, &read_now(&places.vault()?)?)
}

fn compare(then: &BTreeMap<PathBuf, Vec<u8>>, now: &BTreeMap<PathBuf, Vec<u8>>) -> Result<Vec<Difference>, String> {
    let mut paths: Vec<&PathBuf> = then.keys().chain(now.keys()).collect();
    paths.sort();
    paths.dedup();
    Ok(paths
        .into_iter()
        .filter(|p| then.get(*p) != now.get(*p))
        .map(|p| Difference {
            path: p.to_string_lossy().replace('\\', "/"),
            then: then.get(p).map(|b| lines(b)),
            now: now.get(p).map(|b| lines(b)),
        })
        .collect())
}

/// Restores `name` (one `day`, or everything) after saving the journal to `<safety>.zip`.
/// Returns the safety copy's name, which Undo restores from.
#[tauri::command]
pub fn restore_backup(places: State<Places>, name: String, day: Option<String>, safety: String) -> Result<String, String> {
    let folder = places.backups()?;
    let zip = folder.join(format!("{}.zip", checked_name(&name)?));
    restore(&places.vault()?, &folder, &zip, day.as_deref(), checked_name(&safety)?)?;
    Ok(safety)
}

fn restore(root: &Path, folder: &Path, zip: &Path, day: Option<&str>, safety: &str) -> Result<(), String> {
    if !root.is_dir() {
        return Err(format!("The journal folder isn't there: {}", root.display()));
    }
    let then = read_backup(zip)?; // checked before anything changes
    let _files = FILES.write().unwrap_or_else(|e| e.into_inner()); // the page's saves wait from here on
    let now = read_now(root)?;
    let only = day.map(day_path).transpose()?;
    let in_scope = |p: &PathBuf| only.as_ref().is_none_or(|o| o == p);

    // What changes: files to write (backup differs) and files to remove (not in the backup).
    let mut writes: Vec<(&PathBuf, &Vec<u8>)> = then.iter().filter(|(p, b)| in_scope(p) && now.get(*p) != Some(*b)).collect();
    writes.sort();
    let removes: Vec<&PathBuf> = now.keys().filter(|p| in_scope(p) && !then.contains_key(*p)).collect();
    if writes.is_empty() && removes.is_empty() {
        return Ok(());
    }

    backup(root, folder, safety, false, Existing::Keep)?; // the copy of now, before anything changes

    let mut done: Vec<&PathBuf> = Vec::new();
    let result = (|| -> Result<(), String> {
        for (relative, bytes) in &writes {
            put(root, relative, bytes)?;
            done.push(relative);
        }
        for relative in &removes {
            fs::remove_file(root.join(relative)).map_err(message)?;
            done.push(relative);
        }
        Ok(())
    })();
    if let Err(error) = result {
        // Put back what was already changed, from what was read before (the copy holds it too).
        for relative in done {
            let _ = match now.get(relative) {
                Some(bytes) => put(root, relative, bytes),
                None => fs::remove_file(root.join(relative)).map_err(message),
            };
        }
        return Err(format!("{error}. Nothing was changed"));
    }
    Ok(())
}

/// Writes one file atomically: a temp file beside it, then renamed over it.
fn put(root: &Path, relative: &Path, bytes: &[u8]) -> Result<(), String> {
    let target = root.join(relative);
    let dir = target.parent().ok_or("The path has no folder")?;
    fs::create_dir_all(dir).map_err(message)?;
    let temp = dir.join(format!(".{}.restore.tmp", target.file_name().unwrap_or_default().to_string_lossy()));
    fs::write(&temp, bytes).map_err(message)?;
    replace(&temp, &target).inspect_err(|_| {
        let _ = fs::remove_file(&temp);
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use zip::{write::SimpleFileOptions, ZipWriter};

    fn place(tag: &str) -> (PathBuf, PathBuf, PathBuf) {
        let base = std::env::temp_dir().join(format!("dash-restore-{tag}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let (root, folder) = (base.join("Journal"), base.join("Backups"));
        fs::create_dir_all(root.join("Days/2026")).unwrap();
        fs::create_dir_all(root.join(".dashboard")).unwrap();
        fs::create_dir_all(&folder).unwrap();
        (base, root, folder)
    }

    fn zip_of(path: &Path, files: &[(&str, &str)]) {
        let mut zip = ZipWriter::new(fs::File::create(path).unwrap());
        for (name, text) in files {
            zip.start_file(*name, SimpleFileOptions::default()).unwrap();
            zip.write_all(text.as_bytes()).unwrap();
        }
        zip.finish().unwrap();
    }

    fn write(root: &Path, rel: &str, text: &str) {
        fs::create_dir_all(root.join(rel).parent().unwrap()).unwrap();
        fs::write(root.join(rel), text).unwrap();
    }

    fn read(root: &Path, rel: &str) -> Option<String> {
        fs::read_to_string(root.join(rel)).ok()
    }

    #[test]
    fn everything_puts_back_the_backup_removes_new_days_and_keeps_dashboard() {
        let (base, root, folder) = place("all");
        zip_of(&folder.join("2026-12-13.zip"), &[("Days/2026/2026-12-10.md", "- a\n- b\n"), ("Journal/Future.md", "- f\n"), (".dashboard/settings.json", "{\"old\":1}")]);
        write(&root, "Days/2026/2026-12-10.md", "- a\n");
        write(&root, "Days/2026/2026-12-14.md", "- new\n");
        write(&root, "Journal/Future.md", "- f\n");
        write(&root, ".dashboard/settings.json", "{\"now\":1}");
        write(&root, "Other/notes.md", "mine");

        let diff = compare(&read_backup(&folder.join("2026-12-13.zip")).unwrap(), &read_now(&root).unwrap()).unwrap();
        assert_eq!(diff, vec![
            Difference { path: "Days/2026/2026-12-10.md".into(), then: Some(2), now: Some(1) },
            Difference { path: "Days/2026/2026-12-14.md".into(), then: None, now: Some(1) },
        ]);

        restore(&root, &folder, &folder.join("2026-12-13.zip"), None, "before-restore-2026-12-14-0240").unwrap();
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- a\n- b\n"));
        assert_eq!(read(&root, "Days/2026/2026-12-14.md"), None, "a day made since is removed");
        assert_eq!(read(&root, ".dashboard/settings.json").as_deref(), Some("{\"now\":1}"), ".dashboard stays");
        assert_eq!(read(&root, "Other/notes.md").as_deref(), Some("mine"), "not the dashboard's: untouched");
        let copy = read_backup(&folder.join("before-restore-2026-12-14-0240.zip")).unwrap();
        assert!(copy.contains_key(Path::new("Days/2026/2026-12-14.md")), "the copy of now holds it");

        // Undo: a restore from the copy brings now back.
        restore(&root, &folder, &folder.join("before-restore-2026-12-14-0240.zip"), None, "before-restore-2026-12-14-0241").unwrap();
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- a\n"));
        assert_eq!(read(&root, "Days/2026/2026-12-14.md").as_deref(), Some("- new\n"));
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn one_day_touches_only_that_file() {
        let (base, root, folder) = place("day");
        zip_of(&folder.join("2026-12-13.zip"), &[("Days/2026/2026-12-10.md", "- old\n"), ("Days/2026/2026-12-11.md", "- old\n")]);
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        write(&root, "Days/2026/2026-12-11.md", "- now\n");
        restore(&root, &folder, &folder.join("2026-12-13.zip"), Some("2026-12-10"), "before-restore-x").unwrap();
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- old\n"));
        assert_eq!(read(&root, "Days/2026/2026-12-11.md").as_deref(), Some("- now\n"));
        assert!(restore(&root, &folder, &folder.join("2026-12-13.zip"), Some("../x"), "before-restore-y").is_err());
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn a_bad_backup_changes_nothing() {
        let (base, root, folder) = place("bad");
        zip_of(&folder.join("evil.zip"), &[("Days/2026/2026-12-10.md", "- x\n"), ("../outside.md", "boo")]);
        fs::write(folder.join("junk.zip"), "not a zip").unwrap();
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        for name in ["evil", "junk"] {
            assert!(restore(&root, &folder, &folder.join(format!("{name}.zip")), None, &format!("before-restore-{name}")).is_err());
        }
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- now\n"));
        assert!(!folder.join("before-restore-evil.zip").exists(), "refused before the copy");
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn a_failure_halfway_puts_back_what_was_changed() {
        let (base, root, folder) = place("half");
        zip_of(&folder.join("b.zip"), &[("Days/2026/2026-12-10.md", "- old\n"), ("Days/2026/2026-12-11.md", "- old\n")]);
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        // The second file can't be written: its place is a folder.
        fs::create_dir_all(root.join("Days/2026/2026-12-11.md")).unwrap();
        fs::write(root.join("Days/2026/2026-12-11.md/x"), "").unwrap();
        let error = restore(&root, &folder, &folder.join("b.zip"), None, "before-restore-h").unwrap_err();
        assert!(error.ends_with("Nothing was changed"), "{error}");
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- now\n"), "put back");
        fs::remove_dir_all(base).unwrap();
    }
}
