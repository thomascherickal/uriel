use std::fs;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

const VAULT_FILE: &str = "vault.dsv";

pub(crate) fn text<E: std::fmt::Display>(err: E) -> String {
    err.to_string()
}

/// Writes through a temporary file, so a crash cannot leave half a vault behind.
pub(crate) fn write_safely(path: &Path, contents: &str) -> Result<(), String> {
    let temp = path.with_extension("tmp");
    fs::write(&temp, contents).map_err(text)?;
    fs::rename(&temp, path).map_err(text)
}

fn vault_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(text)?;
    fs::create_dir_all(&dir).map_err(text)?;
    Ok(dir.join(VAULT_FILE))
}

#[tauri::command]
pub fn read_vault(app: AppHandle) -> Result<(String, String), String> {
    let path = vault_path(&app)?;
    let contents = match fs::read_to_string(&path) {
        Ok(found) => found,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => String::new(),
        Err(err) => return Err(text(err)),
    };
    Ok((path.display().to_string(), contents))
}

#[tauri::command]
pub fn write_vault(app: AppHandle, contents: String) -> Result<(), String> {
    let path = vault_path(&app)?;
    if path.exists() {
        // Keep the previous version, in case the last change was a mistake.
        fs::copy(&path, path.with_extension("dsv.bak")).map_err(text)?;
    }
    write_safely(&path, &contents)
}

/// Saves a copy the user can move to another device, in Downloads where there is one.
#[tauri::command]
pub fn export_file(app: AppHandle, name: String, contents: String) -> Result<String, String> {
    let file = Path::new(&name).file_name().ok_or("That file name is not valid")?;
    let dir = app.path().download_dir().or_else(|_| app.path().app_data_dir()).map_err(text)?;
    fs::create_dir_all(&dir).map_err(text)?;
    let path = dir.join(file);
    write_safely(&path, &contents)?;
    Ok(path.display().to_string())
}

/// Removes the unencrypted vault and its backup once they have been moved to a user's folder.
#[tauri::command]
pub fn delete_plain_vault(app: AppHandle) -> Result<(), String> {
    let path = vault_path(&app)?;
    for file in [path.with_extension("dsv.bak"), path.with_extension("tmp"), path] {
        match fs::remove_file(file) {
            Err(err) if err.kind() != std::io::ErrorKind::NotFound => return Err(text(err)),
            _ => {}
        }
    }
    Ok(())
}
