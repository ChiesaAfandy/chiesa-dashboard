//! Capture from anywhere: Ctrl+Alt+. opens a small Capture box on the
//! monitor the mouse is on, over whatever app is in front. Enter sends the
//! line to the dashboard (which writes it and shows Undo) and the box hides,
//! so Windows hands the keyboard straight back to the app you were in.
//!
//! The box is a second, hidden window running the same web page; the page
//! sees `window.__VIEW__ = 'capture'` and draws only the box (src/main.ts).

use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut};

pub const LABEL: &str = "capture";
const WIDTH: f64 = 760.0;
const HEIGHT: f64 = 178.0;

/// The key: Ctrl+Alt+. (Ctrl+. alone is VS Code's Quick Fix).
pub fn shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::Period)
}

/// Makes the hidden window once, at start.
pub fn create(app: &AppHandle) -> tauri::Result<()> {
    WebviewWindowBuilder::new(app, LABEL, WebviewUrl::App("index.html".into()))
        .title("Capture")
        .initialization_script("window.__VIEW__ = 'capture';")
        .inner_size(WIDTH, HEIGHT)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .resizable(false)
        .visible(false)
        .build()?;
    Ok(())
}

/// Settings → Shortcuts: clicking "Capture from anywhere" opens the box, as the key does.
#[tauri::command]
pub fn capture_open(app: AppHandle) {
    show(&app);
}

/// The key: a second Ctrl+Alt+. closes the box it opened (foundation B6.6; Chiesa's report 18 Dec);
/// before, it re-opened the box and cleared what was typed. Only a box that's showing *and* has the
/// keyboard closes: one drawn without the keyboard (Windows refused the focus), or caught between
/// losing it and hiding itself, is brought forward again instead.
pub fn toggle(app: &AppHandle) {
    match app.get_webview_window(LABEL) {
        Some(window) if window.is_visible().unwrap_or(false) && window.is_focused().unwrap_or(false) => {
            let _ = window.hide();
        }
        _ => show(app),
    }
}

/// Shows the box near the top of the monitor under the mouse, and gives it the keyboard.
pub fn show(app: &AppHandle) {
    let Some(window) = app.get_webview_window(LABEL) else {
        return;
    };
    if let (Ok(cursor), Ok(monitors)) = (app.cursor_position(), window.available_monitors()) {
        let under_mouse = monitors.iter().find(|m| {
            let (p, s) = (m.position(), m.size());
            cursor.x >= p.x as f64
                && cursor.x < p.x as f64 + s.width as f64
                && cursor.y >= p.y as f64
                && cursor.y < p.y as f64 + s.height as f64
        });
        if let Some(monitor) = under_mouse {
            let width = (WIDTH * monitor.scale_factor()) as i32;
            let x = monitor.position().x + (monitor.size().width as i32 - width) / 2;
            let y = monitor.position().y + (monitor.size().height as f64 * 0.28) as i32;
            let _ = window.set_position(PhysicalPosition::new(x, y));
        }
    }
    let _ = window.show();
    let _ = window.set_focus();
    // The page clears the box and asks the dashboard for today and the tags.
    let _ = window.emit("capture-open", ());
}
