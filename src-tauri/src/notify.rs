//! Windows notifications (reminders, close the day). The in-app card is
//! drawn by the page; this is the pop-up on whatever screen you are using.

use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

#[tauri::command]
pub fn notify(app: AppHandle, title: String, body: String) -> Result<(), String> {
    app.notification().builder().title(title).body(body).show().map_err(|e| e.to_string())
}
