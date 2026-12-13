//! Plain file access for the journal folder. The page gives paths inside the
//! journal folder ("Days/2026/2026-12-13.md"); Rust adds the folder (`places.rs`),
//! so nothing outside it can be read or written (audit 13 Dec, M5).
//! `src/platform/storage.tauri.ts` is the only caller.
//!
//! Safe saves (audit 13 Dec, M1): a read hands back the file's version (its
//! modified time, in microseconds), and a write passes back the version it
//! read. If the file changed since (an edit in Obsidian, a sync), the write is
//! refused with `CHANGED` instead of writing over it; the page reads again.

use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

use serde::Serialize;
use tauri::State;

/// The start of the error a refused write returns (`storage.tauri.ts` looks for it).
pub const CHANGED: &str = "changed-on-disk";

use crate::places::{inside, Places};

/// The full path of a file in the journal folder.
fn full(places: &Places, path: &str) -> Result<PathBuf, String> {
    inside(&places.vault()?, path)
}

fn message(error: std::io::Error) -> String {
    error.to_string()
}

/// A file's version: its modified time in microseconds since 1970 (fits a JS number).
/// A time before 1970 (Windows shows a zero time as 1601; some unzip and sync tools set it) is 0.
fn version_of(time: SystemTime) -> Result<u64, String> {
    Ok(time.duration_since(UNIX_EPOCH).map_or(0, |since| since.as_micros() as u64))
}

/// The version of the file at `path` now; nothing when it does not exist.
fn version_now(path: &Path) -> Result<Option<u64>, String> {
    match fs::metadata(path) {
        Ok(info) => Ok(Some(version_of(info.modified().map_err(message)?)?)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(message(error)),
    }
}

/// A file's text and the version it had when read.
#[derive(Serialize)]
pub struct ReadFile {
    text: String,
    version: u64,
}

/// The file's text and version, or nothing when the file does not exist.
#[tauri::command]
pub fn read_text(places: State<Places>, path: String) -> Result<Option<ReadFile>, String> {
    read_file(&full(&places, &path)?)
}

fn read_file(path: &Path) -> Result<Option<ReadFile>, String> {
    let mut file = match fs::File::open(path) {
        Ok(file) => file,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(message(error)),
    };
    // The version from the open file, before reading: a change during the read makes it older, never newer.
    let version = version_of(file.metadata().and_then(|m| m.modified()).map_err(message)?)?;
    let mut text = String::new();
    file.read_to_string(&mut text).map_err(message)?;
    Ok(Some(ReadFile { text, version }))
}

/// Writes the whole file safely and returns its new version.
/// - `expected` is the version the page read (nothing = there was no file);
///   if the file is different now, nothing is written and the error starts with `CHANGED`.
/// - The text goes to a temp file next to it, is flushed to the disk (`sync_all`),
///   then swapped in: a crash or a power cut can never leave a half-written day.
#[tauri::command]
pub fn write_text(places: State<Places>, path: String, text: String, expected: Option<u64>) -> Result<u64, String> {
    write_file(&full(&places, &path)?, &text, expected)
}

/// A restore holds this for writing while it replaces files; the page's own saves and appends
/// wait for it (restore.rs), so nothing is written halfway through a restore.
pub(crate) static FILES: std::sync::RwLock<()> = std::sync::RwLock::new(());

fn write_file(target: &Path, text: &str, expected: Option<u64>) -> Result<u64, String> {
    let _files = FILES.read().unwrap_or_else(|e| e.into_inner());
    let now = version_now(target)?;
    if now != expected {
        return Err(format!("{CHANGED}: {}", target.file_name().unwrap_or_default().to_string_lossy()));
    }
    let folder = target.parent().ok_or("The path has no folder")?;
    fs::create_dir_all(folder).map_err(message)?;

    let name = target.file_name().ok_or("The path has no file name")?;
    let temp: PathBuf = folder.join(format!(".{}.tmp", name.to_string_lossy()));
    let mut file = fs::File::create(&temp).map_err(message)?;
    file.write_all(text.as_bytes()).map_err(message)?;
    file.sync_all().map_err(message)?;
    drop(file);
    fs::rename(&temp, target).map_err(message)?;
    version_now(target)?.ok_or_else(|| "The file was gone right after writing it".into())
}

/// The versions around an append: `before` (nothing = no file yet) and `after`.
/// The page keeps `after` only when `before` is the version it had read.
#[derive(Serialize)]
pub struct Appended {
    before: Option<u64>,
    after: u64,
}

/// Adds text at the end of a file, creating the file and its folder if needed.
/// Appending never writes over anything, so it isn't refused.
#[tauri::command]
pub fn append_text(places: State<Places>, path: String, text: String) -> Result<Appended, String> {
    append_file(&full(&places, &path)?, &text)
}

fn append_file(path: &Path, text: &str) -> Result<Appended, String> {
    let _files = FILES.read().unwrap_or_else(|e| e.into_inner());
    if let Some(folder) = path.parent() {
        fs::create_dir_all(folder).map_err(message)?;
    }
    let existed = path.exists();
    let mut file = fs::OpenOptions::new().create(true).append(true).open(path).map_err(message)?;
    // `before` from the open file, so a change just before the open can't be taken for ours.
    let before = if existed { Some(version_of(file.metadata().and_then(|m| m.modified()).map_err(message)?)?) } else { None };
    file.write_all(text.as_bytes()).map_err(message)?;
    file.sync_all().map_err(message)?;
    drop(file);
    let after = version_now(path)?.ok_or("The file was gone right after writing it")?;
    Ok(Appended { before, after })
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

#[cfg(test)]
mod tests {
    use super::*;

    fn folder(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("dash-files-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn a_write_refuses_a_file_changed_since_it_was_read() {
        let dir = folder("changed");
        let day = dir.join("Days/2026-12-13.md");

        // No file yet: a write that expects none makes it.
        let first = write_file(&day, "- [ ] one", None).unwrap();
        assert_eq!(read_file(&day).unwrap().unwrap().version, first);
        // A write that still expects "no file" is refused now.
        assert!(write_file(&day, "- [ ] lost", None).unwrap_err().starts_with(CHANGED));

        // Obsidian writes it after the dashboard read it.
        std::thread::sleep(std::time::Duration::from_millis(20));
        fs::write(&day, "- [ ] one\n- [ ] from Obsidian").unwrap();
        let refused = write_file(&day, "- [x] one", Some(first)).unwrap_err();
        assert!(refused.starts_with(CHANGED), "{refused}");
        assert_eq!(fs::read_to_string(&day).unwrap(), "- [ ] one\n- [ ] from Obsidian", "not written over");

        // Read again: the write goes through, and no temp file is left behind.
        let fresh = read_file(&day).unwrap().unwrap();
        let next = write_file(&day, "- [x] one\n- [ ] from Obsidian", Some(fresh.version)).unwrap();
        assert_eq!(read_file(&day).unwrap().unwrap().version, next);
        assert!(!dir.join("Days/.2026-12-13.md.tmp").exists());
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn an_append_reports_the_versions_around_it() {
        let dir = folder("append");
        let log = dir.join("history.jsonl");
        let made = append_file(&log, "a\n").unwrap();
        assert_eq!(made.before, None);
        let more = append_file(&log, "b\n").unwrap();
        assert_eq!(more.before, Some(made.after));
        assert_eq!(fs::read_to_string(&log).unwrap(), "a\nb\n");
        fs::remove_dir_all(dir).unwrap();
    }
}
