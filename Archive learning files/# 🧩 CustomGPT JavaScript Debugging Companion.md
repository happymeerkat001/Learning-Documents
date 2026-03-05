# 🧩 JavaScript Debugging Companion

> **Purpose:**  
> This guide serves as a *local knowledge base* for VS Code AI (GPT-5 or Claude) to reference when assisting with debugging.  
> It combines practical tutorials, example workflows, screenshots placeholders, and expert reasoning.

---

## 🧠 Debugging Philosophy

Debugging = Observation → Hypothesis → Verification.  
Your goal isn’t “to fix,” but **to understand what the code is really doing**.

> “Console.log tells you what happened.  
> Breakpoints show you *when and why* it happens.”

---

## 1️⃣ Core Debugging Environments

| Environment | When to Use | Key Tools | Advantages |
|--------------|-------------|------------|-------------|
| **Console.log** | Quick checks or learning flow | `console.log`, `console.table`, `console.error`, `console.time()` | Instant feedback, minimal setup |
| **VS Code Debugger** | Complex scripts, async timing, or Node automation | Breakpoints, Watch, Call Stack | Step-through view, live state, conditionals |
| **Browser DevTools** | Client-side, DOM, timing issues | Sources tab, Network tab, Performance tab | Real-time context, async tracing, visual state |

---

## 2️⃣ Console.Log Patterns

```js
console.log('➡️ Step 1 - entering function:', fetchData);
console.table(users);         // visualize data
console.error('Error:', err); // red output
console.time('process');
// … your logic …
console.timeEnd('process');
```

🟢 **Tips**
- Label logs with clear prefixes (`[Step 1]`, `[API]`, `[Loop]`).
- Use `console.group()` / `console.groupEnd()` to nest output.
- Remove or toggle logs before deployment.

---

## 3️⃣ VS Code Debugger Setup

1. **Create** `.vscode/launch.json`
   ```json
   {
     "version": "0.2.0",
     "configurations": [{
       "type": "node",
       "request": "launch",
       "name": "Debug current file",
       "skipFiles": ["<node_internals>/**"],
       "program": "${file}"
     }]
   }
   ```
2. **Set Breakpoints:** click line number → red dot.  
3. **Run:** press F5 → start debugging.  
4. **Use Controls:**
   - F10 = Step Over  
   - F11 = Step Into  
   - Shift + F11 = Step Out  
5. **Watch Panel:** add variables manually.  
6. **Conditional Breakpoint:** right-click → *Edit Condition* → `i === 5`.

📸 *Screenshot Placeholder:*  
`/debug_visuals/vscode_breakpoints_overview.png`  
> Caption: Breakpoints, Variables, and Call Stack panels.

---

## 4️⃣ Browser DevTools Workflow

1. Open page → `Cmd + Opt + I` → **Sources** tab.  
2. Click line number → set breakpoint.  
3. Reload page.  
4. Use **Watch**, **Scope**, **Call Stack**.  
5. Observe **Network** requests and payloads.  
6. For async chains: enable *Async Call Stack*.

📸 `/debug_visuals/chrome_sources_tab.png`  
📸 `/debug_visuals/network_tab_pending_call.png`

---

## 5️⃣ Common Pitfalls & Patterns

| Symptom | Likely Cause | Debug Strategy |
|----------|--------------|----------------|
| Promise {<pending>} | Missing `await` | Pause at call line, inspect scope |
| Undefined variable | Scope issue | Check parent closure / block |
| Out-of-order logs | Async timing | Use breakpoints or `console.time` |
| DOM null errors | Early query | Wrap in `DOMContentLoaded` |
| Infinite loop | Logic condition | Add log guard + breakpoint |

---

## 6️⃣ Example Walkthrough

```js
async function fetchData() {
  const res = axios.get('/api');
  console.log(res.data);
}
fetchData();
```

🟩 **Step 1:** Breakpoint at line 2  
🟩 **Step 2:** Run Debugger → inspect `res`  
🟩 **Step 3:** Observe → `res = Promise {<pending>}`  
🟩 **Step 4:** Fix:
```js
const res = await axios.get('/api');
```
📸 `/debug_visuals/vscode_async_promise_pending.png`

---

## 7️⃣ The “Step Through” Technique  *(from Andee Tao)*

