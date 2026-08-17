"use strict";
const http = require("http");
const https = require("https");

const PORT = process.env.PORT || 8080;
const SECRET = process.env.PROXY_SECRET || "";
const TARGET = "https://api.coinremitter.com/v1";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, relay: "coinremitter" }));
  }
  if (SECRET && req.headers["x-proxy-secret"] !== SECRET) {
    res.writeHead(401, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ success: false, msg: "unauthorized" }));
  }
  const path = req.url.replace(/^\/cr/, "");
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    const headers = {
      "x-api-key": req.headers["x-api-key"] || "",
      "x-api-password": req.headers["x-api-password"] || "",
      Accept: "application/json",
      "User-Agent": UA,
    };
    if (req.headers["content-type"]) headers["Content-Type"] = req.headers["content-type"];
    if (body.length) headers["Content-Length"] = body.length;
    const fwd = https.request(TARGET + path, { method: req.method || "POST", headers }, (up) => {
      res.writeHead(up.statusCode || 502, { "Content-Type": up.headers["content-type"] || "application/json" });
      up.pipe(res);
    });
    fwd.on("error", (e) => {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: false, msg: "relay error: " + e.message }));
    });
    if (body.length) fwd.write(body);
    fwd.end();
  });
}).listen(PORT, () => console.log("CoinRemitter relay on :" + PORT));
