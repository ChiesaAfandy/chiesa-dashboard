mod calendars;
mod capture;
mod files;
mod notify;
mod overlay;
mod places;
mod placement;
mod report;
mod restore;
mod safety;
mod startup;
mod tray;
mod updates;
mod visibility;

use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

/// Ctrl+Alt+C, from any app: Compact and Full (Chiesa 2 Dec). The page owns the view, so it is told.
fn compact_shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyC)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
/// Which global keys this app got (false = another program owns it).
#[derive(Default)]
struct Shortcuts(std::sync::Mutex<Vec<(String, bool)>>);

#[tauri::command]
fn shortcut_status(state: tauri::State<Shortcuts>) -> Vec<(String, bool)> {
    state.0.lock().unwrap().clone()
}

/// Monitors come and go (sleep, a cable, a new resolution). Every few seconds:
/// if the window no longer covers its monitor, put it back (compass §11 rule 6).
fn watch_monitors(app: tauri::AppHandle) {
    std::thread::spawn(move || loop {
        std::thread::sleep(std::time::Duration::from_secs(5));
        let Some(window) = app.get_webview_window("main") else { continue };
        if window.is_minimized().unwrap_or(false) {
            continue;
        }
        let (Ok(Some(monitor)), Ok(size), Ok(position)) = (window.current_monitor(), window.outer_size(), window.outer_position())
        else {
            placement::fill(&window);
            continue;
        };
        if *monitor.size() != size || *monitor.position() != position {
            placement::fill(&window);
        }
    });
}

pub fn run() {
    tauri::Builder::default()
        // Starting the app a second time just shows the one that is running.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            visibility::set_hidden(app, false);
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_focus();
            }
        }))
        // It is an app, not a web page (compass §11 rule 2): no reload, print, find bar,
        // zoom keys or browser downloads. Text fields keep their own menu (Copy, Paste);
        // in a debug build DevTools and reload stay.
        .plugin({
            use tauri_plugin_prevent_default::Flags;
            let mut keep = Flags::CONTEXT_MENU;
            if cfg!(debug_assertions) {
                keep |= Flags::DEV_TOOLS | Flags::RELOAD;
            }
            tauri_plugin_prevent_default::Builder::new().with_flags(Flags::all().difference(keep)).build()
        })
        // A log file in the installed app too (the app's log folder, 1 MB, one old file kept).
        .plugin(
            tauri_plugin_log::Builder::default()
                .level(log::LevelFilter::Info)
                .max_file_size(1_000_000)
                .rotation_strategy(tauri_plugin_log::RotationStrategy::KeepOne)
                .build(),
        )
        .plugin(tauri_plugin_updater::Builder::new().build()) // auto-update (src/updates.rs)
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
                    } else if *shortcut == visibility::shortcut() {
                        visibility::toggle(app);
                    } else if *shortcut == placement::shortcut() {
                        placement::toggle(app);
                    } else if *shortcut == compact_shortcut() {
                        let _ = app.emit_to("main", "toggle-compact", ());
                    }
                })
                .build(),
        )
        .manage(overlay::Overlay::default())
        .manage(visibility::Visibility::default())
        .manage(updates::Updates::default())
        .manage(placement::Placement::default())
        .manage(Shortcuts::default())
        // Closing never loses the app (compass §11 rule 4): ✕ or Alt+F4 hides it; Quit is in the tray.
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event
                && window.label() == "main"
            {
                api.prevent_close();
                visibility::set_hidden(window.app_handle(), true);
            }
            // The view log: window-mode minimise and restore (visibility.rs).
            if matches!(event, tauri::WindowEvent::Resized(_) | tauri::WindowEvent::Focused(_)) {
                visibility::watch_minimised(window);
            }
            if let tauri::WindowEvent::ScaleFactorChanged { .. } = event
                && let Some(main) = window.app_handle().get_webview_window("main")
            {
                placement::fill(&main);
            }
        })
        .invoke_handler(tauri::generate_handler![
            overlay::set_hit_rects,
            overlay::set_overlay,
            overlay::set_typing,
            overlay::set_always_on_top,
            visibility::toggle_hidden,
            visibility::show_dashboard,
            placement::toggle_monitor,
            placement::monitor_count,
            shortcut_status,
            notify::notify,
            safety::backup_vault,
            safety::last_backup,
            safety::delete_all_data,
            restore::list_backups,
            restore::compare_backup,
            restore::restore_backup,
            restore::undo_restore,
            updates::update_check,
            updates::update_install,
            safety::log_error,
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
            report::report_files,
            report::report_write,
            report::report_discard,
            calendars::calendars_list,
            calendars::calendars_save,
            calendars::calendar_set_link,
            calendars::calendar_has_link,
            calendars::calendar_forget,
            calendars::calendar_cached,
            calendars::calendar_fetch,
            places::places_get,
            places::places_adopt,
            places::place_pick,
            places::open_place
        ])
        // Every command is granted only to the windows that use it: the list is in
        // build.rs, the grants in capabilities/<window>.json (tests/capabilities.test.ts).
        .setup(|app| {
            // Where the journal, backups and reports are (no path ever comes from the page).
            app.manage(places::Places::load(app.handle()));
            if let Some(window) = app.get_webview_window("main") {
                placement::fill(&window);
            }
            tray::create(app)?;
            capture::create(app.handle())?;
            report::create(app.handle())?;
            // Another program may already own a key; the app still runs without it,
            // and Settings → Shortcuts says which one (shortcut_status).
            let keys = [
                ("capture", capture::shortcut()),
                ("report", report::shortcut()),
                ("hide", visibility::shortcut()),
                ("monitor", placement::shortcut()),
                ("compact", compact_shortcut()),
            ];
            for (name, key) in keys {
                let ok = app.global_shortcut().register(key).is_ok();
                if !ok {
                    log::warn!("the {name} key is taken by another program");
                }
                app.state::<Shortcuts>().0.lock().unwrap().push((name.into(), ok));
            }
            watch_monitors(app.handle().clone());
            overlay::start(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running the app");
}
