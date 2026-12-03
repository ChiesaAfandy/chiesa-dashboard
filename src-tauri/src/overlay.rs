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
    not_a_cover::set(&app, enabled);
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

/// Browsers (Chrome, Edge, and Teams or YouTube in them) pause a page's video when another
/// window covers theirs completely (Chiesa 3 Dec: the meeting froze and flickered each time the
/// mouse touched the dashboard). They don't count click-through windows, so the dashboard was
/// fine at rest, but over a key the window takes the mouse, and to them it was a full-screen
/// window on top. They don't count tool windows either, so in overlay mode the dashboard is one
/// (WS_EX_TOOLWINDOW). tao rewrites the whole extended style on every change (the mouse loop
/// changes it all the time), so the flag is added back in WM_STYLECHANGING, on every rewrite.
mod not_a_cover {
    use tauri::AppHandle;

    #[cfg(windows)]
    mod win {
        use std::ffi::c_void;
        use std::sync::atomic::{AtomicBool, Ordering};

        type Hwnd = *mut c_void;
        type SubProc = unsafe extern "system" fn(Hwnd, u32, usize, isize, usize, usize) -> isize;

        #[link(name = "user32")]
        unsafe extern "system" {
            fn GetWindowLongPtrW(hwnd: Hwnd, index: i32) -> isize;
            fn SetWindowLongPtrW(hwnd: Hwnd, index: i32, value: isize) -> isize;
            fn SetWindowPos(hwnd: Hwnd, after: Hwnd, x: i32, y: i32, cx: i32, cy: i32, flags: u32) -> i32;
        }
        #[link(name = "comctl32")]
        unsafe extern "system" {
            fn SetWindowSubclass(hwnd: Hwnd, proc: SubProc, id: usize, data: usize) -> i32;
            fn DefSubclassProc(hwnd: Hwnd, msg: u32, wparam: usize, lparam: isize) -> isize;
        }

        const GWL_EXSTYLE: i32 = -20;
        const WS_EX_TOOLWINDOW: u32 = 0x0000_0080;
        const WM_STYLECHANGING: u32 = 0x007C;
        const SWP_FLAGS: u32 = 0x0001 | 0x0002 | 0x0004 | 0x0010 | 0x0020; // NOSIZE NOMOVE NOZORDER NOACTIVATE FRAMECHANGED
        const SUBCLASS_ID: usize = 0x0D45_4B31;

        static ON: AtomicBool = AtomicBool::new(false);
        static HOOKED: AtomicBool = AtomicBool::new(false);

        #[repr(C)]
        struct StyleStruct {
            old: u32,
            new: u32,
        }

        unsafe extern "system" fn proc(hwnd: Hwnd, msg: u32, wparam: usize, lparam: isize, _: usize, _: usize) -> isize {
            if msg == WM_STYLECHANGING && wparam as i32 == GWL_EXSTYLE && lparam != 0 {
                // SAFETY: for WM_STYLECHANGING, lparam points to the STYLESTRUCT Windows is about to apply.
                let style = unsafe { &mut *(lparam as *mut StyleStruct) };
                if ON.load(Ordering::Relaxed) {
                    style.new |= WS_EX_TOOLWINDOW;
                } else {
                    style.new &= !WS_EX_TOOLWINDOW;
                }
            }
            // SAFETY: hands the message on to the next window procedure, as every subclass must.
            unsafe { DefSubclassProc(hwnd, msg, wparam, lparam) }
        }

        /// On the window's own thread (SetWindowSubclass needs it).
        pub fn apply(hwnd: Hwnd, on: bool) {
            ON.store(on, Ordering::Relaxed);
            // SAFETY: plain Win32 calls on our own live window handle, from its thread.
            unsafe {
                if !HOOKED.swap(true, Ordering::Relaxed) && SetWindowSubclass(hwnd, proc, SUBCLASS_ID, 0) == 0 {
                    HOOKED.store(false, Ordering::Relaxed);
                }
                let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE) as u32;
                let next = if on { ex | WS_EX_TOOLWINDOW } else { ex & !WS_EX_TOOLWINDOW };
                if next != ex {
                    SetWindowLongPtrW(hwnd, GWL_EXSTYLE, next as isize);
                    SetWindowPos(hwnd, std::ptr::null_mut(), 0, 0, 0, 0, SWP_FLAGS);
                }
            }
        }
    }

    pub fn set(app: &AppHandle, on: bool) {
        #[cfg(windows)]
        {
            use tauri::Manager;
            let handle = app.clone();
            let _ = app.run_on_main_thread(move || {
                if let Some(window) = handle.get_webview_window("main") {
                    if let Ok(hwnd) = window.hwnd() {
                        win::apply(hwnd.0 as *mut std::ffi::c_void, on);
                    }
                }
            });
        }
        #[cfg(not(windows))]
        let _ = (app, on);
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
