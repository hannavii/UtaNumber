// Local-only transport for the portable build. Share validation and providers with Next.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { POST } from "../app/api/search/route";
const port = Number(process.env.UTA_PORT || 3000);
const host = "127.0.0.1:" + port;
const origin = "http://" + host;
createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (
    req.headers.host !== host ||
    (req.headers.origin && req.headers.origin !== origin)
  ) {
    res.writeHead(403).end();
    return;
  }
  try {
    if (
      req.method === "GET" &&
      (req.url === "/" || req.url === "/nanoha-MIT.txt")
    ) {
      const html = req.url === "/";
      res.setHeader(
        "Content-Type",
        (html ? "text/html" : "text/plain") + ";charset=utf-8",
      );
      res.end(
        readFileSync(join(__dirname, html ? "index.html" : "nanoha-MIT.txt")),
      );
      return;
    }
    if (
      req.method === "POST" &&
      req.url === "/api/search" &&
      req.headers["x-uta-search"] === "1"
    ) {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 2048) {
          res.writeHead(413).end();
          return;
        }
      }
      const response = await POST(
        new Request(origin + req.url, {
          method: "POST",
          body,
          headers: { "x-uta-search": "1" },
        }),
      );
      res.writeHead(response.status, { "Content-Type": "application/json" });
      res.end(await response.text());
      return;
    }
    res.writeHead(404).end();
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("UtaNumber · " + origin + " · Ctrl+C to stop"),
);
