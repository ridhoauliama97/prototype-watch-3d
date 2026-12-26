import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "public");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";

const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".webp", "image/webp"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".ico", "image/x-icon"],
  [".woff2", "font/woff2"],
  [".mp4", "video/mp4"],
  [".txt", "text/plain; charset=utf-8"],
  [".pdf", "application/pdf"],
]);

const cacheControl = ext =>
  [".woff2", ".webp", ".jpg", ".jpeg", ".png", ".svg"].includes(ext)
    ? "public, max-age=86400"
    : "no-cache";

function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const normalized = path.posix.normalize(decoded);
  if (!normalized.startsWith("/") || normalized.includes("\0")) return null;
  const target = path.resolve(root, `.${normalized}`);
  if (target !== root && !target.startsWith(root + path.sep)) return null;
  return target;
}

function statFile(filePath) {
  try {
    return fs.statSync(filePath);
  } catch {
    return null;
  }
}

function redirect(res, location, status = 302) {
  res.writeHead(status, { Location: location, "Cache-Control": "no-store" });
  res.end();
}

function sendNotFound(req, res) {
  const isIndonesian = !!req.url?.startsWith("/id/");
  const title = isIndonesian ? "Halaman tidak ditemukan" : "Page not found";
  const message = isIndonesian
    ? "Halaman yang Anda cari tidak tersedia."
    : "The page you are looking for is not available.";
  const home = isIndonesian ? "/id/watch/" : "/en/watch/";
  const homeLabel = isIndonesian ? "Kembali ke jam tangan" : "Back to the watch";
  const body = `<!doctype html><html lang="${isIndonesian ? "id" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Prototype 01</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#e7e3dc;color:#202832;font:500 15px/1.7 Manrope,system-ui,sans-serif;text-align:center;padding:24px}h1{font:500 34px/1.1 Georgia,serif;margin:0 0 10px}p{margin:0 0 22px;color:#535c67}a{color:inherit;text-underline-offset:5px}</style></head><body><main><h1>${title}</h1><p>${message}</p><a href="${home}">${homeLabel}</a></main></body></html>`;
  res.writeHead(404, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  let url;
  try {
    url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  let pathname = url.pathname;
  const query = url.search;

  // Default language: English at the site root.
  if (pathname === "/") {
    redirect(res, `/en/watch/${query}`);
    return;
  }
  if (pathname === "/watch" || pathname === "/watch/") {
    redirect(res, `/en/watch/${query}`);
    return;
  }
  if (pathname === "/id" || pathname === "/en") {
    redirect(res, `${pathname}/${query}`, 301);
    return;
  }
  // Legacy language routes are collapsed to the English default.
  if (/^\/(zh|ja)(\/|$)/.test(pathname)) {
    redirect(res, `/en/watch/${query}`);
    return;
  }

  const target = resolveFile(pathname);
  if (!target) {
    sendNotFound(req, res);
    return;
  }

  let stat = statFile(target);
  if (stat?.isDirectory()) {
    if (!pathname.endsWith("/")) {
      redirect(res, `${pathname}/${query}`, 308);
      return;
    }
    const indexPath = path.join(target, "index.html");
    const indexStat = statFile(indexPath);
    if (indexStat?.isFile()) {
      stat = indexStat;
      return serveFile(req, res, indexPath, indexStat);
    }
    // Fallback to the matching language's watch page if its landing page is absent.
    if (/^\/(id|en)\/$/.test(pathname)) {
      redirect(res, `${pathname}watch/${query}`);
      return;
    }
    sendNotFound(req, res);
    return;
  }

  if (stat?.isFile()) {
    serveFile(req, res, target, stat);
    return;
  }

  // Allow extensionless HTML routes such as /id/watch -> /id/watch/.
  if (!path.extname(pathname)) {
    const htmlCandidate = `${target}.html`;
    const htmlStat = statFile(htmlCandidate);
    if (htmlStat?.isFile()) {
      serveFile(req, res, htmlCandidate, htmlStat);
      return;
    }
  }

  sendNotFound(req, res);
});

function serveFile(req, res, filePath, stat) {
  const ext = path.extname(filePath).toLowerCase();
  const type = contentTypes.get(ext) || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": type,
    "Content-Length": stat.size,
    "Cache-Control": cacheControl(ext),
    "X-Content-Type-Options": "nosniff",
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end();
  });
  stream.pipe(res);
}

server.listen(port, host, () => {
  console.log(`Prototype 01 clone running at http://localhost:${port}/ (default: English)`);
  console.log(`Bahasa Indonesia: http://localhost:${port}/id/watch/`);
});

server.on("error", error => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the other server or start this one on another port, for example: PORT=${port + 1} npm start`);
  } else if (error.code === "EACCES") {
    console.error(`Port ${port} requires elevated permissions. Try another port, for example: PORT=${port + 1} npm start`);
  } else {
    console.error("Server error:", error.message);
  }
  process.exitCode = 1;
});
