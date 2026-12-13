//! Report from anywhere: Ctrl+Alt+/ takes a screenshot of the monitor the
//! mouse is on (with a red ring where the mouse was), then opens a small
//! Report box over it: Bug or Idea, a few words, Enter. Each report is added
//! to REPORTS.md in the reports folder, with its picture in shots/, so a whole
//! list can be fixed in one session later.
//!
//! The box is a third hidden window running the same page; it sees
//! `window.__VIEW__ = 'report'` and draws only the box (src/main.ts). Your own
//! screenshot (Win+Shift+S, then Ctrl+V in the box) replaces the automatic one.

use std::{
    fs,
    io::{Cursor, Write},
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

use base64::Engine;
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut};
use xcap::{
    image::{imageops, ImageFormat, Rgba, RgbaImage},
    Monitor,
};

pub const LABEL: &str = "report";
const WIDTH: f64 = 760.0;
const HEIGHT: f64 = 520.0;

/// The key: Ctrl+Alt+/ (next to Ctrl+Alt+. for Capture).
pub fn shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::Slash)
}

/// The project folder on this PC: reports go into its `feedback` folder when it exists,
/// so Claude can read them there. Otherwise "Dashboard reports" next to the journal folder.
const PROJECT_FOLDER: &str = r"D:\Project\Personal Dashboard";

/// What the box shows: the screenshot (kept in the temp folder until saved), a small copy, and where it was taken.
#[derive(Clone, serde::Serialize)]
pub struct Shot {
    path: String,
    thumb: String,
    place: String,
}

/// Makes the hidden window once, at start.
pub fn create(app: &AppHandle) -> tauri::Result<()> {
    WebviewWindowBuilder::new(app, LABEL, WebviewUrl::App("index.html".into()))
        .title("Report")
        .initialization_script("window.__VIEW__ = 'report';")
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

/// What the box gets when it opens: the screenshot, and (from the dashboard's
/// right-click menu) what was right-clicked.
#[derive(Clone, serde::Serialize)]
struct Opened {
    shot: Option<Shot>,
    target: Option<String>,
}

/// Ctrl+Alt+/ : at the mouse.
pub fn open(app: &AppHandle) {
    open_at(app, app.cursor_position().ok(), None);
}

/// The dashboard's right-click menu → "Report this…": at the spot that was
/// right-clicked (x, y inside the window, in CSS pixels), naming what was there.
#[tauri::command]
pub fn report_here(window: tauri::WebviewWindow, x: f64, y: f64, target: String) {
    let spot = window.inner_position().ok().zip(window.scale_factor().ok()).map(|(p, scale)| {
        PhysicalPosition::new(p.x as f64 + x * scale, p.y as f64 + y * scale)
    });
    open_at(window.app_handle(), spot, Some(target));
}

/// Takes the screenshot first (so the box isn't in it), then shows the box on the same monitor.
fn open_at(app: &AppHandle, cursor: Option<PhysicalPosition<f64>>, target: Option<String>) {
    let Some(window) = app.get_webview_window(LABEL) else {
        return;
    };
    let shot = cursor.and_then(|c| match take(c.x as i32, c.y as i32) {
        Ok(shot) => Some(shot),
        Err(error) => {
            log::warn!("Report: the screenshot failed: {error}");
            None
        }
    });
    if let (Some(cursor), Ok(monitors)) = (cursor, window.available_monitors()) {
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
            let y = monitor.position().y + (monitor.size().height as f64 * 0.18) as i32;
            let _ = window.set_position(PhysicalPosition::new(x, y));
        }
    }
    let _ = window.show();
    let _ = window.set_focus();
    let _ = window.emit("report-open", Opened { shot, target });
}

/// A screenshot of the monitor at (x, y), with a ring where the mouse is.
fn take(x: i32, y: i32) -> Result<Shot, String> {
    let text = |e: xcap::XCapError| e.to_string();
    let monitor = Monitor::from_point(x, y).map_err(text)?;
    let (left, top) = (monitor.x().map_err(text)?, monitor.y().map_err(text)?);
    let mut image = monitor.capture_image().map_err(text)?;
    ring(&mut image, x - left, y - top);

    let path = std::env::temp_dir().join(format!("chiesa-report-{}.png", millis()));
    image.save(&path).map_err(|e| e.to_string())?;

    let width = 640.min(image.width());
    let small = imageops::thumbnail(&image, width, width * image.height() / image.width().max(1));
    let mut bytes = Vec::new();
    small
        .write_to(&mut Cursor::new(&mut bytes), ImageFormat::Png)
        .map_err(|e| e.to_string())?;

    let name = monitor
        .friendly_name()
        .or_else(|_| monitor.name())
        .unwrap_or_default();
    Ok(Shot {
        path: path.to_string_lossy().into_owned(),
        thumb: format!(
            "data:image/png;base64,{}",
            base64::engine::general_purpose::STANDARD.encode(&bytes)
        ),
        place: format!(
            "{name} {}×{}, mouse at {}, {}",
            image.width(),
            image.height(),
            x - left,
            y - top
        ),
    })
}

