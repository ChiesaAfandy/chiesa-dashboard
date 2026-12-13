//! Showing and hiding the dashboard (docs/00-compass.md §11 rule 8).
//!
//! Three states: Shown, Stepped back (temporary, after a click on the app behind;
//! the UI does it by itself) and Hidden (a toggle). This file owns Hidden:
//!   overlay mode  the UI keeps one small Show key; everything else is gone and
//!                 every click goes to the app behind;
//!   window mode   the window is minimised (the taskbar brings it back too).
//! The Hide key, the tray (left click or ✓ Hidden), Ctrl+Alt+H and closing the
//! window (✕ or Alt+F4) all come here, so they always agree.

use std::sync::Mutex;

use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut};

use crate::{overlay::Overlay, tray};

#[derive(Default)]
pub struct Visibility {
    pub(crate) hidden: Mutex<bool>,
    /// Window mode: whether the main window was minimised when last looked at (the view log).
    pub(crate) minimised: Mutex<bool>,
}

/// The change to report, if any: only when the value changed.
pub fn minimised_change(was: bool, now: bool) -> Option<bool> {
    (was != now).then_some(now)
}

/// Tauri 2 has no "minimised" event, and `hidden-changed` covers overlay mode only, so the
/// main window's resize and focus events are checked here; the page logs `hidden` / `shown`
/// (spec docs/specs/2026-12-13-view-log.md, rule 4).
pub fn watch_minimised(window: &tauri::Window) {
    if window.label() != "main" {
        return;
    }
    let now = window.is_minimized().unwrap_or(false);
    let app = window.app_handle();
    let change = {
        let state = app.state::<Visibility>();
        let mut was = state.minimised.lock().unwrap();
        let change = minimised_change(*was, now);
        if let Some(value) = change {
            *was = value;
        }
        change
    }; // the lock is let go before anything is sent
    if let Some(value) = change {
        let _ = app.emit("minimised-changed", value);
    }
}

/// Ctrl+Alt+H, from any app.
pub fn shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyH)
}

fn overlay_on(app: &AppHandle) -> bool {
    *app.state::<Overlay>().enabled.lock().unwrap()
}

/// Whether the dashboard is hidden right now.
pub fn is_hidden(app: &AppHandle) -> bool {
    if overlay_on(app) {
        return *app.state::<Visibility>().hidden.lock().unwrap();
    }
    app.get_webview_window("main")
        .map(|w| w.is_minimized().unwrap_or(false) || !w.is_visible().unwrap_or(true))
        .unwrap_or(false)
}

/// Hides or shows. One path for every way in.
pub fn set_hidden(app: &AppHandle, hide: bool) {
    let Some(window) = app.get_webview_window("main") else { return };
    if overlay_on(app) {
        // Overlay: the window stays (it is see-through); the UI draws only the Show key.
        if !hide {
            let _ = window.show();
            let _ = window.unminimize();
        }
    } else if hide {
        let _ = window.minimize();
    } else {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
    *app.state::<Visibility>().hidden.lock().unwrap() = hide && overlay_on(app);
    let _ = app.emit("hidden-changed", hide && overlay_on(app));
    tray::sync(app);
}

pub fn toggle(app: &AppHandle) {
    set_hidden(app, !is_hidden(app));
}

/// The Hide key in the system strip.
#[tauri::command]
pub fn toggle_hidden(app: AppHandle) {
    toggle(&app);
}

/// The UI turned overlay mode off while hidden, or came back by itself.
#[tauri::command]
pub fn show_dashboard(app: AppHandle) {
    set_hidden(&app, false);
}

#[cfg(test)]
mod tests {
    use super::minimised_change;

    #[test]
    fn minimised_reports_only_a_change() {
        assert_eq!(minimised_change(false, false), None);
        assert_eq!(minimised_change(true, true), None);
        assert_eq!(minimised_change(false, true), Some(true));
        assert_eq!(minimised_change(true, false), Some(false));
    }
}
