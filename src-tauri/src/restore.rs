//! Restore from a backup (Settings → Files and safety → Restore…; spec docs/specs/2026-12-14-restore.md).
//! A restore puts back exactly what a backup holds, for one day or the whole journal, never mixed
//! line by line. It saves a copy of now first (`before-restore-…`, never thinned), checks the backup
//! before touching anything, replaces file by file (each one atomically, not a folder swap: Windows
//! won't rename a folder Obsidian is watching), puts everything back if any file fails, and the page
//! offers Undo (a restore from the copy). Only the dashboard's own folders are touched, never
//! `.dashboard/` (the logs and settings stay as they are now). The page sends names, never paths.

use std::{
    collections::{BTreeMap, HashMap},
    fs,
    io::Read,
    path::{Component, Path, PathBuf},
};

use serde::{Deserialize, Serialize};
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

/// Paths compare as Windows does: one kind of slash, letter case ignored
/// ("Journal/future.md" renamed in Obsidian is the same file as "Journal/Future.md").
fn fold(path: &Path) -> String {
    path.to_string_lossy().replace('\\', "/").to_lowercase()
}

/// A file's fingerprint (FNV-1a, as text: a u64 doesn't fit a JS number), for Undo's "changed since".
fn fingerprint(bytes: &[u8]) -> String {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for b in bytes {
        h = (h ^ u64::from(*b)).wrapping_mul(0x0100_0000_01b3);
    }
    format!("{h:016x}")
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

/// The backup's journal files, checked: every name plainly inside the journal (no `..` anywhere,
/// no root), every `.md` readable text. Anything wrong stops here, before a file is touched.
fn read_backup(zip_path: &Path) -> Result<BTreeMap<PathBuf, Vec<u8>>, String> {
    let file = fs::File::open(zip_path).map_err(|e| format!("The backup can't be opened: {e}"))?;
    let mut zip = zip::ZipArchive::new(file).map_err(|e| format!("The backup isn't a readable zip: {e}"))?;
    let mut out = BTreeMap::new();
    for i in 0..zip.len() {
        let mut entry = zip.by_index(i).map_err(message)?;
        if entry.is_dir() {
            continue;
        }
        let relative = entry.enclosed_name().filter(|r| r.components().all(|c| matches!(c, Component::Normal(_))));
        let Some(relative) = relative else {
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

fn by_fold(files: &BTreeMap<PathBuf, Vec<u8>>) -> BTreeMap<String, (&PathBuf, &Vec<u8>)> {
    files.iter().map(|(p, b)| (fold(p), (p, b))).collect()
}

/// Journal lines ("- …", indented too), not the file's header ("mood:", "---").
fn lines(bytes: &[u8]) -> usize {
    String::from_utf8_lossy(bytes).lines().filter(|l| l.trim_start().starts_with("- ")).count()
}

/// A backup: its name (no ".zip") and when the zip was written (ms since 1970), which orders
/// them truly (a daily zip is named by journal day, a copy by the clock).
#[derive(Serialize, Debug)]
pub struct BackupFile {
    name: String,
    at: u64,
}

fn written_ms(path: &Path) -> u64 {
    fs::metadata(path).and_then(|m| m.modified()).ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_millis() as u64)
}

/// The backups in the folder; the page sorts and words them.
#[tauri::command]
pub fn list_backups(places: State<Places>) -> Result<Vec<BackupFile>, String> {
    let folder = places.backups()?;
    let Ok(entries) = fs::read_dir(&folder) else { return Ok(vec![]) };
    Ok(entries
        .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().into_owned()))
        .filter_map(|n| n.strip_suffix(".zip").map(str::to_owned))
        .filter(|n| checked_name(n).is_ok())
        .map(|name| BackupFile { at: written_ms(&folder.join(format!("{name}.zip"))), name })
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
    Ok(compare(&read_backup(&zip)?, &read_now(&places.vault()?)?))
}

fn compare(then: &BTreeMap<PathBuf, Vec<u8>>, now: &BTreeMap<PathBuf, Vec<u8>>) -> Vec<Difference> {
    let (then, now) = (by_fold(then), by_fold(now));
    let mut keys: Vec<&String> = then.keys().chain(now.keys()).collect();
    keys.sort();
    keys.dedup();
    keys.into_iter()
        .filter(|k| then.get(*k).map(|t| t.1) != now.get(*k).map(|n| n.1))
        .map(|k| Difference {
            path: then.get(k).or(now.get(k)).map(|(p, _)| p.to_string_lossy().replace('\\', "/")).unwrap_or_default(),
            then: then.get(k).map(|(_, b)| lines(b)),
            now: now.get(k).map(|(_, b)| lines(b)),
        })
        .collect()
}

/// A file a restore changed: what it holds after (`after`: its fingerprint; none = removed).
#[derive(Serialize, Deserialize, Debug, Clone, PartialEq)]
pub struct Touched {
    path: String,
    after: Option<String>,
}

/// What a restore did: the copy of now it made first (Undo restores from it) and the files it changed.
#[derive(Serialize, Debug)]
pub struct Restored {
    safety: String,
    touched: Vec<Touched>,
}

/// Restores `name` (one `day`, or everything). `safety` names the copy of now
/// ("before-restore-…"; a free name is picked if it's taken). None: nothing differed, nothing done.
#[tauri::command]
pub fn restore_backup(places: State<Places>, name: String, day: Option<String>, safety: String) -> Result<Option<Restored>, String> {
    let folder = places.backups()?;
    let then = read_backup(&folder.join(format!("{}.zip", checked_name(&name)?)))?;
    let only = day.as_deref().map(day_path).transpose()?.map(|p| fold(&p));
    apply(&places.vault()?, &folder, &then, |k| only.as_ref().is_none_or(|o| o == k), &safety, None, &name)
}

/// Undo of a restore: puts back only the files it changed, from its copy of now, and only if
/// none of them changed since (else nothing is done).
#[tauri::command]
pub fn undo_restore(places: State<Places>, safety: String, touched: Vec<Touched>, copy: String) -> Result<Option<Restored>, String> {
    let folder = places.backups()?;
    undo(&places.vault()?, &folder, &safety, &touched, &copy)
}

fn undo(root: &Path, folder: &Path, safety: &str, touched: &[Touched], copy: &str) -> Result<Option<Restored>, String> {
    let zip = folder.join(format!("{}.zip", checked_name(safety)?));
    if !zip.exists() {
        return Err("The copy this Undo needs isn't in Backups any more, so nothing was undone.".into());
    }
    let then = read_backup(&zip)?;
    let expected: HashMap<String, Option<String>> = touched.iter().map(|t| (fold(Path::new(&t.path)), t.after.clone())).collect();
    apply(root, folder, &then, |k| expected.contains_key(k), copy, Some(&expected), safety)
}

/// A free name for the copy of now: it must be a "before-restore-…" name, never an existing zip.
fn free_name(folder: &Path, wanted: &str) -> Result<String, String> {
    let wanted = checked_name(wanted)?;
    if !wanted.starts_with("before-restore-") {
        return Err(format!("Not a name for a copy before a restore: {wanted}"));
    }
    (1..100)
        .map(|n| if n == 1 { wanted.to_owned() } else { format!("{wanted}-{n}") })
        .find(|n| !folder.join(format!("{n}.zip")).exists())
        .ok_or_else(|| "No free name for the copy of now".into())
}

fn apply(
    root: &Path,
    folder: &Path,
    then: &BTreeMap<PathBuf, Vec<u8>>,
    in_scope: impl Fn(&str) -> bool,
    safety: &str,
    expected: Option<&HashMap<String, Option<String>>>,
    source: &str,
) -> Result<Option<Restored>, String> {
    if !root.is_dir() {
        return Err(format!("The journal folder isn't there: {}", root.display()));
    }
    if !checked_name(safety)?.starts_with("before-restore-") {
        return Err(format!("Not a name for a copy before a restore: {safety}"));
    }
    let _files = FILES.write().unwrap_or_else(|e| e.into_inner()); // the page's saves wait from here on
    let now_files = read_now(root)?;
    let (then_f, now_f) = (by_fold(then), by_fold(&now_files));

    if let Some(expected) = expected {
        for (key, after) in expected {
            if now_f.get(key).map(|(_, b)| fingerprint(b)) != *after {
                return Err("It was changed again since, so nothing was undone.".into());
            }
        }
    }

    // What changes. A write keeps the file's name as it is now (its letter case); a remove is
    // a file now that the backup doesn't have, compared without case, so a rename isn't lost.
    let writes: Vec<(&String, PathBuf, &Vec<u8>)> = then_f
        .iter()
        .filter(|(k, (_, b))| in_scope(k) && now_f.get(*k).map(|n| n.1) != Some(*b))
        .map(|(k, (p, b))| (k, now_f.get(k).map_or_else(|| (*p).clone(), |n| n.0.clone()), *b))
        .collect();
    let removes: Vec<(&String, &PathBuf)> = now_f.iter().filter(|(k, _)| in_scope(k) && !then_f.contains_key(*k)).map(|(k, (p, _))| (k, *p)).collect();
    if writes.is_empty() && removes.is_empty() {
        return Ok(None);
    }

    let safety = free_name(folder, safety)?;
    backup(root, folder, &safety, false, Existing::Keep)?; // the name is free, so this is always a new copy

    // Each file is checked against what was read just before: a change made meanwhile (Obsidian) stops it.
    let unchanged = |key: &String, path: &Path| -> Result<(), String> {
        if fs::read(root.join(path)).ok().as_ref() != now_f.get(key).map(|n| n.1) {
            return Err(format!("{} changed in another app meanwhile", path.display()));
        }
        Ok(())
    };
    let mut done: Vec<(&String, PathBuf)> = Vec::new();
    let result = (|| -> Result<(), String> {
        for (key, path, bytes) in &writes {
            unchanged(key, path)?;
            put(root, path, bytes)?;
            done.push((key, path.clone()));
        }
        for (key, path) in &removes {
            unchanged(key, path)?;
            fs::remove_file(root.join(path)).map_err(message)?;
            done.push((key, (*path).clone()));
        }
        Ok(())
    })();
    if let Err(error) = result {
        // Put back what was already changed, from what was read before.
        let failed: Vec<String> = done
            .into_iter()
            .filter_map(|(key, path)| {
                let back = match now_f.get(key) {
                    Some((_, bytes)) => put(root, &path, bytes),
                    None => fs::remove_file(root.join(&path)).map_err(message),
                };
                back.err().map(|_| path.to_string_lossy().replace('\\', "/"))
            })
            .collect();
        if failed.is_empty() {
            return Err(format!("{error}. Nothing was changed"));
        }
        return Err(format!("{error}. Some files couldn't be put back ({}); your journal as it was is in {safety}.zip", failed.join(", ")));
    }

    let touched = writes
        .iter()
        .map(|(_, p, b)| Touched { path: p.to_string_lossy().replace('\\', "/"), after: Some(fingerprint(b)) })
        .chain(removes.iter().map(|(_, p)| Touched { path: p.to_string_lossy().replace('\\', "/"), after: None }))
        .collect();
    prune_copies(folder, &[&safety, source], std::time::SystemTime::now());
    Ok(Some(Restored { safety, touched }))
}

/// How many "before a restore" copies are kept, at least.
const COPIES_KEPT: usize = 10;
/// A copy from the last day is always kept: an Undo still on the stack may need it.
const COPIES_RECENT: std::time::Duration = std::time::Duration::from_secs(24 * 60 * 60);

/// Removes "before-restore-…" copies beyond the newest 10 that are also over a day old;
/// never one named in `keep` (the copy just made, the backup restored from), never a daily
/// or a "before-delete-…" zip.
fn prune_copies(folder: &Path, keep: &[&str], now: std::time::SystemTime) {
    let Ok(entries) = fs::read_dir(folder) else { return };
    let mut copies: Vec<(u64, String)> = entries
        .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().into_owned()))
        .filter_map(|n| n.strip_prefix("before-restore-").and_then(|r| r.strip_suffix(".zip")).map(|_| n.clone()))
        .map(|n| (written_ms(&folder.join(&n)), n))
        .collect();
    copies.sort(); // oldest first, by when written
    let cutoff = now.checked_sub(COPIES_RECENT).and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_millis() as u64);
    let extra = copies.len().saturating_sub(COPIES_KEPT);
    for (at, name) in copies.into_iter().take(extra) {
        let base = name.trim_end_matches(".zip");
        if at < cutoff && !keep.contains(&base) {
            let _ = fs::remove_file(folder.join(&name));
        }
    }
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

    /// The command without Tauri: restore `name` (a day or everything).
    fn run(root: &Path, folder: &Path, name: &str, day: Option<&str>, safety: &str) -> Result<Option<Restored>, String> {
        let then = read_backup(&folder.join(format!("{name}.zip")))?;
        let only = day.map(day_path).transpose()?.map(|p| fold(&p));
        apply(root, folder, &then, |k| only.as_ref().is_none_or(|o| o == k), safety, None, name)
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

        let diff = compare(&read_backup(&folder.join("2026-12-13.zip")).unwrap(), &read_now(&root).unwrap());
        assert_eq!(diff, vec![
            Difference { path: "Days/2026/2026-12-10.md".into(), then: Some(2), now: Some(1) }, // "- " lines only
            Difference { path: "Days/2026/2026-12-14.md".into(), then: None, now: Some(1) },
        ]);

        let done = run(&root, &folder, "2026-12-13", None, "before-restore-2026-12-14-024000").unwrap().unwrap();
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- a\n- b\n"));
        assert_eq!(read(&root, "Days/2026/2026-12-14.md"), None, "a day made since is removed");
        assert_eq!(read(&root, ".dashboard/settings.json").as_deref(), Some("{\"now\":1}"), ".dashboard stays");
        assert_eq!(read(&root, "Other/notes.md").as_deref(), Some("mine"), "not the dashboard's: untouched");
        assert_eq!(done.touched.len(), 2);

        // Undo: only the touched files come back from the copy.
        undo(&root, &folder, &done.safety, &done.touched, "before-restore-2026-12-14-024001").unwrap().unwrap();
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- a\n"));
        assert_eq!(read(&root, "Days/2026/2026-12-14.md").as_deref(), Some("- new\n"));
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn undo_refuses_after_a_later_edit() {
        let (base, root, folder) = place("later");
        zip_of(&folder.join("b.zip"), &[("Days/2026/2026-12-10.md", "- old\n")]);
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        let done = run(&root, &folder, "b", None, "before-restore-x").unwrap().unwrap();
        write(&root, "Days/2026/2026-12-10.md", "- old\n- written after the restore\n");
        let error = undo(&root, &folder, &done.safety, &done.touched, "before-restore-y").unwrap_err();
        assert!(error.contains("changed again since"), "{error}");
        let gone = undo(&root, &folder, "before-restore-missing", &done.touched, "before-restore-z").unwrap_err();
        assert!(gone.contains("isn't in Backups any more"), "{gone}");
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- old\n- written after the restore\n"));
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn one_day_touches_only_that_file() {
        let (base, root, folder) = place("day");
        zip_of(&folder.join("2026-12-13.zip"), &[("Days/2026/2026-12-10.md", "- old\n"), ("Days/2026/2026-12-11.md", "- old\n")]);
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        write(&root, "Days/2026/2026-12-11.md", "- now\n");
        run(&root, &folder, "2026-12-13", Some("2026-12-10"), "before-restore-x").unwrap();
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- old\n"));
        assert_eq!(read(&root, "Days/2026/2026-12-11.md").as_deref(), Some("- now\n"));
        assert!(run(&root, &folder, "2026-12-13", Some("../x"), "before-restore-y").is_err());
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn a_bad_backup_changes_nothing() {
        let (base, root, folder) = place("bad");
        zip_of(&folder.join("evil.zip"), &[("Days/2026/2026-12-10.md", "- x\n"), ("../outside.md", "boo")]);
        zip_of(&folder.join("inner.zip"), &[("Days/2026/2026-12-10.md", "- x\n"), ("Days/../.dashboard/settings.md", "boo")]);
        fs::write(folder.join("junk.zip"), "not a zip").unwrap();
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        for name in ["evil", "inner", "junk"] {
            assert!(run(&root, &folder, name, None, &format!("before-restore-{name}")).is_err(), "{name}");
            assert!(!folder.join(format!("before-restore-{name}.zip")).exists(), "refused before the copy");
        }
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- now\n"));
        assert!(!root.join(".dashboard/settings.md").exists());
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
        let error = run(&root, &folder, "b", None, "before-restore-h").unwrap_err();
        assert!(error.ends_with("Nothing was changed"), "{error}");
        assert_eq!(read(&root, "Days/2026/2026-12-10.md").as_deref(), Some("- now\n"), "put back");
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn a_page_renamed_in_another_case_is_restored_not_lost() {
        let (base, root, folder) = place("case");
        zip_of(&folder.join("b.zip"), &[("Journal/Future.md", "- then\n")]);
        write(&root, "Journal/future.md", "- now\n");
        let diff = compare(&read_backup(&folder.join("b.zip")).unwrap(), &read_now(&root).unwrap());
        assert_eq!(diff.len(), 1, "one file, not a missing one and a new one");
        run(&root, &folder, "b", None, "before-restore-c").unwrap();
        assert_eq!(read(&root, "Journal/future.md").as_deref(), Some("- then\n"), "written over its own name");
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn the_copy_of_now_always_gets_a_free_name_and_nothing_to_do_makes_none() {
        let (base, root, folder) = place("names");
        zip_of(&folder.join("b.zip"), &[("Days/2026/2026-12-10.md", "- old\n")]);
        write(&root, "Days/2026/2026-12-10.md", "- now\n");
        fs::write(folder.join("before-restore-same.zip"), "taken").unwrap();
        let done = run(&root, &folder, "b", None, "before-restore-same").unwrap().unwrap();
        assert_eq!(done.safety, "before-restore-same-2");
        assert_eq!(fs::read(folder.join("before-restore-same.zip")).unwrap(), b"taken", "never written over");
        assert!(run(&root, &folder, "b", None, "2026-12-14").is_err(), "only before-restore names");
        assert!(run(&root, &folder, "b", None, "before-restore-again").unwrap().is_none(), "same as now: nothing done");
        assert!(!folder.join("before-restore-again.zip").exists());

        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn old_copies_beyond_ten_go_recent_and_named_ones_stay() {
        let (base, _root, folder) = place("prune");
        for i in 0..14 {
            fs::write(folder.join(format!("before-restore-2026-01-01-0000{i:02}.zip")), "").unwrap();
        }
        fs::write(folder.join("before-delete-2026-01-01-0000.zip"), "").unwrap();
        fs::write(folder.join("2026-01-01.zip"), "").unwrap();
        let count = || fs::read_dir(&folder).unwrap().filter(|e| e.as_ref().unwrap().file_name().to_string_lossy().starts_with("before-restore-")).count();

        prune_copies(&folder, &[], std::time::SystemTime::now());
        assert_eq!(count(), 14, "all written in the last day: an Undo may need them");

        let later = std::time::SystemTime::now() + std::time::Duration::from_secs(2 * 24 * 60 * 60);
        prune_copies(&folder, &["before-restore-2026-01-01-000000"], later);
        assert_eq!(count(), 11, "the newest 10, plus the one kept by name");
        assert!(folder.join("before-restore-2026-01-01-000000.zip").exists());
        assert!(folder.join("before-delete-2026-01-01-0000.zip").exists() && folder.join("2026-01-01.zip").exists());
        fs::remove_dir_all(base).unwrap();
    }
}
