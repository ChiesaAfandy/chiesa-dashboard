//! Keeping the journal safe on this PC:
//! - a daily zip of the whole vault in `Backups` next to it, kept in rotation:
//!   the newest 7 days, the newest zip of each of the last 4 weeks and of the
//!   last 12 months (audit 13 Dec, C1b); "before-delete-…" zips are never pruned;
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
pub(crate) fn files_under(root: &Path, dir: &Path, found: &mut Vec<PathBuf>) -> std::io::Result<()> {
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

/// A zip's name: letters, digits and dashes ("2026-12-13", "before-delete-2026-12-13-2010").
pub(crate) fn checked_name(name: &str) -> Result<&str, String> {
    let ok = !name.is_empty() && name.len() <= 60 && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '-');
    if ok { Ok(name) } else { Err(format!("Not a backup name: {name}")) }
}

/// Today's zip (`name` is the date, "2026-12-13"), then the rotation. Returns the zip's path.
#[tauri::command]
pub fn backup_vault(places: State<Places>, name: String, fresh: Option<bool>) -> Result<String, String> {
    let when = if fresh.unwrap_or(false) { Existing::Replace } else { Existing::Keep };
    backup(&places.vault()?, &places.backups()?, &name, true, when)
}

/// What a backup does when today's zip is already there.
#[derive(Clone, Copy, PartialEq)]
pub(crate) enum Existing {
    /// The daily backup at start-up: once a day is enough.
    Keep,
    /// "Back up now": today's zip is made again from the journal as it is now (08 step 33, 14 Dec).
    Replace,
}

/// Zips the vault into `<folder>/<name>.zip` (written to a temp name first,
/// so a half-written zip never looks finished); with `rotate`, then prunes the
/// daily zips the rotation doesn't keep. An existing zip is kept or replaced (`when`);
/// a replaced one stays whole until the new one is finished.
pub(crate) fn backup(root: &Path, folder: &Path, name: &str, rotate: bool, when: Existing) -> Result<String, String> {
    let name = checked_name(name)?;
    fs::create_dir_all(folder).map_err(message)?;
    let target = folder.join(format!("{name}.zip"));
    if target.exists() && when == Existing::Keep {
        return Ok(target.to_string_lossy().into_owned());
    }

    let mut files = Vec::new();
    files_under(root, root, &mut files).map_err(message)?;

    let temp = folder.join(format!(".{name}.zip.tmp"));
    // A failed backup leaves nothing behind: no half-written temp zip in the synced folder.
    if let Err(error) = write_zip(root, &files, &temp).and_then(|()| replace(&temp, &target)) {
        let _ = fs::remove_file(&temp);
        return Err(error);
    }

    if rotate {
        let names: Vec<String> = fs::read_dir(folder)
            .map_err(message)?
            .filter_map(|e| e.ok().map(|e| e.file_name().to_string_lossy().into_owned()))
            .collect();
        for old in to_prune(&names) {
            let _ = fs::remove_file(folder.join(old));
        }
    }
    Ok(target.to_string_lossy().into_owned())
}

/// Writes the zip; the file is closed when this returns.
fn write_zip(root: &Path, files: &[std::path::PathBuf], temp: &Path) -> Result<(), String> {
    let mut zip = ZipWriter::new(fs::File::create(temp).map_err(message)?);
    let options = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
    for relative in files {
        let mut text = Vec::new();
        fs::File::open(root.join(relative)).and_then(|mut f| f.read_to_end(&mut text)).map_err(message)?;
        zip.start_file(relative.to_string_lossy().replace('\\', "/"), options).map_err(message)?;
        zip.write_all(&text).map_err(message)?;
    }
    zip.finish().map_err(message)?;
    Ok(())
}

/// Puts the finished zip in place (over today's, for Back up now). A sync client such as
/// Google Drive can hold the old zip for a moment, so a refused rename is tried once more.
pub(crate) fn replace(temp: &Path, target: &Path) -> Result<(), String> {
    fs::rename(temp, target).or_else(|_| {
        std::thread::sleep(std::time::Duration::from_millis(300));
        fs::rename(temp, target)
    }).map_err(message)
}

/// How many of each the rotation keeps.
const KEEP_DAYS: usize = 7;
const KEEP_WEEKS: usize = 4;
const KEEP_MONTHS: usize = 12;