> “Learn to *step through code* to see what happens, not just print snapshots.”  
> — Andee Tao, 2025-10-30

Practical meaning:
- Execute one line at a time.  
- Observe variable state.  
- Predict → run → verify.  
- Develop *mental simulation* of control flow.

---

## 8️⃣ Structured Debug Flow — Locate → Understand → Resolve

| Phase | Developer Action | AI Helper Action |
|--------|------------------|------------------|
| **Locate** | Describe error / show code | Ask clarifying questions |
| **Understand** | Pause execution | Explain scope & state |
| **Resolve** | Edit & rerun | Validate fix + summarize lesson |

---

## 9️⃣ Async & Network Debugging

### Async
```js
try {
  const data = await fetch('/data.json');
  const result = await data.json();
  console.log(result);
} catch (e) {
  console.error('❌ Fetch failed:', e);
}
```
Breakpoints before and after `await` show timing gaps.

### Network
Use **Network tab** → filter XHR → check Status / Payload / Timing.

📸 `/debug_visuals/devtools_network_timing.png`

---

## 🔧 10️⃣ AI Prompt Examples (for VS Code)

| Context | Ask AI |
|----------|--------|
| Console errors | “Explain what’s causing this stack trace.” |
| Async functions | “Step through line by line and show variable changes.” |
| Learning flow | “Compare console.log vs breakpoint for this loop.” |
| DOM timing | “Why is this element null when the script runs?” |
| Performance | “Show how to profile this loop with console.time and Performance tab.” |

---

## 🧰 11️⃣ Resources

- [MDN Console API](https://developer.mozilla.org/en-US/docs/Web/API/Console)  
- [VS Code Debugging Guide](https://code.visualstudio.com/docs/nodejs/nodejs-debugging)  
- [Chrome DevTools JavaScript Guide](https://developer.chrome.com/docs/devtools/javascript/)  
- [Async Functions (Explained)](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Promises)

---

## 🪄 12️⃣ Advanced Topics

### Performance Profiling
Use Chrome DevTools → Performance tab → Record → Run Script → Stop → Analyze.

### Memory Leaks
Chrome → Memory → Take Heap Snapshot → Compare.

### VS Code Auto-Attach
Settings → “Auto Attach” → *Smart* → debug child processes.

---

## 🧩 13️⃣ ICS Debugging Logic Layer

| Stage | Description | Example |
|--------|-------------|----------|
| **Connect** | Observe problem / context | Read error message & logs |
| **Memory** | Recall expected behavior | “What should variable be?” |
| **Listen** | Collect evidence | Console output & breakpoints |
| **Run** | Execute tests & steps | Step through code in Debugger |
| **Render** | Reflect & summarize learning | Document cause + solution |

---

## 🧭 14️⃣ How to Use in VS Code

1. Open this file and your JS source side by side.  
2. Highlight code → Right-click → “Ask GPT/Claude → Debug this.”  
3. The AI reads both your code and this guide for context.  
4. Ask:  
   - “Follow Locate → Understand → Resolve.”  
   - “Explain what I’d see in DevTools if I step through this.”  
5. Keep screenshots in `/debug_visuals` folder for vision reference.

---

## 📁 15️⃣ Optional File Structure

```
project/
├── src/
│   └── main.js
├── debug_visuals/
│   ├── vscode_breakpoints_overview.png
│   ├── chrome_sources_tab.png
│   ├── devtools_network_timing.png
│   └── vscode_async_promise_pending.png
└── JavaScript_Debugging_Guide.md
```

---

## ✅ 16️⃣ Closing Reminder

> **“You stop guessing and start stepping — that’s when you become a real debugger.”**

Practice switching between:
- `console.log` → for quick checks  
- Breakpoints → for full flow awareness  
- DevTools → for async and network insight

---

## ❓FAQ

**Q1. Is console.log enough?**  
For simple logic yes; for async and timing use breakpoints.  

**Q2. Can I mix them?**  
Yes — use logs for markers and breakpoints for state inspection.  

**Q3. Where should I start in VS Code?**  
Use `Run → Start Debugging`, pause on breakpoint, open Variables panel, and step through until the bug reveals itself.

---

*End of File — JavaScript Debugging Companion*