/// A red ring (the late colour) around the mouse position.
fn ring(image: &mut RgbaImage, cx: i32, cy: i32) {
    let (width, height) = (image.width() as i32, image.height() as i32);
    for dy in -28..=28 {
        for dx in -28..=28 {
            let distance = ((dx * dx + dy * dy) as f32).sqrt();
            let (x, y) = (cx + dx, cy + dy);
            if (21.0..=25.0).contains(&distance) && x >= 0 && y >= 0 && x < width && y < height {
                image.put_pixel(x as u32, y as u32, Rgba([239, 74, 91, 255]));
            }
        }
    }
}

fn millis() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or_default()
}

fn folder(vault: Option<String>) -> PathBuf {
    let project = Path::new(PROJECT_FOLDER);
    if project.is_dir() {
        return project.join("feedback");
    }
    match vault.as_deref().map(Path::new).and_then(Path::parent) {
        Some(parent) => parent.join("Dashboard reports"),
        None => std::env::temp_dir().join("Dashboard reports"),
    }
}

/// One report, as the box sends it. `entry` is the Markdown to add; `{shot}` in it
/// becomes the picture's link (or the line is dropped when there is no picture).
#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Report {
    entry: String,
    file_name: String,
    shot: Option<String>,
    pasted: Option<String>,
    vault: Option<String>,
}

#[derive(serde::Serialize)]
pub struct Saved {
    folder: String,
    open: usize,
}

const HEADER: &str = "# Reports\n\n_Written by the dashboard (Ctrl+Alt+/). Each one: what, a screenshot, and what was on screen. Claude ticks a report when it is fixed._\n";

/// Saves the picture into shots/ and adds the report to REPORTS.md; returns how many are still open.
#[tauri::command]
pub fn report_save(report: Report) -> Result<Saved, String> {
    let folder = folder(report.vault);
    let shots = folder.join("shots");
    fs::create_dir_all(&shots).map_err(|e| e.to_string())?;

    let picture = format!("{}.png", report.file_name);
    let saved_picture = if let Some(pasted) = report.pasted.as_deref() {
        let data = pasted.split_once(',').map_or(pasted, |(_, data)| data);
        let bytes = base64::engine::general_purpose::STANDARD
            .decode(data)
            .map_err(|e| e.to_string())?;
        fs::write(shots.join(&picture), bytes).map_err(|e| e.to_string())?;
        if let Some(shot) = report.shot.as_deref() {
            let _ = fs::remove_file(shot); // replaced by the pasted one
        }
        true
    } else if let Some(shot) = report.shot.as_deref() {
        // copy, then remove: the temp folder may be on another drive
        fs::copy(shot, shots.join(&picture)).map_err(|e| e.to_string())?;
        let _ = fs::remove_file(shot);
        true
    } else {
        false
    };

    let entry: String = report
        .entry
        .lines()
        .filter(|line| saved_picture || !line.contains("{shot}"))
        .map(|line| line.replace("{shot}", &format!("shots/{picture}")))
        .collect::<Vec<_>>()
        .join("\n");

    let list = folder.join("REPORTS.md");
    let is_new = !list.exists();
    let mut file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(&list)
        .map_err(|e| e.to_string())?;
    if is_new {
        file.write_all(HEADER.as_bytes()).map_err(|e| e.to_string())?;
    }
    file.write_all(format!("\n{entry}\n").as_bytes())
        .map_err(|e| e.to_string())?;

    let text = fs::read_to_string(&list).unwrap_or_default();
    Ok(Saved {
        folder: folder.to_string_lossy().into_owned(),
        open: text.lines().filter(|l| l.starts_with("- [ ]")).count(),
    })
}

/// Esc: the box closes and its screenshot is thrown away.
#[tauri::command]
pub fn report_discard(shot: Option<String>) {
    if let Some(shot) = shot {
        if Path::new(&shot).starts_with(std::env::temp_dir()) {
            let _ = fs::remove_file(shot);
        }
    }
}