/// "2026-12-13.zip" → (2026, 12, 13). Any other name (a before-delete zip, a file
/// Chiesa put there) is not a daily zip, so the rotation never touches it.
fn daily_date(name: &str) -> Option<(i64, u32, u32)> {
    let stem = name.strip_suffix(".zip")?;
    let b = stem.as_bytes();
    if b.len() != 10 || b[4] != b'-' || b[7] != b'-' {
        return None;
    }
    let digits = |r: std::ops::Range<usize>| stem.get(r).filter(|t| t.bytes().all(|c| c.is_ascii_digit()))?.parse::<u32>().ok();
    let (y, m, d) = (digits(0..4)?, digits(5..7)?, digits(8..10)?);
    ((1..=12).contains(&m) && (1..=31).contains(&d)).then_some((y as i64, m, d))
}

/// Days since 1970-01-01 (a Thursday) for a calendar date (H. Hinnant's days_from_civil).
fn days_since_1970(y: i64, m: u32, d: u32) -> i64 {
    let y = if m <= 2 { y - 1 } else { y };
    let era = y.div_euclid(400);
    let yoe = y - era * 400;
    let mp = (m as i64 + 9) % 12;
    let doy = (153 * mp + 2) / 5 + d as i64 - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146_097 + doe - 719_468
}

/// The daily zips the rotation drops: it keeps the newest 7, plus the newest zip of
/// each of the 4 newest weeks (Monday to Sunday) and of the 12 newest months that
/// have a zip. Counting weeks and months that have a zip (not calendar time) means
/// a PC that was off for a month still keeps its older history.
fn to_prune(names: &[String]) -> Vec<String> {
    let mut daily: Vec<(i64, &String, (i64, u32))> = names
        .iter()
        .filter_map(|n| daily_date(n).map(|(y, m, d)| (days_since_1970(y, m, d), n, (y, m))))
        .collect();
    daily.sort_by_key(|d| std::cmp::Reverse(d.0)); // newest first
    let mut keep = std::collections::HashSet::new();
    let (mut weeks, mut months) = (Vec::new(), Vec::new());
    for (i, (day, name, month)) in daily.iter().enumerate() {
        let week = (day + 3).div_euclid(7); // + 3: weeks start on Monday
        if i < KEEP_DAYS {
            keep.insert(*name);
        }
        if !weeks.contains(&week) && weeks.len() < KEEP_WEEKS {
            weeks.push(week);
            keep.insert(*name);
        }
        if !months.contains(month) && months.len() < KEEP_MONTHS {
            months.push(*month);
            keep.insert(*name);
        }
    }
    daily.iter().filter(|(_, n, _)| !keep.contains(n)).map(|(_, n, _)| (*n).clone()).collect()
}

