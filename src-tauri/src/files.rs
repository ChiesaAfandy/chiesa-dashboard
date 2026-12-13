//! Plain file access for the journal folder. The page gives paths inside the
//! journal folder ("Days/2026/2026-12-13.md"); Rust adds the folder (`places.rs`),
//! so nothing outside it can be read or written (audit 13 Dec, M5).
//! `src/platform/storage.tauri.ts` is the only caller.

use std::{
    fs,
    io::Write,
    path::PathBuf,
    time::UNIX_EPOCH,
};

use tauri::State;

use crate::places::{inside, Places};

/// The full path of a file in the journal folder.
fn full(places: &Places, path: &str) -> Result<PathBuf, String> {
    inside(&places.vault()?, path)
}

fn message(error: std::io::Error) -> String {
    error.to_string()
}

/// The file's text, or nothing when the file does not exist.
#[tauri::command]
pub fn read_text(places: State<Places>, path: String) -> Result<Option<String>, String> {
    match fs::read_to_string(full(&places, &path)?) {
        Ok(text) => Ok(Some(text)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(message(error)),
    }
}

/// Writes the whole file safely: first to a temp file next to it, then
/// swapped in. A crash can never leave a half-written day.
#[tauri::command]
pub fn write_text(places: State<Places>, path: String, text: String) -> Result<(), String> {
    let target = full(&places, &path)?;
    let folder = target.parent().ok_or("The path has no folder")?;
    fs::create_dir_all(folder).map_err(message)?;

    let name = target.file_name().ok_or("The path has no file name")?;
    let temp: PathBuf = folder.join(format!(".{}.tmp", name.to_string_lossy()));
    fs::write(&temp, text).map_err(message)?;
    fs::rename(&temp, &target).map_err(message)
}

/// Adds text at the end of a file, creating the file and its folder if needed.
#[tauri::command]
pub fn append_text(places: State<Places>, path: String, text: String) -> Result<(), String> {
    let path = full(&places, &path)?;
    if let Some(folder) = path.parent() {
        fs::create_dir_all(folder).map_err(message)?;
    }
    let mut file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(&path)
        .map_err(message)?;
    file.write_all(text.as_bytes()).map_err(message)
}

/// When the file last changed, in milliseconds; nothing when it does not exist.
#[tauri::command]
pub fn modified(places: State<Places>, path: String) -> Result<Option<u64>, String> {
    let Ok(info) = fs::metadata(full(&places, &path)?) else {
        return Ok(None);
    };
    let changed = info.modified().map_err(message)?;
    let since_1970 = changed.duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?;
    Ok(Some(since_1970.as_millis() as u64))
}

/// The names of the files in a folder; empty when the folder does not exist.
#[tauri::command]
pub fn list_dir(places: State<Places>, path: String) -> Result<Vec<String>, String> {
    let Ok(entries) = fs::read_dir(full(&places, &path)?) else {
        return Ok(Vec::new());
    };
    Ok(entries
        .filter_map(|entry| entry.ok())
        .filter(|entry| entry.path().is_file())
        .map(|entry| entry.file_name().to_string_lossy().into_owned())
        .collect())
}
