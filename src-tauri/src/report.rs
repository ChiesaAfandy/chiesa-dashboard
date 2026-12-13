//! Report from anywhere: Ctrl+Alt+/ takes a screenshot of the monitor the
//! mouse is on (with a red ring where the mouse was), then opens a small
//! Report box over it: Bug or Idea, a few words, Enter. Each report is added
//! to REPORTS.md in the reports folder, with its pictures and videos in shots/, so a whole
//! list can be fixed in one session later.
//!
//! The box is a third hidden window running the same page; it sees
//! `window.__VIEW__ = 'report'` and draws only the box (src/main.ts). Your own
//! pictures (Ctrl+V), dropped or picked files and a fresh screen recording can be added too.

use std::{
    fs,
    io::{Cursor, Write},
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

use base64::Engine;
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, State, WebviewUrl, WebviewWindowBuilder};

use crate::places::{inside, shot_type, Places};
use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut};
use xcap::{
    image::{imageops, ImageFormat, Rgba, RgbaImage},
    Monitor,
};

pub const LABEL: &str = "report";
const WIDTH: f64 = 760.0;
const HEIGHT: f64 = 600.0;

/// The key: Ctrl+Alt+/ (next to Ctrl+Alt+. for Capture).
pub fn shortcut() -> Shortcut {
    Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::Slash)
}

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

/// One report, as the box sends it. `entry` is the Markdown to add; a line
/// holding `{files}` becomes one line per picture or video (or is dropped when there are none).
#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Report {
    entry: String,
    file_name: String,
    files: Vec<Attachment>,
}

/// A picture or video: a file on disk (the screenshot, a dropped or picked file,
/// a recording) or something pasted (a data: URL: a picture, or a copied video).
#[derive(serde::Deserialize)]
pub struct Attachment {
    path: Option<String>,
    data: Option<String>,
    /// For pasted data: the file type (png, mp4…).
    ext: Option<String>,
}

#[derive(serde::Serialize)]
pub struct Saved {
    folder: String,
    /// REPORTS.md, for "Open".
    list: String,
    /// The report's first line ("## 2026-11-19 20.56 · Bug"), for "Undo".
    head: String,
    open: usize,
}

const HEADER: &str = "# Reports\n\n_Written by the dashboard (Ctrl+Alt+/ or right-click → Report this…). Each one: what, its pictures and videos, and what was on screen. Claude ticks a report when it is fixed._\n";

const VIDEO: [&str; 6] = ["mp4", "mkv", "webm", "mov", "avi", "wmv"];

/// Only the box's own screenshot may be deleted: `chiesa-report-<digits>.png` directly
/// in the temp folder (`take` above). `starts_with(temp)` let `<temp>\..\anything` through (audit 13 Dec).
fn is_our_shot(path: &Path) -> bool {
    let name = path.file_name().and_then(|n| n.to_str()).unwrap_or_default();
    let digits = name.strip_prefix("chiesa-report-").and_then(|n| n.strip_suffix(".png")).unwrap_or_default();
    path.parent() == Some(std::env::temp_dir().as_path()) && !digits.is_empty() && digits.chars().all(|c| c.is_ascii_digit())
}

