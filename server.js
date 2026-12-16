/**
 * Zero-Dependency Node.js Server for the Developer Portfolio
 * - Serves static files from ./public
 * - Handles full GitHub OAuth 2.0 Login (/auth/github, /auth/github/callback, /api/auth/me, /auth/logout)
 *
 * Run with: npm start  (or: node server.js)
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// ---------- Minimal .env file loader (no external packages needed) ----------
function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, "");
const GITHUB_CLIENT_ID = (process.env.GITHUB_CLIENT_ID || "").trim();
const GITHUB_CLIENT_SECRET = (process.env.GITHUB_CLIENT_SECRET || "").trim();
const OAUTH_CONFIGURED = Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET);
const PUBLIC_DIR = path.resolve(__dirname, "public");

// In-memory session & OAuth CSRF state stores
const sessions = new Map();
const oauthStates = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = decodeURIComponent(part.slice(idx + 1).trim());
    out[k] = v;
  }
  return out;
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function redirect(res, location, extraHeaders = {}) {
  res.writeHead(302, { Location: location, ...extraHeaders });
  res.end();
}

function serveStatic(req, res, pathname) {
  let targetPath = pathname === "/" ? "/index.html" : pathname;
  try {
    targetPath = decodeURIComponent(targetPath);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Bad request");
    return;
  }

  const resolved = path.resolve(PUBLIC_DIR, "." + targetPath);
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

async function handleGitHubCallback(req, res, url) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!OAUTH_CONFIGURED || !code || !state || !oauthStates.has(state)) {
    return redirect(res, "/?auth=error");
  }
  oauthStates.delete(state);

  try {
    // 1. Exchange authorization code for access token
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${BASE_URL}/auth/github/callback`,
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return redirect(res, "/?auth=error");
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "developer-portfolio-app",
    };

    // 2. Fetch authenticated GitHub profile & recent repos
    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/user", { headers: ghHeaders }),
      fetch("https://api.github.com/user/repos?sort=updated&per_page=6&type=owner", {
        headers: ghHeaders,
      }),
    ]);

    if (!userRes.ok) {
      return redirect(res, "/?auth=error");
    }

    const user = await userRes.json();
    const repos = reposRes.ok ? await reposRes.json() : [];

    const sessionId = crypto.randomBytes(24).toString("hex");
    sessions.set(sessionId, {
      user: {
        login: user.login,
        name: user.name || user.login,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
        bio: user.bio,
        public_repos: user.public_repos,
      },
      repos: Array.isArray(repos)
        ? repos.map((r) => ({
            name: r.name,
            description: r.description,
            language: r.language,
            stargazers_count: r.stargazers_count,
            topics: r.topics || [],
            html_url: r.html_url,
            homepage: r.homepage,
          }))
        : [],
      createdAt: Date.now(),
    });

    return redirect(res, "/?auth=success", {
      "Set-Cookie": `gh_session=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`,
    });
  } catch (err) {
    console.error("GitHub OAuth error:", err);
    return redirect(res, "/?auth=error");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);

  // Start GitHub OAuth flow
  if (req.method === "GET" && url.pathname === "/auth/github") {
    if (!OAUTH_CONFIGURED) {
      return redirect(res, "/?auth=error");
    }
    const state = crypto.randomBytes(20).toString("hex");
    oauthStates.set(state, Date.now());
    const authUrl = new URL("https://github.com/login/oauth/authorize");
    authUrl.searchParams.set("client_id", GITHUB_CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", `${BASE_URL}/auth/github/callback`);
    authUrl.searchParams.set("scope", "read:user");
    authUrl.searchParams.set("state", state);
    return redirect(res, authUrl.toString());
  }

  // GitHub OAuth callback
  if (req.method === "GET" && url.pathname === "/auth/github/callback") {
    return handleGitHubCallback(req, res, url);
  }

  // Current auth session status
  if (req.method === "GET" && url.pathname === "/api/auth/me") {
    const cookies = parseCookies(req);
    const session = cookies.gh_session ? sessions.get(cookies.gh_session) : null;
    return sendJson(res, 200, {
      oauthConfigured: OAUTH_CONFIGURED,
      authenticated: Boolean(session),
      user: session ? session.user : null,
      repos: session ? session.repos : [],
    });
  }

  // Sign out
  if (req.method === "POST" && url.pathname === "/auth/logout") {
    const cookies = parseCookies(req);
    if (cookies.gh_session) {
      sessions.delete(cookies.gh_session);
    }
    return sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": "gh_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" }
    );
  }

  // Serve portfolio static files
  if (req.method === "GET") {
    return serveStatic(req, res, url.pathname);
  }

  res.writeHead(405, { "Content-Type": "text/plain" });
  res.end("Method Not Allowed");
});

server.listen(PORT, () => {
  console.log(`Portfolio server running at ${BASE_URL}`);
  console.log(
    OAUTH_CONFIGURED
      ? "GitHub OAuth: ENABLED (real OAuth redirect active)"
      : "GitHub OAuth: Preview mode (add GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET in .env for real OAuth)"
  );
});
