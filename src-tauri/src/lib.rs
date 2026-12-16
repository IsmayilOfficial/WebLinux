use serde::Serialize;
use std::sync::Mutex;
use tauri::{Manager, RunEvent};
use tauri_plugin_shell::process::CommandChild;
use tauri_plugin_shell::ShellExt;

#[derive(Default)]
struct SidecarState {
    child: Mutex<Option<CommandChild>>,
    managed: Mutex<bool>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopRuntimeInfo {
    is_desktop_app: bool,
    platform: String,
    sidecar_managed: bool,
    default_agent_ws_url: String,
}

#[tauri::command]
fn get_desktop_runtime_info(state: tauri::State<'_, SidecarState>) -> DesktopRuntimeInfo {
    let managed = state.managed.lock().map(|g| *g).unwrap_or(false);
    DesktopRuntimeInfo {
        is_desktop_app: true,
        platform: format!("{}/{}", std::env::consts::OS, std::env::consts::ARCH),
        sidecar_managed: managed,
        default_agent_ws_url: "ws://127.0.0.1:8080/ws/runtime".to_string(),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(SidecarState::default())
        .setup(|app| {
            let data_dir = app
                .path()
                .app_local_data_dir()
                .map(|p| p.join("agent-data"))
                .ok();

            if let Ok(mut cmd) = app.shell().sidecar("weblinux-agent") {
                cmd = cmd.env("WEBLINUX_LISTEN_ADDR", "127.0.0.1:8080");
                if let Some(dir) = data_dir {
                    let _ = std::fs::create_dir_all(&dir);
                    cmd = cmd.env("WEBLINUX_DATA_DIR", dir.to_string_lossy().to_string());
                }
                if let Ok((_rx, child)) = cmd.spawn() {
                    let state = app.state::<SidecarState>();
                    if let Ok(mut guard) = state.child.lock() {
                        *guard = Some(child);
                    }
                    if let Ok(mut m) = state.managed.lock() {
                        *m = true;
                    }
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_desktop_runtime_info])
        .build(tauri::generate_context!())
        .expect("error while building WebLinux desktop application");

    app.run(|app_handle, event| {
        if matches!(event, RunEvent::Exit) {
            let state = app_handle.state::<SidecarState>();
            if let Ok(mut guard) = state.child.lock() {
                if let Some(child) = guard.take() {
                    let _ = child.kill();
                }
            }
        }
    });
}
