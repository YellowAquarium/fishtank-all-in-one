// Line Tracer 1.6.0 app shell.
//
// Up to 1.5.0 the tracing engine ran as a web worker inside the window. A WebView2 page and
// its workers share one JavaScript memory area capped at about 4 GB, whatever RAM the PC has,
// so big areas crashed with "Out of Memory". The engine now runs in a separate Node.js process
// (engine/node.exe + engine/engine.mjs next to this exe). Official Node builds have no such cap;
// its memory limit is set from the PC's RAM. The window talks to it through the commands below,
// one JSON message per line.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::io::{BufRead, BufReader, Read, Write};
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::sync::mpsc::{channel, Sender};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, Manager, RunEvent, State};

#[derive(Default)]
struct Engine {
    child: Option<Child>,
    input: Option<Sender<String>>,
    gen: u64,
}
type EngineState = Mutex<Engine>;

#[derive(Clone, serde::Serialize)]
struct EngineEvent {
    gen: u64,
    line: Option<String>,
    exited: bool,
    message: Option<String>,
}

fn engine_dir() -> Result<PathBuf, String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    Ok(exe.parent().ok_or("Can't find the app's folder.")?.join("engine"))
}

#[cfg(windows)]
fn total_ram_mb() -> Option<u64> {
    use windows_sys::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
    let mut m: MEMORYSTATUSEX = unsafe { std::mem::zeroed() };
    m.dwLength = std::mem::size_of::<MEMORYSTATUSEX>() as u32;
    if unsafe { GlobalMemoryStatusEx(&mut m) } != 0 {
        Some(m.ullTotalPhys / (1024 * 1024))
    } else {
        None
    }
}
#[cfg(not(windows))]
fn total_ram_mb() -> Option<u64> {
    None
}

/// Lets the engine use up to 80% of the PC's RAM (at least 4 GB).
fn heap_limit_mb() -> u64 {
    total_ram_mb().map(|r| r * 8 / 10).unwrap_or(16384).max(4096)
}

fn kill(e: &mut Engine) {
    e.input = None; // closing stdin lets the engine end by itself
    if let Some(mut c) = e.child.take() {
        let _ = c.kill();
        let _ = c.wait();
    }
}

fn spawn(app: &AppHandle, e: &mut Engine) -> Result<u64, String> {
    kill(e);
    e.gen += 1;
    let gen = e.gen;
    let dir = engine_dir()?;
    let node = if cfg!(windows) { dir.join("node.exe") } else { PathBuf::from("node") };
    let script = dir.join("engine.mjs");
    if cfg!(windows) && !node.exists() || !script.exists() {
        return Err(format!(
            "The tracing engine is missing. Keep the \"engine\" folder next to Line Tracer.exe (looked in {}).",
            dir.display()
        ));
    }
    let limit = heap_limit_mb();
    let mut cmd = Command::new(&node);
    cmd.arg(format!("--max-old-space-size={limit}"))
        .arg(&script)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    let mut child = cmd.spawn().map_err(|err| format!("Couldn't start the tracing engine: {err}"))?;

    // writer thread: big messages never block the window
    let mut stdin = child.stdin.take().unwrap();
    let (tx, rx) = channel::<String>();
    std::thread::spawn(move || {
        for line in rx {
            if stdin.write_all(line.as_bytes()).is_err() || stdin.write_all(b"\n").is_err() || stdin.flush().is_err() {
                break;
            }
        }
    });

    // keep the end of stderr to explain a crash
    let tail = Arc::new(Mutex::new(String::new()));
    let mut stderr = child.stderr.take().unwrap();
    let tail2 = tail.clone();
    std::thread::spawn(move || {
        let mut buf = [0u8; 8192];
        while let Ok(n) = stderr.read(&mut buf) {
            if n == 0 {
                break;
            }
            let mut t = tail2.lock().unwrap();
            t.push_str(&String::from_utf8_lossy(&buf[..n]));
            if t.len() > 16384 {
                let cut = t.len() - 8192;
                let cut = (cut..t.len()).find(|i| t.is_char_boundary(*i)).unwrap_or(t.len());
                t.drain(..cut);
            }
        }
    });

    let stdout = child.stdout.take().unwrap();
    let app2 = app.clone();
    std::thread::spawn(move || {
        let reader = BufReader::with_capacity(1 << 20, stdout);
        for line in reader.lines() {
            match line {
                Ok(l) => {
                    let _ = app2.emit("engine", EngineEvent { gen, line: Some(l), exited: false, message: None });
                }
                Err(_) => break,
            }
        }
        std::thread::sleep(std::time::Duration::from_millis(300));
        let t = tail.lock().unwrap().clone();
        let message = if t.contains("heap out of memory") || t.contains("Allocation failed") {
            format!(
                "The tracing engine ran out of memory. On this PC it can use up to {:.1} GB; try a smaller area or fewer routes, or close other programs.",
                limit as f64 / 1024.0
            )
        } else if t.trim().is_empty() {
            "The tracing engine stopped unexpectedly.".to_string()
        } else {
            let last: Vec<&str> = t.trim().lines().rev().take(6).collect();
            format!(
                "The tracing engine stopped unexpectedly: {}",
                last.into_iter().rev().collect::<Vec<_>>().join(" ")
            )
        };
        let _ = app2.emit("engine", EngineEvent { gen, line: None, exited: true, message: Some(message) });
    });

    e.child = Some(child);
    e.input = Some(tx);
    Ok(gen)
}

/// Starts a fresh engine (stopping any old one) and returns its generation number.
#[tauri::command]
async fn engine_start(app: AppHandle, st: State<'_, EngineState>) -> Result<u64, String> {
    let mut e = st.lock().unwrap();
    spawn(&app, &mut e)
}

#[tauri::command]
async fn engine_send(line: String, st: State<'_, EngineState>) -> Result<(), String> {
    let e = st.lock().unwrap();
    match &e.input {
        Some(tx) => tx.send(line).map_err(|_| "The tracing engine is not running.".to_string()),
        None => Err("The tracing engine is not running.".to_string()),
    }
}

#[tauri::command]
async fn engine_stop(gen: Option<u64>, st: State<'_, EngineState>) -> Result<(), String> {
    let mut e = st.lock().unwrap();
    if gen.map_or(true, |g| g == e.gen) {
        kill(&mut e);
    }
    Ok(())
}

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(EngineState::default())
        .invoke_handler(tauri::generate_handler![engine_start, engine_send, engine_stop])
        .build(tauri::generate_context!())
        .expect("error while building Line Tracer");
    app.run(|handle, ev| {
        if let RunEvent::Exit = ev {
            let st = handle.state::<EngineState>();
            let mut e = st.lock().unwrap();
            kill(&mut e);
        }
    });
}
