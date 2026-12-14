//! Auto-update (spec docs/specs/2026-12-14-auto-update.md). The app asks the public
//! `chiesa-dashboard-updates` repo for `latest.json` (the endpoint and the public key are in
//! tauri.conf.json → plugins.updater), downloads a newer signed installer in the background, and
//! installs it only when Chiesa presses Restart (after the page has made a backup). The page
//! never sees a URL or a file: only a version and these two commands.

use std::sync::Mutex;

use tauri::{AppHandle, State};
use tauri_plugin_updater::{Update, UpdaterExt};

/// The update found and downloaded, waiting for Restart.
#[derive(Default)]
pub struct Updates(Mutex<Option<(Update, Vec<u8>)>>);

/// Checks for a newer version and downloads it. Returns its version, or none when up to date.
#[tauri::command]
pub async fn update_check(app: AppHandle, updates: State<'_, Updates>) -> Result<Option<String>, String> {
    let updater = app.updater().map_err(|e| e.to_string())?;
    let Some(update) = updater.check().await.map_err(|e| e.to_string())? else {
        return Ok(None);
    };
    let version = update.version.clone();
    let already = updates.0.lock().unwrap().as_ref().is_some_and(|(u, _)| u.version == version);
    if !already {
        let bytes = update.download(|_, _| {}, || {}).await.map_err(|e| e.to_string())?;
        *updates.0.lock().unwrap() = Some((update, bytes));
    }
    Ok(Some(version))
}

/// Runs the downloaded installer (Windows closes the app; the installer starts it again).
#[tauri::command]
pub fn update_install(updates: State<'_, Updates>) -> Result<(), String> {
    let Some((update, bytes)) = updates.0.lock().unwrap().clone() else {
        return Err("No update is downloaded".into());
    };
    // On success Windows ends the app here; on failure the download stays for another try.
    update.install(&bytes).map_err(|e| e.to_string())
}