/// The folders the dashboard writes in the journal folder. "Delete all data"
/// removes these and nothing else (a .rar or an Obsidian folder there stays).
pub(crate) const OWN_FOLDERS: [&str; 4] = ["Days", "Months", "Journal", ".dashboard"];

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
    let zip = backup(root, folder, name, false, Existing::Keep)?;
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

    /// Every day from `from` for `count` days, as daily zip names.
    fn days(from: (i64, u32, u32), count: i64) -> Vec<String> {
        let start = days_since_1970(from.0, from.1, from.2);
        (0..count)
            .map(|i| {
                // Back from days to a date (H. Hinnant's civil_from_days).
                let z = start + i + 719_468;
                let era = z.div_euclid(146_097);
                let doe = z - era * 146_097;
                let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
                let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
                let mp = (5 * doy + 2) / 153;
                let d = doy - (153 * mp + 2) / 5 + 1;
                let m = if mp < 10 { mp + 3 } else { mp - 9 };
                let y = yoe + era * 400 + i64::from(m <= 2);
                format!("{y:04}-{m:02}-{d:02}.zip")
            })
            .collect()
    }

    #[test]
    fn rotation_keeps_7_days_4_weeks_12_months() {
        // Every day from 1 Jan 2025 to Sun 13 Dec 2026, plus zips that are not daily ones.
        let mut names = days((2025, 1, 1), 712);
        assert_eq!(names.last().unwrap(), "2026-12-13.zip");
        names.extend(["before-delete-2025-03-01-2010.zip", "notes.txt", "2026-13-01.zip"].map(String::from));

        let pruned = to_prune(&names);
        let mut kept: Vec<&String> = names.iter().filter(|n| !pruned.contains(n)).collect();
        kept.sort();
        let kept: Vec<&str> = kept.iter().map(|n| n.as_str()).collect();
        assert_eq!(
            kept,
            [
                // 12 months: the newest zip of each (Dec 2026 is today's)
                "2026-01-31.zip", "2026-02-28.zip", "2026-03-31.zip", "2026-04-30.zip", "2026-05-31.zip",
                "2026-06-30.zip", "2026-07-31.zip", "2026-08-31.zip", "2026-09-30.zip", "2026-10-31.zip",
                // 4 weeks: Sundays 22 Nov, 29 Nov, 6 Dec; this week's is today's (30 Nov: the newest of November)
                "2026-11-22.zip", "2026-11-29.zip", "2026-11-30.zip", "2026-12-06.zip",
                // 7 days
                "2026-12-07.zip", "2026-12-08.zip", "2026-12-09.zip", "2026-12-10.zip",
                "2026-12-11.zip", "2026-12-12.zip", "2026-12-13.zip",
                // never touched
                "2026-13-01.zip", "before-delete-2025-03-01-2010.zip", "notes.txt",
            ]
        );
    }

    #[test]
    fn rotation_with_gaps_counts_weeks_and_months_that_have_a_zip() {
        // Three zips months apart, a PC that was mostly off: all kept.
        let names: Vec<String> = ["2026-01-05.zip", "2026-06-10.zip", "2026-12-13.zip"].map(String::from).to_vec();
        assert!(to_prune(&names).is_empty());
        // Fewer than 7 zips in all: nothing goes.
        assert!(to_prune(&days((2026, 12, 9), 5)).is_empty());
    }

    #[test]
    fn a_backup_rotates_but_never_prunes_before_delete_zips() {
        let base = std::env::temp_dir().join(format!("dash-rotate-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let (vault, backups) = (base.join("data"), base.join("backups"));
        fs::create_dir_all(vault.join("Days")).unwrap();
        fs::write(vault.join("Days/2026-12-13.md"), "- [ ] a line").unwrap();
        fs::create_dir_all(&backups).unwrap();
        for name in days((2026, 11, 1), 42) {
            fs::write(backups.join(name), "").unwrap();
        }
        fs::write(backups.join("before-delete-2026-11-02-0900.zip"), "").unwrap();

        backup(&vault, &backups, "2026-12-13", true, Existing::Keep).unwrap();

        let mut left: Vec<String> = fs::read_dir(&backups).unwrap().map(|e| e.unwrap().file_name().to_string_lossy().into_owned()).collect();
        left.sort();
        assert!(left.contains(&"before-delete-2026-11-02-0900.zip".into()));
        assert!(left.contains(&"2026-11-30.zip".into()), "the newest of November");
        assert!(!left.contains(&"2026-11-01.zip".into()) && !left.contains(&"2026-11-10.zip".into()));
        assert_eq!(left.len(), 7 + 4 + 1, "7 days (7–13 Dec), Sundays 6 Dec, 29 and 22 Nov, 30 Nov (the month), the before-delete zip");
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn back_up_now_replaces_todays_zip_and_rotates() {
        let base = std::env::temp_dir().join(format!("dash-now-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let (vault, backups) = (base.join("data"), base.join("backups"));
        fs::create_dir_all(vault.join("Days")).unwrap();
        fs::write(vault.join("Days/2026-12-13.md"), "- [ ] a line").unwrap();
        fs::create_dir_all(&backups).unwrap();
        for name in days((2026, 11, 29), 15) {
            fs::write(backups.join(name), "").unwrap(); // 29 Nov – 13 Dec, today's zip empty (old)
        }

        backup(&vault, &backups, "2026-12-13", true, Existing::Keep).unwrap();
        assert_eq!(fs::metadata(backups.join("2026-12-13.zip")).unwrap().len(), 0, "the daily backup keeps today's zip");

        backup(&vault, &backups, "2026-12-13", true, Existing::Replace).unwrap();
        assert!(fs::metadata(backups.join("2026-12-13.zip")).unwrap().len() > 0, "Back up now makes it again");
        let left = fs::read_dir(&backups).unwrap().filter(|e| e.as_ref().unwrap().file_name().to_string_lossy().ends_with(".zip")).count();
        assert!(left < 15, "and the rotation ran ({left} left)");
        assert!(!fs::read_dir(&backups).unwrap().any(|e| e.unwrap().file_name().to_string_lossy().ends_with(".tmp")));
        fs::remove_dir_all(base).unwrap();
    }

    #[test]
    fn backup_names_stay_in_the_folder() {
        assert!(checked_name("2026-12-13").is_ok() && checked_name("before-delete-2026-12-13-2010").is_ok());
        assert!(checked_name("../2026").is_err() && checked_name("a/b").is_err() && checked_name("").is_err());
    }
}
