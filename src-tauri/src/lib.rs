//! Native shell for Uriel: the web app plus reading and writing one plain text vault file.
mod vault;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![vault::read_vault, vault::write_vault, vault::export_file])
        .run(tauri::generate_context!())
        .expect("Uriel could not start");
}
