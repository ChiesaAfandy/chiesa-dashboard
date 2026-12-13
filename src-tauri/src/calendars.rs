//! Outside calendars (R12 D3–D8): read-only iCal links, fetched here so the
//! window's strict CSP stays as it is and no browser rules (CORS) get in the way.
//!
//! - The link is a secret: it lives in Windows Credential Manager (D6), never in
//!   the journal folder, never in a log, never sent back to the screen.
//! - The last good copy is kept in the app's data folder (`calendars/<id>.ics`),
//!   so the Calendar works offline and keeps showing it when a fetch fails (D8).
//! - Which calendars there are (names, colours, Show on Home) is a small JSON
//!   file next to the copies: it's this PC's, like the links.
//! Nothing here can write to a calendar: there is only GET.

use serde::Serialize;
use std::{
    fs,
    path::PathBuf,
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager};

const SERVICE: &str = "Chiesa Dashboard calendars";
const MAX_BYTES: usize = 15 * 1024 * 1024;

fn folder(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?.join("calendars");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Ids are made by the app ("work-k3x9"): letters, digits and dashes only.
fn checked(id: &str) -> Result<&str, String> {
    if !id.is_empty() && id.len() <= 40 && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
        Ok(id)
    } else {
        Err("Not a calendar id".into())
    }
}

fn entry(id: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(SERVICE, checked(id)?).map_err(|e| e.to_string())
}

fn write_safely(path: &PathBuf, bytes: &[u8]) -> Result<(), String> {
    let temp = path.with_extension("tmp");
    fs::write(&temp, bytes).map_err(|e| e.to_string())?;
    fs::rename(&temp, path).map_err(|e| e.to_string())
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

/// "webcal://" is how calendar apps spell https for subscriptions.
fn normal_link(url: &str) -> Result<String, String> {
    let url = url.trim();
    let url = if let Some(rest) = url.strip_prefix("webcal://") { format!("https://{rest}") } else { url.to_string() };
    if url.starts_with("http://") {
        // The link is a secret: never sent unencrypted (review 9 Dec).
        return Err("Use the https:// link: a plain http:// link would send your calendar's secret address unencrypted".into());
    }
    if !url.starts_with("https://") || url.contains(char::is_whitespace) {
        return Err("That isn't a calendar link: it should start with https:// or webcal://".into());
    }
    Ok(url)
}

/// Properties that are never kept (D7: only title, time, place, all day and busy/free are
/// needed; descriptions, people and meeting links stay with the calendar).
const DROP: [&str; 12] = ["DESCRIPTION", "X-ALT-DESC", "ATTENDEE", "ORGANIZER", "ATTACH", "COMMENT", "CONTACT", "URL", "CONFERENCE", "X-MICROSOFT-SKYPETEAMSMEETINGURL", "X-MICROSOFT-ONLINEMEETINGINFORMATION", "X-GOOGLE-CONFERENCE"];

/// The calendar without the properties above (folded continuation lines go with their property).
fn reduced(text: &str) -> String {
    let mut out = String::with_capacity(text.len() / 2);
    let mut dropping = false;
    for line in text.split_inclusive('\n') {
        if line.starts_with(' ') || line.starts_with('\t') {
            if !dropping {
                out.push_str(line);
            }
            continue;
        }
        let name = line.split(|c| c == ';' || c == ':').next().unwrap_or("").trim().to_ascii_uppercase();
        dropping = DROP.contains(&name.as_str()) || name.starts_with("X-MS-OLK-");
        if !dropping {
            out.push_str(line);
        }
    }
    out
}

#[derive(Serialize)]
pub struct Copy {
    /// The calendar file, or nothing yet.
    text: Option<String>,
    /// When that copy was fetched (ms since 1970).
    at: Option<u64>,
    /// Why this fetch failed, in plain words (the copy is the last good one).
    error: Option<String>,
}

fn cached(app: &AppHandle, id: &str) -> Result<Copy, String> {
    let dir = folder(app)?;
    let text = fs::read_to_string(dir.join(format!("{id}.ics"))).ok();
    let at = fs::read_to_string(dir.join(format!("{id}.at"))).ok().and_then(|s| s.trim().parse().ok());
    Ok(Copy { text, at, error: None })
}

/// The list of calendars (JSON written by the Calendar module), "[]" when there is none.
#[tauri::command]
pub fn calendars_list(app: AppHandle) -> Result<String, String> {
    Ok(fs::read_to_string(folder(&app)?.join("calendars.json")).unwrap_or_else(|_| "[]".into()))
}

#[tauri::command]
pub fn calendars_save(app: AppHandle, json: String) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(&json).map_err(|e| e.to_string())?;
    write_safely(&folder(&app)?.join("calendars.json"), json.as_bytes())
}

/// Keeps a calendar's link in Credential Manager.
#[tauri::command]
pub fn calendar_set_link(id: String, url: String) -> Result<(), String> {
    let url = normal_link(&url)?;
    entry(&id)?.set_password(&url).map_err(|e| format!("Windows couldn't keep the link: {e}"))
}

/// Whether a link is kept for this calendar (the link itself never goes back to the screen).
#[tauri::command]
pub fn calendar_has_link(id: String) -> Result<bool, String> {
    Ok(entry(&id)?.get_password().is_ok())
}

