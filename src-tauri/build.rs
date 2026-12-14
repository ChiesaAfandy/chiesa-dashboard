// Every app command is named here, so Tauri makes an `allow-<command>` permission for each
// and no window can call one unless its capability grants it (audit 13 Dec, H3).
// The grants are in capabilities/<window>.json; tests/capabilities.test.ts checks this list
// against lib.rs and each window's grants against what its page calls.
const COMMANDS: &[&str] = &[
    "set_hit_rects",
    "set_overlay",
    "set_typing",
    "set_always_on_top",
    "toggle_hidden",
    "show_dashboard",
    "toggle_monitor",
    "monitor_count",
    "shortcut_status",
    "notify",
    "backup_vault",
    "last_backup",
    "delete_all_data",
    "list_backups",
    "compare_backup",
    "restore_backup",
    "undo_restore",
    "update_check",
    "update_install",
    "log_error",
    "get_autostart",
    "set_autostart",
    "read_text",
    "write_text",
    "append_text",
    "modified",
    "list_dir",
    "capture_open",
    "report_here",
    "report_place",
    "report_undo",
    "report_open",
    "report_save",
    "report_recent_recording",
    "report_files",
    "report_write",
    "report_discard",
    "calendars_list",
    "calendars_save",
    "calendar_set_link",
    "calendar_has_link",
    "calendar_forget",
    "calendar_cached",
    "calendar_fetch",
    "places_get",
    "places_adopt",
    "place_pick",
    "open_place",
];

fn main() {
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(tauri_build::AppManifest::new().commands(COMMANDS)))
        .expect("the Tauri build step failed");
}
