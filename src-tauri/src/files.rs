//! Plain file access for the journal folder. The UI gives full paths;
//! `src/platform/storage.tauri.ts` is the only caller.

use std::{
    fs,
    io::Write,
    path::{Path, PathBuf},
    time::UNIX_EPOCH,
};

fn message(error: std::io::Error) -> String {
    error.to_string()
}

/// The file's text, or nothing when the file does not exist.
#[tauri::command]
pub fn read_text(path: String) -> Result<Option<String>, String> {
    match fs::read_to_string(&path) {
        Ok(text) => Ok(Some(text)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(message(error)),
    }
}

/// Writes the whole file safely: first to a temp file next to it, then
/// swapped in. A crash can never leave a half-written day.
#[tauri::command]
pub fn write_text(path: String, text: String) -> Result<(), String> {
    let target = Path::new(&path);
    let folder = target.parent().ok_or("The path has no folder")?;
    fs::create_dir_all(folder).map_err(message)?;

    let name = target.file_name().ok_or("The path has no file name")?;
    let temp: PathBuf = folder.join(format!(".{}.tmp", name.to_string_lossy()));
    fs::write(&temp, text).map_err(message)?;
    fs::rename(&temp, target).map_err(message)
}

/// Adds text at the end of a file, creating the file and its folder if needed.
#[tauri::command]
pub fn append_text(path: String, text: String) -> Result<(), String> {
    if let Some(folder) = Path::new(&path).parent() {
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
pub fn modified(path: String) -> Result<Option<u64>, String> {
    let Ok(info) = fs::metadata(&path) else {
        return Ok(None);
    };
    let changed = info.modified().map_err(message)?;
    let since_1970 = changed.duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?;
    Ok(Some(since_1970.as_millis() as u64))
}

/// The names of the files in a folder; empty when the folder does not exist.
#[tauri::command]
pub fn list_dir(path: String) -> Result<Vec<String>, String> {
    let Ok(entries) = fs::read_dir(&path) else {
        return Ok(Vec::new());
    };
    Ok(entries
        .filter_map(|entry| entry.ok())
        .filter(|entry| entry.path().is_file())
        .map(|entry| entry.file_name().to_string_lossy().into_owned())
        .collect())
}