/// Forgets the link and the copy (Remove in Settings). Nothing of the journal is touched.
#[tauri::command]
pub fn calendar_forget(app: AppHandle, id: String) -> Result<(), String> {
    let id = checked(&id)?.to_string();
    let _ = entry(&id)?.delete_credential();
    let dir = folder(&app)?;
    for ext in ["ics", "at"] {
        let _ = fs::remove_file(dir.join(format!("{id}.{ext}")));
    }
    Ok(())
}

/// The last good copy, without going online (start-up, offline).
#[tauri::command]
pub fn calendar_cached(app: AppHandle, id: String) -> Result<Copy, String> {
    cached(&app, checked(&id)?)
}

/// Fetches the calendar now. On success the copy is replaced; on failure the last
/// good copy comes back with the reason, so the Calendar keeps showing it.
#[tauri::command]
pub async fn calendar_fetch(app: AppHandle, id: String) -> Result<Copy, String> {
    let id = checked(&id)?.to_string();
    let link = match entry(&id)?.get_password() {
        Ok(link) => link,
        Err(_) => return Ok(Copy { error: Some("No link kept for this calendar: add it again in Settings".into()), ..cached(&app, &id)? }),
    };
    let fail = |why: String| -> Result<Copy, String> { Ok(Copy { error: Some(why), ..cached(&app, &id)? }) };
    // No Referer on redirects: the link must never reach another host (review 9 Dec).
    let client = match reqwest::Client::builder().timeout(Duration::from_secs(25)).user_agent("ChiesaDashboard/calendar-reader").referer(false).build() {
        Ok(client) => client,
        Err(e) => return fail(e.to_string()),
    };
    let response = match client.get(&link).send().await {
        Ok(response) => response,
        Err(e) if e.is_timeout() => return fail("It took too long to answer".into()),
        Err(e) if e.is_connect() => return fail("Couldn't reach it (offline?)".into()),
        Err(_) => return fail("Couldn't reach it".into()),
    };
    let status = response.status();
    if status.as_u16() == 401 || status.as_u16() == 403 || status.as_u16() == 404 {
        return fail(format!("The link doesn't work any more ({}): it may have been reset or unpublished", status.as_u16()));
    }
    if !status.is_success() {
        return fail(format!("It answered with an error ({})", status.as_u16()));
    }
    // The cap holds while reading, not after (audit 13 Dec): a stated size over it stops
    // before any download, and an endless answer stops at 15 MB instead of filling memory.
    const TOO_BIG: &str = "The calendar is too big to read (over 15 MB)";
    if response.content_length().is_some_and(|n| n > MAX_BYTES as u64) {
        return fail(TOO_BIG.into());
    }
    let mut response = response;
    let mut bytes: Vec<u8> = Vec::new();
    loop {
        match response.chunk().await {
            Ok(Some(chunk)) if bytes.len() + chunk.len() > MAX_BYTES => return fail(TOO_BIG.into()),
            Ok(Some(chunk)) => bytes.extend_from_slice(&chunk),
            Ok(None) => break,
            Err(_) => return fail("The answer was cut off".into()),
        }
    }
    let text = String::from_utf8_lossy(&bytes).to_string();
    if !text.contains("BEGIN:VCALENDAR") {
        return fail("That link doesn't give a calendar (no BEGIN:VCALENDAR): copy the iCal / ICS link".into());
    }
    let text = reduced(&text);
    // Removed while it was fetching: write nothing (review 9 Dec).
    if entry(&id)?.get_password().is_err() {
        return Ok(Copy { text: None, at: None, error: None });
    }
    let dir = folder(&app)?;
    let at = now_ms();
    write_safely(&dir.join(format!("{id}.ics")), text.as_bytes())?;
    write_safely(&dir.join(format!("{id}.at")), at.to_string().as_bytes())?;
    Ok(Copy { text: Some(text), at: Some(at), error: None })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn links() {
        assert_eq!(normal_link(" webcal://p01-calendars.icloud.com/x.ics ").unwrap(), "https://p01-calendars.icloud.com/x.ics");
        assert!(normal_link("https://outlook.office365.com/owa/calendar/a/b/calendar.ics").is_ok());
        assert!(normal_link("file:///C:/x.ics").is_err());
        assert!(normal_link("http://example.com/x.ics").is_err());
        assert!(normal_link("javascript:alert(1)").is_err());
    }

    #[test]
    fn keeps_only_what_is_shown() {
        let ics = "BEGIN:VEVENT\r\nSUMMARY:Standup\r\nDESCRIPTION:Join at https://teams.example/abc\r\n  more of the description\r\nATTENDEE;CN=Rina:mailto:rina@example.com\r\nLOCATION:Room 3\r\nDTSTART:20261120T020000Z\r\nEND:VEVENT\r\n";
        let kept = reduced(ics);
        assert!(kept.contains("SUMMARY:Standup") && kept.contains("LOCATION:Room 3") && kept.contains("DTSTART"));
        assert!(!kept.contains("teams") && !kept.contains("more of the description") && !kept.contains("rina@"));
    }

    #[test]
    fn ids() {
        assert!(checked("work-k3x9").is_ok());
        assert!(checked("../secrets").is_err());
        assert!(checked("").is_err());
    }
}
