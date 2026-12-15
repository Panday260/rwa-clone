import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { Readable } from "stream";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const UPSTREAM = "https://rwa.spidyuniverse.in";

app.use("/api", async (req, res) => {
  try {
    const targetUrl = `${UPSTREAM}${req.originalUrl}`;
    const headers = new Headers();
    for (const key of [
      "accept",
      "accept-language",
      "content-type",
      "cookie",
      "range",
      "x-requested-with",
      "authorization",
    ]) {
      const val = req.headers[key];
      if (typeof val === "string") headers.set(key, val);
    }
    headers.set(
      "user-agent",
      "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
    );
    headers.set("origin", UPSTREAM);
    headers.set("referer", `${UPSTREAM}/`);

    const chunks = [];
    if (req.method !== "GET" && req.method !== "HEAD") {
      for await (const chunk of req) chunks.push(chunk);
    }
    const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

    const upstreamRes = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      redirect: "manual",
    });

    res.status(upstreamRes.status);
    for (const key of [
      "content-type",
      "content-disposition",
      "accept-ranges",
      "content-range",
      "cache-control",
      "location",
    ]) {
      const val = upstreamRes.headers.get(key);
      if (val) res.setHeader(key, val);
    }

    const setCookies =
      typeof upstreamRes.headers.getSetCookie === "function"
        ? upstreamRes.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      res.setHeader(
        "set-cookie",
        setCookies.map((sc) =>
          sc.replace(/;\s*Domain=[^;]+/gi, "").replace(/;\s*Secure/gi, "")
        )
      );
    }

    if (upstreamRes.body) {
      Readable.fromWeb(upstreamRes.body).pipe(res);
    } else {
      res.end();
    }
  } catch (err) {
    console.error("Proxy error:", err);
    res.status(502).json({ error: "Upstream RWA server unreachable" });
  }
});

app.use(express.static(path.join(__dirname, "dist")));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RWA Clone running at http://localhost:${PORT}`);
});
