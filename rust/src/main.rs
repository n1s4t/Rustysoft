use std::{env, fs, io::{Read, Write}, net::{TcpListener, TcpStream}, path::{Path, PathBuf}};

const SECURITY_HEADERS: &str = "Content-Security-Policy: default-src 'self'; connect-src 'self' https://api.github.com; img-src 'self' https://avatars.githubusercontent.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: strict-origin-when-cross-origin\r\nPermissions-Policy: camera=(), microphone=(), geolocation=()\r\n";

fn content_type(path: &Path) -> &'static str {
    match path.extension().and_then(|x| x.to_str()).unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" => "text/javascript; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "txt" | "ps1" | "sha256" => "text/plain; charset=utf-8",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "woff" | "woff2" => "font/woff2",
        _ => "application/octet-stream",
    }
}

fn safe_file(dist: &Path, request_path: &str) -> Option<PathBuf> {
    let clean = request_path.split('?').next()?.trim_matches('/');
    if !clean.is_empty() && clean.split('/').any(|part| part.is_empty() || part == "." || part == "..") {
        return None;
    }
    let relative = if clean.is_empty() { "index.html".to_string() } else { clean.to_string() };
    let candidate = dist.join(&relative);
    if candidate.extension().is_none() { Some(candidate.with_extension("html")) } else { Some(candidate) }
}

fn respond(mut stream: TcpStream, dist: &Path) {
    let mut request = [0_u8; 8192];
    let size = match stream.read(&mut request) { Ok(size) => size, Err(_) => return };
    let request = String::from_utf8_lossy(&request[..size]);
    let mut parts = request.lines().next().unwrap_or("").split_whitespace();
    let method = parts.next().unwrap_or("");
    let path = parts.next().unwrap_or("/");
    if method != "GET" && method != "HEAD" {
        let _ = write!(stream, "HTTP/1.1 405 Method Not Allowed\r\nAllow: GET, HEAD\r\n{SECURITY_HEADERS}\r\n");
        return;
    }
    let file = safe_file(dist, path).filter(|candidate| candidate.is_file());
    let (status, body, mime) = match file {
        Some(file) => match fs::read(&file) {
            Ok(body) => ("200 OK", body, content_type(&file)),
            Err(_) => ("404 Not Found", b"Not found".to_vec(), "text/plain; charset=utf-8"),
        },
        None => ("404 Not Found", fs::read(dist.join("404.html")).unwrap_or_else(|_| b"Not found".to_vec()), "text/html; charset=utf-8"),
    };
    let _ = write!(stream, "HTTP/1.1 {status}\r\n{SECURITY_HEADERS}Content-Type: {mime}\r\nContent-Length: {}\r\nCache-Control: public, max-age=0, must-revalidate\r\nConnection: close\r\n\r\n", body.len());
    if method == "GET" { let _ = stream.write_all(&body); }
}

fn main() -> std::io::Result<()> {
    let port = env::var("PORT").unwrap_or_else(|_| "3000".into());
    let host = env::var("RUSTYSOFT_HOST").unwrap_or_else(|_| "127.0.0.1".into());
    let dist = env::var("RUSTYSOFT_DIST").unwrap_or_else(|_| "dist".into());
    let listener = TcpListener::bind(format!("{host}:{port}"))?;
    println!("RustySoft Rust server listening at http://{host}:{port}");
    for stream in listener.incoming().flatten() { respond(stream, Path::new(&dist)); }
    Ok(())
}