/// Copies each attachment into shots/ (temp screenshots are then removed; your own files are left alone)
/// and adds the report to REPORTS.md; returns how many reports are still open.
#[tauri::command]
pub fn report_save(places: State<Places>, report: Report) -> Result<Saved, String> {
    let folder = places.reports();
    let shots = folder.join("shots");
    // The name the box makes ("2026-12-13_2010-05"): nothing else, so no copy lands outside shots/ (review 13 Dec).
    let plain = |c: char| c.is_ascii_alphanumeric() || c == '_' || c == '-';
    if report.file_name.is_empty() || report.file_name.len() > 60 || !report.file_name.chars().all(plain) {
        return Err(format!("Not a report name: {}", report.file_name));
    }
    fs::create_dir_all(&shots).map_err(|e| e.to_string())?;

    let mut links = Vec::new();
    for (n, file) in report.files.iter().enumerate() {
        let stem = format!("{}-{}", report.file_name, n + 1);
        let name = if let Some(data) = file.data.as_deref() {
            let raw = data.split_once(',').map_or(data, |(_, raw)| raw);
            let bytes = base64::engine::general_purpose::STANDARD
                .decode(raw)
                .map_err(|e| e.to_string())?;
            // Pictures and videos only: Open hands a shot to its own app.
            let ext = shot_type(&format!("x.{}", file.ext.as_deref().unwrap_or("png"))).unwrap_or_else(|| "png".into());
            let name = format!("{stem}.{ext}");
            fs::write(shots.join(&name), bytes).map_err(|e| e.to_string())?;
            name
        } else if let Some(path) = file.path.as_deref().map(Path::new) {
            let Some(ext) = shot_type(&path.to_string_lossy()) else {
                return Err(format!("Only pictures and videos can be added: {}", path.display()));
            };
            let name = format!("{stem}.{ext}");
            // copy (the temp folder may be on another drive)
            fs::copy(path, shots.join(&name)).map_err(|e| format!("{}: {e}", path.display()))?;
            if is_our_shot(path) {
                let _ = fs::remove_file(path);
            }
            name
        } else {
            continue;
        };
        let ext = name.rsplit('.').next().unwrap_or_default();
        links.push(if VIDEO.contains(&ext) {
            format!("[▶ video {}](shots/{name})", n + 1)
        } else {
            format!("![picture {}](shots/{name})", n + 1)
        });
    }

    let entry: String = report
        .entry
        .lines()
        .flat_map(|line| {
            if line.contains("{files}") {
                links.clone()
            } else {
                vec![line.to_string()]
            }
        })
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

    Ok(Saved {
        folder: folder.to_string_lossy().into_owned(),
        list: list.to_string_lossy().into_owned(),
        head: entry.lines().next().unwrap_or_default().to_string(),
        open: open_count(&list),
    })
}

fn open_count(list: &Path) -> usize {
    let text = fs::read_to_string(list).unwrap_or_default();
    text.lines().filter(|l| l.starts_with("- [ ]")).count()
}

/// The reports folder, REPORTS.md in it, and how many reports are open (for Settings).
#[derive(serde::Serialize)]
pub struct Place {
    folder: String,
    list: String,
    open: usize,
}

#[tauri::command]
pub fn report_place(places: State<Places>) -> Place {
    let folder = places.reports();
    let list = folder.join("REPORTS.md");
    Place {
        open: open_count(&list),
        folder: folder.to_string_lossy().into_owned(),
        list: list.to_string_lossy().into_owned(),
    }
}

/// Undo on the "Report saved" toast: takes that report out of REPORTS.md and
/// deletes the copies of its pictures and videos (your own files are untouched).
#[tauri::command]
pub fn report_undo(places: State<Places>, head: String) -> Result<usize, String> {
    let list = places.reports().join("REPORTS.md");
    let text = fs::read_to_string(&list).map_err(|e| e.to_string())?;
    let Some(start) = text.rfind(&format!("\n{head}\n")) else {
        return Err("That report isn't in the list any more.".into());
    };
    let rest = &text[start + 1..];
    let end = rest.find("\n## ").map_or(text.len(), |i| start + 1 + i);
    let block = &text[start..end];
    let shots = list.parent().unwrap_or(Path::new(".")).join("shots");
    for part in block.split("(shots/").skip(1) {
        // Only a picture or video inside shots/ (a name like `C:x.png` would leave it, review 13 Dec).
        if let Some(path) = part.split(')').next().filter(|n| shot_type(n).is_some()).and_then(|n| inside(&shots, n).ok()) {
            let _ = fs::remove_file(path);
        }
    }
    let kept = format!("{}{}", &text[..start], &text[end..]);
    fs::write(&list, kept).map_err(|e| e.to_string())?;
    Ok(open_count(&list))
}

/// Settings → Shortcuts: clicking "Report a bug or idea" opens the box, as the key does.
#[tauri::command]
pub fn report_open(app: AppHandle) {
    open(&app);
}

/// A screen recording made in the last 15 minutes (Snipping Tool Win+Shift+R,
/// or Game Bar Win+Alt+R), so the box can offer to add it.
#[derive(serde::Serialize)]
pub struct Recording {
    path: String,
    name: String,
    mb: f64,
    minutes: u64,
}

