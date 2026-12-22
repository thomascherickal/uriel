//! Native shell for Uriel: the web app plus reading and writing one plain text vault file.
mod users;
mod vault;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![vault::read_vault, vault::write_vault, vault::export_file, vault::delete_plain_vault, users::list_users, users::read_user_file, users::write_user_file])
        .run(tauri::generate_context!())
        .expect("Uriel could not start");
}
