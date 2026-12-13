//! The tray icon, following the Windows notification-area guidelines
//! (docs/00-compass.md §11 rule 5): a left click toggles Hidden; the menu is
//! Show dashboard · ✓ Overlay mode · ✓ Hidden · ✓ On the main monitor · Capture · Settings… · Quit,
//! with check marks for state.

use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIcon, TrayIconBuilder, TrayIconEvent},
    App, AppHandle, Emitter, Manager, Wry,
};

use crate::{capture, placement, visibility};

pub struct TrayItems {
    overlay: CheckMenuItem<Wry>,
    hidden: CheckMenuItem<Wry>,
    main_monitor: CheckMenuItem<Wry>,
    icon: TrayIcon<Wry>,
}

pub fn create(app: &App) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Show dashboard", true, None::<&str>)?;
    let overlay = CheckMenuItem::with_id(app, "overlay", "Overlay mode", true, false, None::<&str>)?;
    let hidden = CheckMenuItem::with_id(app, "hidden", "Hidden    Ctrl+Alt+H", true, false, None::<&str>)?;
    let main_monitor = CheckMenuItem::with_id(app, "monitor", "On the main monitor    Ctrl+Alt+M", true, false, None::<&str>)?;
    let capture = MenuItem::with_id(app, "capture", "Capture    Ctrl+Alt+.", true, None::<&str>)?;
    let settings = MenuItem::with_id(app, "settings", "Settings…", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
    let line1 = PredefinedMenuItem::separator(app)?;
    let line2 = PredefinedMenuItem::separator(app)?;
    let menu = Menu::with_items(app, &[&show, &line1, &overlay, &hidden, &main_monitor, &capture, &settings, &line2, &quit])?;

    let mut tray = TrayIconBuilder::new()
        .tooltip("Chiesa Dashboard")
        .menu(&menu)
        .show_menu_on_left_click(false);
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }

    let icon = tray
        .on_menu_event(|app, event| match event.id.as_ref() {
            "show" => visibility::set_hidden(app, false),
            "hidden" => visibility::toggle(app),
            // The UI owns the overlay switch (it also changes the background), so just tell it.
            "overlay" => {
                let _ = app.emit("toggle-overlay", ());
                sync(app);
            }
            "monitor" => placement::toggle(app),
            "capture" => capture::show(app),
            "settings" => {
                visibility::set_hidden(app, false);
                let _ = app.emit("open-settings", ());
            }
            "quit" => {
                // The page writes the view log's last events, then the app quits.
                let _ = app.emit("quitting", ());
                let app = app.clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(400));
                    app.exit(0);
                });
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            // Act on mouse up, as Windows does.
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                visibility::toggle(tray.app_handle());
            }
        })
        .build(app)?;

    app.manage(TrayItems { overlay, hidden, main_monitor, icon });
    Ok(())
}

/// Puts the check marks and the tooltip in line with the app.
pub fn sync(app: &AppHandle) {
    let Some(items) = app.try_state::<TrayItems>() else { return };
    let overlay = *app.state::<crate::overlay::Overlay>().enabled.lock().unwrap();
    let hidden = visibility::is_hidden(app);
    let _ = items.overlay.set_checked(overlay);
    let _ = items.hidden.set_checked(hidden);
    let _ = items.main_monitor.set_checked(placement::on_main(app));
    let _ = items.icon.set_tooltip(Some(if hidden { "Chiesa Dashboard: Hidden" } else { "Chiesa Dashboard" }));
}
