mod capture;
mod files;
mod notify;
mod overlay;
mod report;
mod safety;
mod startup;
mod tray;

use tauri::{Manager, PhysicalPosition, PhysicalSize, WebviewWindow};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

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
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        // Ctrl+Alt+. from any app: the small Capture box (src/capture.rs).
        // Ctrl+Alt+/ : a screenshot + the Report box (src/report.rs).
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    if *shortcut == capture::shortcut() {
                        capture::show(app);
                    } else if *shortcut == report::shortcut() {
                        report::open(app);
                    }
                })
                .build(),
        )
        .manage(overlay::Overlay::default())
        .invoke_handler(tauri::generate_handler![
            overlay::set_hit_rects,
            overlay::set_overlay,
            overlay::set_typing,
            overlay::set_always_on_top,
            notify::notify,
            safety::backup_vault,
            safety::last_backup,
            safety::log_error,
            safety::open_folder,
            startup::get_autostart,
            startup::set_autostart,
            files::read_text,
            files::write_text,
            files::append_text,
            files::modified,
            files::list_dir,
            capture::capture_open,
            report::report_here,
            report::report_place,
            report::report_undo,
            report::report_open,
            report::report_save,
            report::report_recent_recording,
            report::report_discard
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
            capture::create(app.handle())?;
            report::create(app.handle())?;
            // Another program may already own a key; the app still runs without it.
            if let Err(error) = app.global_shortcut().register(capture::shortcut()) {
                log::warn!("Ctrl+Alt+. is taken by another program: {error}");
            }
            if let Err(error) = app.global_shortcut().register(report::shortcut()) {
                log::warn!("Ctrl+Alt+/ is taken by another program: {error}");
            }
            overlay::start(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the app");
}
