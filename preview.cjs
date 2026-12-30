const fs = require("fs"),
  http = require("http");
http
  .createServer((req, res) => {
    let f = req.url.split("?")[0].slice(1) || "index.html";
    if (f === "local-look.css" && !fs.existsSync(f)) {
      res.writeHead(200, { "Content-Type": "text/css" });
      return res.end();
    }
    if (
      !/^[\w-]+\.(css|html|js|webmanifest|png|svg|woff2)$/.test(f) ||
      !fs.existsSync("./" + f)
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader(
      "Content-Type",
      {
        woff2: "font/woff2",
        css: "text/css",
        html: "text/html",
        js: "application/javascript",
        webmanifest: "application/manifest+json",
        png: "image/png",
        svg: "image/svg+xml",
      }[f.split(".").pop()],
    );
    res.end(fs.readFileSync("./" + f));
  })
  .listen(48345, "127.0.0.1");
