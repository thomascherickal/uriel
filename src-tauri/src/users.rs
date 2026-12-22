//! One folder per user: users/<id>/account.json and users/<id>/vault.dsv, both encrypted.
use crate::vault::{text, write_safely};
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

fn users_dir(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app.path().app_data_dir().map_err(text)?.join("users"))
}

fn user_file(app: &AppHandle, id: &str, file: &str) -> Result<PathBuf, String> {
    let id_ok = id.len() == 32 && id.chars().all(|c| c.is_ascii_hexdigit());
    if !id_ok || !["account.json", "vault.dsv"].contains(&file) {
        return Err("That is not a user file".into());
    }
    Ok(users_dir(app)?.join(id).join(file))
}

#[tauri::command]
pub fn list_users(app: AppHandle) -> Result<Vec<String>, String> {
    let dir = users_dir(&app)?;
    if !dir.exists() {
        return Ok(Vec::new());
    }
    let entries = fs::read_dir(dir).map_err(text)?;
    Ok(entries.filter_map(|e| e.ok()?.file_name().into_string().ok()).collect())
}

#[tauri::command]
pub fn read_user_file(app: AppHandle, id: String, file: String) -> Result<String, String> {
    match fs::read_to_string(user_file(&app, &id, &file)?) {
        Ok(found) => Ok(found),
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(String::new()),
        Err(err) => Err(text(err)),
    }
}

#[tauri::command]
pub fn write_user_file(app: AppHandle, id: String, file: String, contents: String) -> Result<(), String> {
    let path = user_file(&app, &id, &file)?;
    if let Some(folder) = path.parent() {
        fs::create_dir_all(folder).map_err(text)?;
    }
    write_safely(&path, &contents)
}