#[tauri::command]
pub fn report_recent_recording() -> Option<Recording> {
    let home = PathBuf::from(std::env::var_os("USERPROFILE").or_else(|| std::env::var_os("HOME"))?);
    let videos = home.join("Videos");
    let places = [videos.join("Screen Recordings"), videos.join("Captures"), videos];
    let newest = places
        .iter()
        .filter_map(|dir| fs::read_dir(dir).ok())
        .flatten()
        .flatten()
        .filter_map(|entry| {
            let path = entry.path();
            let ext = path.extension()?.to_str()?.to_lowercase();
            let meta = entry.metadata().ok()?;
            (meta.is_file() && VIDEO.contains(&ext.as_str())).then(|| (meta.modified().ok(), meta.len(), path))
        })
        .filter_map(|(time, len, path)| Some((time?.elapsed().ok()?, len, path)))
        .filter(|(age, _, _)| age.as_secs() < 15 * 60)
        .min_by_key(|(age, _, _)| *age)?;
    let (age, len, path) = newest;
    Some(Recording {
        name: path.file_name()?.to_string_lossy().into_owned(),
        path: path.to_string_lossy().into_owned(),
        mb: (len as f64 / 1_048_576.0 * 10.0).round() / 10.0,
        minutes: age.as_secs() / 60,
    })
}

/// Esc: the box closes and its screenshot is thrown away.
#[tauri::command]
pub fn report_discard(shot: Option<String>) {
    if let Some(shot) = shot {
        if is_our_shot(Path::new(&shot)) {
            let _ = fs::remove_file(shot);
        }
    }
}

// ── The report manager (Tools → Reports, report 19 Nov) ─────────────────────────────

/// One Markdown file of reports: REPORTS.md (open) or one under done/ (finished ones, by month).
#[derive(serde::Serialize)]
pub struct ReportFile {
    /// Relative to the reports folder: "REPORTS.md", "done/2026-11.md".
    name: String,
    text: String,
}

/// Only REPORTS.md and Markdown files directly under done/ can be read or written here.
fn report_path(folder: &Path, name: &str) -> Result<PathBuf, String> {
    let ok = name == "REPORTS.md"
        || (name.starts_with("done/") && name.ends_with(".md") && !name[5..].contains(['/', '\\']) && !name.contains(".."));
    if ok { Ok(folder.join(name)) } else { Err(format!("Not a report file: {name}")) }
}

/// Every report file, for the manager: REPORTS.md first, then done/ newest first.
#[tauri::command]
pub fn report_files(places: State<Places>) -> Vec<ReportFile> {
    let folder = places.reports();
    let mut files = vec![ReportFile { name: "REPORTS.md".into(), text: fs::read_to_string(folder.join("REPORTS.md")).unwrap_or_default() }];
    let mut done: Vec<String> = fs::read_dir(folder.join("done"))
        .map(|dir| dir.flatten().filter_map(|e| e.file_name().into_string().ok()).filter(|n| n.ends_with(".md")).collect())
        .unwrap_or_default();
    done.sort();
    done.reverse();
    for name in done {
        let text = fs::read_to_string(folder.join("done").join(&name)).unwrap_or_default();
        files.push(ReportFile { name: format!("done/{name}"), text });
    }
    files
}

/// Saves one report file (ticked, edited, archived from or into).
#[tauri::command]
pub fn report_write(places: State<Places>, name: String, text: String) -> Result<(), String> {
    let folder = places.reports();
    let path = report_path(&folder, &name)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::write(path, text).map_err(|e| e.to_string())
}

#[cfg(test)]
mod manager_tests {
    use super::*;
    #[test]
    fn only_report_files_can_be_written() {
        let folder = Path::new("/r");
        assert!(report_path(folder, "REPORTS.md").is_ok());
        assert!(report_path(folder, "done/2026-11.md").is_ok());
        assert!(report_path(folder, "../x.md").is_err());
        assert!(report_path(folder, "done/../../x.md").is_err());
        assert!(report_path(folder, "shots/a.png").is_err());
    }

    #[test]
    fn only_the_box_screenshot_is_thrown_away() {
        let temp = std::env::temp_dir();
        assert!(is_our_shot(&temp.join("chiesa-report-1765631000123.png")));
        assert!(!is_our_shot(&temp.join("..").join("chiesa-report-1.png")));
        assert!(!is_our_shot(&temp.join("sub").join("chiesa-report-1.png")));
        assert!(!is_our_shot(&temp.join("..").join("Users").join("me").join("notes.md")));
        assert!(!is_our_shot(&temp.join("chiesa-report-.png")));
        assert!(!is_our_shot(&temp.join("chiesa-report-1.png.lnk")));
    }
}
