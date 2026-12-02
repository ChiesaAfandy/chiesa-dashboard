//! Overlay mode: the window is transparent and lets clicks through,
//! except where the UI has something clickable.
//!
//! How it works: the UI sends the rectangles of everything clickable
//! (`set_hit_rects`). A small loop reads the mouse position ~30 times a
//! second. Mouse over a rectangle → the window takes clicks. Mouse over
//! empty space → the window ignores the mouse and the app behind gets it.
//! A click that goes through to the app behind is also told to the page
//! ("clicked-through"), so open peeks close, as a click on empty space does.

use std::{sync::Mutex, thread, time::Duration};

use serde::Deserialize;
use tauri::{AppHandle, Emitter, Manager, State};

/// A clickable area, in physical pixels, relative to the window's top-left.
#[derive(Clone, Copy, Deserialize)]
pub struct Rect {
    x: f64,
    y: f64,
    w: f64,
    h: f64,
    /// True for diamond-shaped things: only the diamond inside the box counts,
    /// not its empty corners.
    #[serde(default)]
    diamond: bool,
}

impl Rect {
    fn contains(&self, x: f64, y: f64) -> bool {
        let inside_box =
            x >= self.x && x < self.x + self.w && y >= self.y && y < self.y + self.h;
        if !inside_box || !self.diamond {
            return inside_box;
        }
        // A diamond is every point whose distance from the centre, measured
        // sideways plus up-and-down (each as a share of half the box), is at most 1.
        let dx = (x - (self.x + self.w / 2.0)).abs() / (self.w / 2.0);
        let dy = (y - (self.y + self.h / 2.0)).abs() / (self.h / 2.0);
        dx + dy <= 1.0
    }
}

#[derive(Default)]
pub struct Overlay {
    pub(crate) enabled: Mutex<bool>,
    rects: Mutex<Vec<Rect>>,
}

#[tauri::command]
pub fn set_hit_rects(state: State<Overlay>, rects: Vec<Rect>) {
    *state.rects.lock().unwrap() = rects;
}

#[tauri::command]
pub fn set_overlay(app: AppHandle, state: State<Overlay>, enabled: bool) {
    *state.enabled.lock().unwrap() = enabled;
    // Hidden in overlay mode is drawn by the UI; leaving overlay mode shows the dashboard again.
    if !enabled {
        *app.state::<crate::visibility::Visibility>().hidden.lock().unwrap() = false;
    }
    crate::tray::sync(&app);
    if let Some(window) = app.get_webview_window("main") {
        if !enabled {
            let _ = window.set_ignore_cursor_events(false);
        }
        // Over a game the dashboard must never take the keyboard by itself:
        // clicking a button leaves the game focused. Typing turns it back on
        // for a moment (`set_typing`).
        let _ = window.set_focusable(!enabled);
    }
}

/// Overlay mode, a text field got (or lost) the cursor: let the window take
/// the keyboard while typing, then give it back.
#[tauri::command]
pub fn set_typing(app: AppHandle, state: State<Overlay>, typing: bool) {
    if !*state.enabled.lock().unwrap() {
        return;
    }
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_focusable(typing);
        if typing {
            let _ = window.set_focus();
        }
    }
}

/// Settings → "Always on top".
#[tauri::command]
pub fn set_always_on_top(app: AppHandle, on: bool) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_always_on_top(on);
    }
}

#[cfg(windows)]
#[link(name = "user32")]
unsafe extern "system" {
    fn GetAsyncKeyState(key: i32) -> i16;
}

/// Whether the left mouse button is down right now (Windows only).
fn left_button_down() -> bool {
    #[cfg(windows)]
    {
        // SAFETY: a plain Win32 call with no pointers; 0x01 = VK_LBUTTON.
        unsafe { GetAsyncKeyState(0x01) < 0 }
    }
    #[cfg(not(windows))]
    {
        false
    }
}

/// Starts the mouse loop. Runs for the life of the app.
pub fn start(app: AppHandle) {
    thread::spawn(move || {
        let mut ignoring = false;
        let mut was_down = false;
        loop {
            thread::sleep(Duration::from_millis(33));

            let state = app.state::<Overlay>();
            if !*state.enabled.lock().unwrap() {
                // Overlay just went off: this loop may have set "ignore the mouse" a moment after
                // `set_overlay(false)` cleared it, which left a window nothing could click (report
                // 27 Nov, Welcome after Delete all data). The loop clears its own flag.
                if ignoring {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.set_ignore_cursor_events(false);
                    }
                }
                ignoring = false;
                continue;
            }
            let Some(window) = app.get_webview_window("main") else {
                continue;
            };
            let (Ok(cursor), Ok(origin)) = (window.cursor_position(), window.inner_position())
            else {
                continue;
            };

            let x = cursor.x - origin.x as f64;
            let y = cursor.y - origin.y as f64;
            let over_ui = state.rects.lock().unwrap().iter().any(|r| r.contains(x, y));

            // A click on empty space, inside this window, went to the app behind. Only when the
            // window was already letting the mouse through as the button went down (`ignoring`,
            // still last tick's answer here): a click that closed a sheet takes the cover away
            // while the button is still held, and must not count a second time (Chiesa 2 Dec 23.58).
            let down = left_button_down();
            if down && !was_down && ignoring {
                if let Ok(size) = window.inner_size() {
                    if x >= 0.0 && y >= 0.0 && x < size.width as f64 && y < size.height as f64 {
                        let _ = window.emit("clicked-through", ());
                    }
                }
            }
            was_down = down;

            // Only talk to the window when the answer changes.
            if over_ui == ignoring {
                ignoring = !over_ui;
                let _ = window.set_ignore_cursor_events(ignoring);
            }
        }
    });
}
