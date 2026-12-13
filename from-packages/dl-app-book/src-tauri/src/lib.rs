mod files;
mod overlay;
mod tray;

use tauri::{Manager, PhysicalPosition, PhysicalSize, WebviewWindow};

/// Puts the window on the side monitor (the one that is not the primary),
/// filling it. With a single monitor it fills the primary one.
fn fill_side_monitor(window: &WebviewWindow) {
    let Ok(monitors) = window.available_monitors() else {
        return;
    };
    let primary = window.primary_monitor().ok().flatten();
    let is_primary = |m: &tauri::Monitor| {
        primary
            .as_ref()
            .is_some_and(|p| p.position() == m.position())
    };
    let target = monitors
        .iter()
        .find(|m| !is_primary(m))
        .or(monitors.first());

    if let Some(monitor) = target {
        let position: PhysicalPosition<i32> = *monitor.position();
        let size: PhysicalSize<u32> = *monitor.size();
        let _ = window.set_position(position);
        let _ = window.set_size(size);
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Starting the app a second time just shows the one that is running.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_dialog::init())
        .manage(overlay::Overlay::default())
        .invoke_handler(tauri::generate_handler![
            overlay::set_hit_rects,
            overlay::set_overlay,
            files::read_text,
            files::write_text,
            files::append_text,
            files::modified,
            files::list_dir
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            if let Some(window) = app.get_webview_window("main") {
                fill_side_monitor(&window);
            }
            tray::create(app)?;
            overlay::start(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the app");
}
