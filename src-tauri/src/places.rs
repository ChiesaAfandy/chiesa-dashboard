//! Where things live on this PC: the journal folder, its backups and the reports
//! (audit 13 Dec, H3 + M5). Rust owns these places: the page never hands over a path
//! to read, write, zip, delete or open. A folder changes only through the folder
//! picker run here, so a fault in the page can't point the app somewhere else.
//!
//! Kept in `places.json` in the app's config folder (this PC's, like the device prefs).
//! Defaults: `Backups` and `Reports` next to the journal folder (`D:\Dashboard\Journal`
//! → `D:\Dashboard\Backups`, `D:\Dashboard\Reports`).

use std::{
    fs,
    path::{Component, Path, PathBuf},
    sync::Mutex,
};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State};
use tauri_plugin_dialog::DialogExt;

/// What was chosen; `None` = the default.
#[derive(Default, Clone, Serialize, Deserialize)]
struct Chosen {
    vault: Option<PathBuf>,
    backups: Option<PathBuf>,
    reports: Option<PathBuf>,
}

pub struct Places {
    file: Option<PathBuf>,
    chosen: Mutex<Chosen>,
    /// No `places.json` yet: the one move from the page's old settings is still allowed (`places_adopt`).
    fresh: Mutex<bool>,
}

/// A folder beside the journal folder (or inside it, when the journal is a whole drive).
fn beside(vault: &Path, name: &str) -> PathBuf {
    vault.parent().unwrap_or(vault).join(name)
}

impl Places {
    pub fn load(app: &AppHandle) -> Places {
        let file = app.path().app_config_dir().ok().map(|dir| dir.join("places.json"));
        let text = file.as_ref().and_then(|f| fs::read_to_string(f).ok());
        let fresh = text.is_none();
        let chosen = text.and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
        Places { file, chosen: Mutex::new(chosen), fresh: Mutex::new(fresh) }
    }

    fn get(&self) -> Chosen {
        self.chosen.lock().unwrap().clone()
    }

    fn set(&self, chosen: Chosen) -> Result<(), String> {
        // Whatever happens next, the one-time move from the page's settings is over.
        *self.fresh.lock().unwrap() = false;
        let file = self.file.as_ref().ok_or("The app has no settings folder")?;
        if let Some(dir) = file.parent() {
            fs::create_dir_all(dir).map_err(|e| e.to_string())?;
        }
        let temp = file.with_extension("tmp");
        fs::write(&temp, serde_json::to_string_pretty(&chosen).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
        fs::rename(&temp, file).map_err(|e| e.to_string())?;
        *self.chosen.lock().unwrap() = chosen;
        Ok(())
    }

    /// The journal folder, or an error when none is chosen yet.
    pub fn vault(&self) -> Result<PathBuf, String> {
        self.get().vault.ok_or_else(|| "No journal folder is chosen yet".into())
    }

    pub fn backups(&self) -> Result<PathBuf, String> {
        let chosen = self.get();
        match chosen.backups {
            Some(folder) => Ok(folder),
            None => Ok(beside(&self.vault()?, "Backups")),
        }
    }

    /// Reports work before a journal folder is chosen too (then in the temp folder, as before).
    pub fn reports(&self) -> PathBuf {
        let chosen = self.get();
        chosen
            .reports
            .or_else(|| chosen.vault.map(|v| beside(&v, "Reports")))
            .unwrap_or_else(|| std::env::temp_dir().join("Dashboard reports"))
    }
}

/// A path inside `root`: relative, with plain names only (no `..`, no drive, no root).
/// Also no name ending in a dot or space (Windows drops them, so `".. "` would act as `..`)
/// and no `:` (a drive-relative `C:x` or an alternate data stream).
pub fn inside(root: &Path, relative: &str) -> Result<PathBuf, String> {
    let path = Path::new(relative);
    let plain_name = |name: &std::ffi::OsStr| name.to_str().is_some_and(|n| !n.ends_with(['.', ' ']) && !n.contains(':'));
    let plain = !relative.is_empty() && path.components().all(|c| matches!(c, Component::Normal(n) if plain_name(n)));
    if plain { Ok(root.join(path)) } else { Err(format!("Not a path inside the journal folder: {relative}")) }
}

/// What the page may know: where things are (to show in Settings), never a way to change them.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct View {
    vault: Option<String>,
    vault_exists: bool,
    backups: Option<String>,
    reports: String,
}

fn view(places: &Places) -> View {
    let text = |p: PathBuf| p.to_string_lossy().into_owned();
    let vault = places.get().vault;
    View {
        vault_exists: vault.as_ref().is_some_and(|v| v.is_dir()),
        vault: vault.map(text),
        backups: places.backups().ok().map(text),
        reports: text(places.reports()),
    }
}

#[tauri::command]
pub fn places_get(places: State<Places>) -> View {
    view(&places)
}

