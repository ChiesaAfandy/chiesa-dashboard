//! Keeping the journal safe on this PC:
//! - a daily zip of the whole vault in a folder outside it (not synced),
//!   keeping the newest `keep` zips;
//! - an error log in the app's log folder;
//! - where the journal and its backups are: `places.rs` (no path comes from the page);
//! - "Delete all data" (Settings → Files and safety): one zip first, then the
//!   folders the dashboard writes are removed. Nothing else in the folder is touched.

use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
};

use tauri::{AppHandle, Manager, State};

use crate::places::Places;
use zip::{write::SimpleFileOptions, ZipWriter};

fn message(error: impl std::fmt::Display) -> String {
    error.to_string()
}

/// Every file under `dir`, as paths relative to `root`.
fn files_under(root: &Path, dir: &Path, found: &mut Vec<PathBuf>) -> std::io::Result<()> {
    for entry in fs::read_dir(dir)? {
        let path = entry?.path();
        if path.is_dir() {
            files_under(root, &path, found)?;
        } else if let Ok(relative) = path.strip_prefix(root) {
            found.push(relative.to_path_buf());
        }
    }
    Ok(())
}

/// Zips the vault into `<folder>/<name>.zip` (written to a temp name first,
/// so a half-written zip never looks finished), then deletes the oldest
/// zips beyond `keep`. Returns the zip's path. Does nothing if today's exists.
/// A zip's name: letters, digits and dashes ("2026-12-13", "before-delete-2026-12-13-2010").
fn checked_name(name: &str) -> Result<&str, String> {
    let ok = !name.is_empty() && name.len() <= 60 && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '-');
    if ok { Ok(name) } else { Err(format!("Not a backup name: {name}")) }
}

#[tauri::command]
pub fn backup_vault(places: State<Places>, name: String, keep: usize) -> Result<String, String> {
    backup(&places.vault()?, &places.backups()?, &name, keep)
}

fn backup(root: &Path, folder: &Path, name: &str, keep: usize) -> Result<String, String> {
    let name = checked_name(name)?;
    fs::create_dir_all(folder).map_err(message)?;
    let target = folder.join(format!("{name}.zip"));
    if target.exists() {
        return Ok(target.to_string_lossy().into_owned());
    }

    let mut files = Vec::new();
    files_under(root, root, &mut files).map_err(message)?;

    let temp = folder.join(format!(".{name}.zip.tmp"));
    let mut zip = ZipWriter::new(fs::File::create(&temp).map_err(message)?);
    let options = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
    for relative in files {
        let mut text = Vec::new();
        fs::File::open(root.join(&relative)).and_then(|mut f| f.read_to_end(&mut text)).map_err(message)?;
        zip.start_file(relative.to_string_lossy().replace('\\', "/"), options).map_err(message)?;
        zip.write_all(&text).map_err(message)?;
    }
    zip.finish().map_err(message)?;
    fs::rename(&temp, &target).map_err(message)?;

    // Keep the newest daily ones (names are dates, so they sort by age).
    // Other zips here ("before-delete-…") are never pruned.
    let mut zips: Vec<PathBuf> = fs::read_dir(folder)
        .map_err(message)?
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "zip"))
        .filter(|p| p.file_name().is_some_and(|n| n.to_string_lossy().starts_with(|c: char| c.is_ascii_digit())))
        .collect();
    zips.sort();
    while zips.len() > keep {
        let _ = fs::remove_file(zips.remove(0));
    }
    Ok(target.to_string_lossy().into_owned())
}

/// The folders the dashboard writes in the journal folder. "Delete all data"
/// removes these and nothing else (a .rar or an Obsidian folder there stays).
const OWN_FOLDERS: [&str; 4] = ["Days", "Months", "Journal", ".dashboard"];

/// Settings → "Delete all data": zips the whole journal folder to
/// `<folder>/<name>.zip` first, then removes the dashboard's own folders.
/// Stops before deleting anything if the zip fails. Returns the zip's path.
#[tauri::command]
pub fn delete_all_data(places: State<Places>, name: String) -> Result<String, String> {
    delete_all(&places.vault()?, &places.backups()?, &name)
}

fn delete_all(root: &Path, folder: &Path, name: &str) -> Result<String, String> {
    if !root.is_dir() {
        return Err(format!("The journal folder isn't there: {}", root.display()));
    }
    let zip = backup(root, folder, name, usize::MAX)?;
    for own in OWN_FOLDERS {
        let path = root.join(own);
        if path.is_dir() {
            fs::remove_dir_all(&path).map_err(message)?;
        }
    }
    Ok(zip)
}

/// The newest backup's file name (e.g. "2026-11-17.zip"), if any.
#[tauri::command]
pub fn last_backup(places: State<Places>) -> Option<String> {
    newest(&places.backups().ok()?)
}

fn newest(folder: &Path) -> Option<String> {
    let mut names: Vec<String> = fs::read_dir(folder)
        .ok()?
        .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().into_owned()))
        .filter(|n| n.ends_with(".zip") && n.starts_with(|c: char| c.is_ascii_digit()))
        .collect();
    names.sort();
    names.pop()
}

/// The app's log folder (created when missing).
fn log_folder(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_log_dir().map_err(message)?;
    fs::create_dir_all(&dir).map_err(message)?;
    Ok(dir)
}

/// Adds one error to `errors.log` in the app's log folder.
#[tauri::command]
pub fn log_error(app: AppHandle, text: String) -> Result<(), String> {
    let path = log_folder(&app)?.join("errors.log");
    let mut file = fs::OpenOptions::new().create(true).append(true).open(path).map_err(message)?;
    writeln!(file, "{text}\n").map_err(message)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn delete_all_data_zips_first_and_keeps_other_files() {
        let base = std::env::temp_dir().join(format!("dash-delete-{}", std::process::id()));
        let vault = base.join("data");
        let backups = base.join("backups");
        fs::create_dir_all(vault.join("Days")).unwrap();
        fs::create_dir_all(vault.join("Journal/Archive")).unwrap();
        fs::create_dir_all(vault.join(".dashboard")).unwrap();
        fs::create_dir_all(vault.join(".obsidian")).unwrap();
        fs::write(vault.join("Days/2026-11-22.md"), "- [ ] a line").unwrap();
        fs::write(vault.join("Journal/Someday.md"), "idea").unwrap();
        fs::write(vault.join("mine.rar"), "not the dashboard's").unwrap();
        fs::create_dir_all(&backups).unwrap();
        fs::write(backups.join("2026-11-21.zip"), "").unwrap();

        let zip = delete_all(&vault, &backups, "before-delete-test").unwrap();

        assert!(Path::new(&zip).is_file(), "the zip is made first");
        assert!(!vault.join("Days").exists() && !vault.join("Journal").exists() && !vault.join(".dashboard").exists());
        assert!(vault.join("mine.rar").is_file() && vault.join(".obsidian").is_dir(), "files the dashboard didn't make stay");
        assert_eq!(newest(&backups), Some("2026-11-21.zip".into()), "the before-delete zip isn't the daily backup");
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn backup_names_stay_in_the_folder() {
        assert!(checked_name("2026-12-13").is_ok() && checked_name("before-delete-2026-12-13-2010").is_ok());
        assert!(checked_name("../2026").is_err() && checked_name("a/b").is_err() && checked_name("").is_err());
    }
}
