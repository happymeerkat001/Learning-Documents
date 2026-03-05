# 🧩 ICS DEBUG LAYER COMPANION

_A practical guide for diagnosing API / HTTP / Auth errors in VS Code or Chrome DevTools._

---

## 🔌 CONNECT — “How do I connect?”
**Purpose:** Building and sending HTTP requests.

| Concept | Definition | Why it matters | Tools |
|----------|-------------|----------------|--------|
| **HTTP** | Language used between browser/server: `GET`, `POST`, `PUT`, `DELETE`. | Wrong method or URL = 404 / 405 errors. | Chrome DevTools → **Network** tab → check Method column. |
| **Headers** | Extra info in requests, e.g. `User-Agent`, `Accept`, `Authorization`. | Missing headers often break APIs or auth. | DevTools Network → Headers sub-tab. |
| **Cookies** | Small text tokens stored by websites in browser. | Maintain login sessions; missing cookie → logged-out API call → 401/404. | DevTools → Application tab → Cookies. |
| **Tokens (JWT / Bearer)** | Cryptographically signed strings proving identity. | Needed for protected APIs; expired token → 401 Unauthorized. | Copy from DevTools Request Headers. |
| **Session** | Temporary login state on server; tracked by cookie or token. | Lost session → must re-authenticate. | Observe new Set-Cookie after login. |
| **Authentication** | Verifies *who* is calling. Modern auth uses **identity provider** + **token** instead of raw password. | Without auth header, server rejects call. | Look for `Authorization: Bearer …` |
| **Dynamic URLs / Parameters** | URLs that include variables like `/api/user?id=123` or `offset=200`. | Wrong params = wrong resource = 404. | Compare browser’s working URL vs code’s URL. |
| **Fallback URL** | Backup endpoint used when main one fails. | Avoid total failure; try next API. | Handled in `try/catch` blocks. |

---

## 🧠 MEMORY — “How do I remember?”
**Purpose:** Store state that supports authentication and requests.

| Concept | Definition | Why it matters | Tools |
|----------|-------------|----------------|--------|
| **Cookies / Local Storage** | Browser-side memory of auth state. | Lost or stale = expired login. | DevTools Application tab. |
| **Tokens in Env Vars** | `process.env.TOKEN` in Node.js. | Safer than hard-coding secrets. | `.env` file, VS Code env view. |
| **Session Lifespan** | Duration a token or cookie remains valid. | Expired = 401 / re-login. | Token `exp` claim, or “issued at” time. |
| **Claims** | Data inside tokens: `sub`, `aud`, `exp`. | Audience must match target API. | JWT.io decoder or Postman. |

---

## 👂 LISTEN — “How do I listen?”
**Purpose:** Observe what the code actually receives or fails to receive.

| Concept | Definition | Why it matters | Tools |
|----------|-------------|----------------|--------|
| **Wait** | `await axios.get(url)` pauses until server responds. | Forgetting `await` = `Promise { }` blank output. | VS Code breakpoint, console.log before/after. |
| **React** | `.then()` or event handlers respond to success/failure. | Missing `catch` hides 404/401 errors. | Add `.catch(console.error)` everywhere. |
| **Reflect** | Logging or viewing results. | Required to *see* what failed. | `console.log(res.status)` + DevTools → Console. |

---

## 🏃 RUN — “How do I run?”
**Purpose:** Execute, retry, and handle logic once connections are built.  

### 🧩 PLAN → Check · Choose
| Concept | Definition | Why it matters | Example |
|----------|-------------|----------------|----------|
| **Check** | Validate before continuing (`if (!data) return;`). | Prevents crashes and loops of 404s. | `try {…} catch(err) {…}` |
| **Choose** | Fallback logic to other endpoints. | Handles multi-layer API strategies. | `if (!rows.length) await getBackup()` |

### ⚙️ EXECUTE → Work · Flow
| Concept | Definition | Why it matters | Example |
|----------|-------------|----------------|----------|
| **Work** | Perform main computation. | Needed once valid response obtained. | `.map()`, `.filter()`, `parse()` |
| **Flow** | Manage timing, loops, async control. | Prevent rate-limit errors, infinite loops. | `while (true) { await delay(500) }` |

---

## 🖼️ RENDER — “How do I show results?”
**Purpose:** Output and verify what was actually produced.

| Concept | Definition | Why it matters | Example |
|----------|-------------|----------------|----------|
| **Present** | Display progress or status. | Confirms data flow success. | `console.table(results)` |
| **Save** | Persist to disk or variable. | Verify written files not empty. | `fs.writeFileSync("output.csv", csv)` |

---

## 🔍 DEBUG ROUTINE (HTTP/AUTH FOCUS)

1. **Reproduce** in Terminal  
   ```bash
   curl -v "https://example.com/api/data"