const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = `http://localhost:${PORT}`;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/svg+xml; charset=utf-8"
};

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

const server = http.createServer((req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const parsedUrl = new URL(req.url, BASE_URL);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  if (pathname.startsWith("/.well-known/")) {
    res.writeHead(204);
    res.end();
    return;
  }

  if (pathname === "/favicon.ico") {
    pathname = "/favicon.svg";
  }

  if (pathname.endsWith("/")) {
    pathname += "index.html";
  }

  const normalized = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, "");
  const filePath = path.join(ROOT_DIR, normalized);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  let targetPath = filePath;
  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(targetPath, "index.html");
  }

  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<h1>404 找不到頁面</h1><p><a href='/'>返回多校總覽</a></p>");
    return;
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": contentType });

  if (req.method === "HEAD") {
    res.end();
    return;
  }
  fs.createReadStream(targetPath).pipe(res);
});

const onListening = () => {
  console.log("==================================================");
  console.log(`🎓 靜態模擬多校網站本機預覽已啟動：${BASE_URL}`);
  console.log("此目錄之所有 HTML / CSS / JS / JSON 可直接部署至 GitHub Pages");
  console.log("按 Ctrl+C 可停止伺服器");
  console.log("==================================================");
};

if (process.env.HOST) {
  server.listen(PORT, process.env.HOST, onListening);
} else {
  server.listen(PORT, onListening);
}
