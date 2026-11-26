//! Which monitor the dashboard fills (Chiesa 26 Nov: "a toggle to switch between
//! monitors so typing is more comfortable"). It lives on the side monitor; the
//! Monitor key, the tray, the command list or Ctrl+Alt+M bring it to the main
//! monitor for a while, and the same key sends it back. It always starts on the
//! side monitor. With one monitor there is nothing to switch (the key hides).

use std::sync::atomic::{AtomicBool, Ordering};

use tauri::{AppHandle, Emitter, Manager, Monitor, WebviewWindow};
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut};

use crate::{tray, visibility};

/// True while the dashboard is on the main monitor.
#[derive(Default)]
pub struct Placement {
    on_main: AtomicBool,
}

/// Ctrl+Alt+M, from any app.
pub fn shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyM)
}

pub fn on_main(app: &AppHandle) -> bool {
    app.state::<Placement>().on_main.load(Ordering::Relaxed)
}

/// The monitor the window should fill: the main (primary) one, or the side one
/// (the first that isn't primary). With a single monitor, that one.
fn target(window: &WebviewWindow, main: bool) -> Option<Monitor> {
    let monitors = window.available_monitors().ok()?;
    let primary = window.primary_monitor().ok().flatten();
    let is_primary = |m: &Monitor| primary.as_ref().is_some_and(|p| p.position() == m.position());
    let side = monitors.iter().find(|m| !is_primary(m));
    let main_one = monitors.iter().find(|m| is_primary(m));
    let pick = if main { main_one.or(side) } else { side.or(main_one) };
    pick.or(monitors.first()).cloned()
}

/// Fills the monitor the dashboard belongs on right now, above the taskbar
/// (its work area: report 26 Nov, the clock sat under the taskbar on the main monitor).
pub fn fill(window: &WebviewWindow) {
    if let Some(monitor) = target(window, on_main(window.app_handle())) {
        let area = monitor.work_area();
        let _ = window.set_position(area.position);
        let _ = window.set_size(area.size);
    }
}

/// Moves the dashboard to the main monitor (true) or back to the side one.
/// Coming to the main monitor shows it and gives it the keyboard, since you're there to type.
pub fn set_on_main(app: &AppHandle, main: bool) {
    let Some(window) = app.get_webview_window("main") else { return };
    if window.available_monitors().map(|m| m.len()).unwrap_or(1) < 2 {
        return;
    }
    app.state::<Placement>().on_main.store(main, Ordering::Relaxed);
    if main {
        visibility::set_hidden(app, false);
    }
    fill(&window);
    if main {
        let _ = window.set_focus();
    }
    let _ = app.emit("placement-changed", main);
    tray::sync(app);
}

pub fn toggle(app: &AppHandle) {
    set_on_main(app, !on_main(app));
}

/// The Monitor key in the system strip and the command list.
#[tauri::command]
pub fn toggle_monitor(app: AppHandle) -> bool {
    toggle(&app);
    on_main(&app)
}

/// How many monitors there are (the Monitor key shows from two).
#[tauri::command]
pub fn monitor_count(window: WebviewWindow) -> usize {
    window.available_monitors().map(|m| m.len()).unwrap_or(1)
}