/// Once, on the first start of 1.10: takes over the folders the page remembered
/// (`vaultPath`, Settings → Reports → Change…). After that it changes nothing;
/// only the folder picker can.
#[tauri::command]
pub fn places_adopt(places: State<Places>, vault: Option<String>, backups: Option<String>, reports: Option<String>) -> Result<View, String> {
    if !*places.fresh.lock().unwrap() {
        return Ok(view(&places));
    }
    let absolute = |p: Option<String>| p.map(PathBuf::from).filter(|p| p.is_absolute());
    let vault = absolute(vault);
    // A folder equal to its default is kept as the default, so it follows the journal folder.
    let unless = |p: Option<PathBuf>, name: &str| p.filter(|p| vault.as_ref().is_none_or(|v| *p != beside(v, name)));
    let chosen = Chosen { backups: unless(absolute(backups), "Backups"), reports: unless(absolute(reports), "Reports"), vault };
    places.set(chosen)?;
    Ok(view(&places))
}

/// Settings → Change… (and the first-start and moved-folder screens): the folder picker,
/// run here. Cancel changes nothing and returns `None`.
#[tauri::command]
pub async fn place_pick(app: AppHandle, places: State<'_, Places>, which: String) -> Result<Option<View>, String> {
    let title = match which.as_str() {
        "vault" => "Choose your journal folder",
        "reports" => "Where should reports go?",
        "backups" => "Where should backups go?",
        _ => return Err(format!("Not a place: {which}")),
    };
    let Some(picked) = app.dialog().file().set_title(title).blocking_pick_folder() else {
        return Ok(None);
    };
    let folder = picked.into_path().map_err(|e| e.to_string())?;
    let mut chosen = places.get();
    match which.as_str() {
        "vault" => chosen.vault = Some(folder),
        "reports" => chosen.reports = Some(folder),
        _ => chosen.backups = Some(folder),
    }
    places.set(chosen)?;
    Ok(Some(view(&places)))
}

/// File types a report may hold (and Open may hand to their own app).
pub const SHOT_TYPES: [&str; 12] = ["png", "jpg", "jpeg", "gif", "webp", "bmp", "mp4", "mkv", "webm", "mov", "avi", "wmv"];

pub fn shot_type(name: &str) -> Option<String> {
    let ext = Path::new(name).extension()?.to_str()?.to_ascii_lowercase();
    SHOT_TYPES.contains(&ext.as_str()).then_some(ext)
}

/// Opens one of the app's places in Explorer: the journal, backups, reports or logs
/// folder, REPORTS.md, or one report picture or video (`name` in `shots/`) with its own app.
#[tauri::command]
pub fn open_place(app: AppHandle, places: State<Places>, which: String, name: Option<String>) -> Result<(), String> {
    let path = match which.as_str() {
        "vault" => places.vault()?,
        "backups" => places.backups()?,
        "reports" => places.reports(),
        "report-list" => places.reports().join("REPORTS.md"),
        "logs" => {
            let dir = app.path().app_log_dir().map_err(|e| e.to_string())?;
            fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
            dir
        }
        "shot" => {
            let name = name.unwrap_or_default();
            if shot_type(&name).is_none() {
                return Err(format!("Not a report picture or video: {name}"));
            }
            inside(&places.reports().join("shots"), &name)?
        }
        _ => return Err(format!("Not a place: {which}")),
    };
    #[cfg(target_os = "windows")]
    let opener = "explorer";
    #[cfg(not(target_os = "windows"))]
    let opener = "xdg-open";
    std::process::Command::new(opener).arg(path).spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_plain_paths_inside() {
        let root = Path::new("/journal");
        assert_eq!(inside(root, "Days/2026/2026-12-13.md").unwrap(), root.join("Days/2026/2026-12-13.md"));
        assert!(inside(root, "../secrets.txt").is_err());
        assert!(inside(root, "Days/../../x").is_err());
        assert!(inside(root, "/etc/passwd").is_err());
        assert!(inside(root, "./Days").is_err());
        assert!(inside(root, "").is_err());
        assert!(inside(root, "Days/.. ").is_err() && inside(root, "Days/...").is_err() && inside(root, "x.").is_err());
        assert!(inside(root, "C:secret.png").is_err() && inside(root, "Days/a.md:stream").is_err());
        assert!(inside(root, ".dashboard/history/2026-12.pc-ab12.jsonl").is_ok());
        #[cfg(windows)]
        {
            assert!(inside(root, r"C:\Windows\x").is_err());
            assert!(inside(root, r"\\server\share\x").is_err());
            assert!(inside(root, r"Days\..\..\x").is_err());
        }
    }

    #[test]
    fn defaults_sit_beside_the_journal() {
        let vault = Path::new("/d/Dashboard/Journal");
        assert_eq!(beside(vault, "Reports"), Path::new("/d/Dashboard/Reports"));
        assert_eq!(beside(Path::new("/"), "Backups"), Path::new("/Backups"));
    }

    #[test]
    fn only_pictures_and_videos_open() {
        assert_eq!(shot_type("2026-12-13_2010-1.PNG").as_deref(), Some("png"));
        assert!(shot_type("x.exe").is_none() && shot_type("x.lnk").is_none() && shot_type("x").is_none());
    }
}
