# 🛠️ Unified JavaScript Debugging Guide
## Systematic Step Verification + Advanced Techniques

This guide combines a structured debugging methodology with practical techniques for Node.js and browser automation scripts. The core principle: **Debugging = Verify each major step systematically.**

---

## Part 1: Core Debugging Philosophy

### 🎯 The Golden Rule
Don't ask, **"Why is everything broken?"**  
Ask, **"Which step fails to keep its promise?"**  
Then prove it, one step at a time.

### 📋 Debugging Process
1. **Map the high-level flow** (3–7 major steps)
2. **Check inputs/outputs at each step** with logs, breakpoints, or targeted experiments
3. **Stop guessing. Use evidence.**

If a step's output is wrong or missing → bug is inside or before that step.

---

## Part 2: Identifying Major Steps

### What to Look For
When analyzing any JavaScript file, scan for these major step types:

- **Entry Point**: Last function call / `main()` / top-level `await` / CLI handler
- **Input**: Reading CSV/JSON, environment variables, parsing command-line args
- **Remote Calls**: `axios.get/post`, `fetch`, `request`, puppeteer operations
- **Transformations**: Mapping/filtering data, normalization/cleanup functions
- **Output**: Writing CSV/JSON, returning data, printing results

### Default 4-Step Template
When uncertain, default to:
1. **Read** (input)
2. **Process** (transform)
3. **Fetch** (API/scrape)
4. **Write** (output)

---

## Part 3: Step Verification Pattern

For each major step, do BOTH:
1. **Name the step** (what it's supposed to do)
2. **Give 1–3 concrete checks** (how to prove it)

### Example Verification Template

> **Step 1 — Read CSV**  
> Expected: Load N rows with columns: `name`, `county`, etc.  
> Checks:
> - Add `console.log('CSV rows:', rows.length);`
> - Log first 2 rows: `console.log(rows.slice(0, 2));`

> **Step 2 — Build URL/Params**  
> Expected: Correct search URL using county + name  
> Checks:
> - Log 1–3 sample URLs
> - Manually paste one URL into browser or `curl` to confirm response

> **Step 3 — API Call**  
> Expected: Valid JSON result for each URL  
> Checks:
> - Log status + key fields: `console.log(res.status, res.data?.someKey);`
> - Confirm structure matches assumptions (e.g. `res.data.results[0]` exists)

> **Step 4 — Enrich + Output**  
> Expected: Output rows with original CSV data plus new fields  
> Checks:
> - Log 1 sample enriched row
> - Confirm required fields are present and correctly mapped

---

## Part 4: Node.js Async Debugging Techniques

### 🔍 Node Inspector Setup
```bash
# Start with inspector
node --inspect script.js
node --inspect-brk script.js  # Breaks at start

# Then open chrome://inspect in Chrome
```

### 🎯 Strategic Breakpoints
```javascript
// Add breakpoints in async functions
async function processData() {
  debugger;  // Pauses here when inspector attached
  const result = await apiCall();
  debugger;  // Check result value
  return result;
}
```

### 📝 Effective Console Logging
```javascript
// Log async operation boundaries
console.log('Starting API call...');
const result = await apiCall();
console.log('API result:', result);

// Use structured logging
const debug = require('debug')('app:api');
debug('Making request to %s', url);
```

### ⚠️ Error Handling Patterns
```javascript
// Always catch promise rejections
try {
  const data = await fetchData();
} catch (err) {
  console.error('Fetch failed:', err);
  // Log the full error object for debugging
  console.error('Full error:', JSON.stringify(err, null, 2));
}

// Handle missing await
// ❌ Wrong: Promise not awaited
const result = fetchData();  // Returns Promise, not data

// ✅ Correct: 
const result = await fetchData();
```

### 🔧 DevTools Configuration
- Enable **Async** checkbox in Call Stack panel for full async traces
- Use VS Code's built-in debugger for Node.js
- Set conditional breakpoints: Right-click → "Edit Breakpoint" → Add condition

---

## Part 5: Chrome DevTools for Frontend Debugging

### 📊 Key DevTools Panels

| Panel | Use For | Key Actions |
|-------|---------|-------------|
| **Elements** | DOM inspection | Copy selectors, check visibility |
| **Console** | JS errors, test code | Run `document.querySelectorAll()` |
| **Network** | API calls, resources | Copy as cURL, check status codes |
| **Sources** | Set breakpoints | Enable async call stacks |
| **Application** | Cookies, storage | Verify auth tokens |

### 🎯 DOM Breakpoints
```javascript
// Right-click element in Elements panel
// → "Break on..." → "subtree modifications"
// This pauses when DOM changes
```

### 🔍 Selector Testing
```javascript
// Test in Console before using in automation
document.querySelectorAll('.my-selector').length
// Should return > 0 if selector works

// Test element visibility
const el = document.querySelector('.target');
el.offsetParent !== null  // true if visible
```

### 📋 Network Debugging
```bash
# Copy request as cURL from Network panel
# Compare with your Node.js request
curl 'https://api.example.com/data' \
  -H 'Cookie: session=abc123' \
  -H 'Content-Type: application/json'
```

---

## Part 6: Browser Automation Debugging (Puppeteer/Playwright)

### 👁️ Visual Debugging
```javascript
// Run in headed mode with slow motion
const browser = await puppeteer.launch({
  headless: false,
  slowMo: 250,  // Slow down by 250ms
  devtools: true  // Auto-open DevTools
});
```

### 📝 Capture Page Console
```javascript
// Don't miss page errors
page.on('console', msg => console.log('PAGE:', msg.text()));
page.on('pageerror', err => console.log('PAGE ERROR:', err));
```

### 🎯 Debug in Page Context
```javascript
// Pause browser execution
await page.evaluate(() => { debugger; });

// This opens debugger in browser if DevTools is open
```

### ⏱️ Smart Waiting
```javascript
// ❌ Avoid arbitrary delays
await page.waitForTimeout(5000);

// ✅ Wait for specific conditions
await page.waitForSelector('.results');
await page.waitForNavigation();
await page.waitForFunction(() => 
  document.querySelectorAll('.item').length > 0
);
```

### 📸 State Capture
```javascript
// Capture on errors
try {
  await page.click('.button');
} catch(err) {
  console.error('Click failed:', err);
  await page.screenshot({ path: 'error.png' });
  const html = await page.content();
  fs.writeFileSync('error.html', html);
}
```

### 🔍 Network Monitoring
```javascript
// Log failed requests
page.on('requestfailed', req => {
  console.log('Failed:', req.url(), req.failure().errorText);
});

// Check responses
page.on('response', res => {
  if (!res.ok()) {
    console.log(`Bad response ${res.status()} for ${res.url()}`);
  }
});
```

### 📊 DOM Comparison
```javascript
// Compare DOM before/after actions
const domBefore = await page.content();
await page.click('.submit');
const domAfter = await page.content();

// Simple change detection
if (domBefore === domAfter) {
  console.log('WARNING: No DOM change after click');
}
```

### 🔧 Verbose Logging
```bash
# Enable Puppeteer debug logs
DEBUG="puppeteer:*" node script.js 2>&1 | grep -i "error"
```

---

## Part 7: Rules for Effective Debugging

### Andee's Advice Codified
1. **Clean the noise** - Remove excessive console.log spam
2. **Validate ins and outs** - Check input parameters and return values
3. **Care about changing state** - Watch `let` variables, arrays named `results`/`data`
4. **Start with one item** - Verify for one row before looping over many
5. **Ignore deep internals at first** - Assume libraries work unless evidence says otherwise

### Fast Heuristics
- **No data in** → Check file path, parse, encoding
- **No API result** → Check URL, headers, auth, cookies
- **Data shape mismatch** → Log `Object.keys()` and sample entries
- **Only some rows fail** → Look for differences in those inputs
- **Too complex** → Isolate into smaller function, test with 1-5 rows

---

## Part 8: Quick Reference Commands

### VS Code Prompt Snippets
```
"List the 3-7 major steps in this file and label each as Input, Transform, API, or Output."

"For each major step, give me 1-3 specific logs or breakpoint positions to confirm it's working."

"Work one step at a time. After I paste logs, update your hypothesis and tell me the next check."
```

### Common Debug Patterns
```javascript
// Step verification log
console.log(`Step ${n}: ${description}`);
console.log('Input:', input);
console.log('Output:', output);
console.log('---');

// Data shape inspection
console.log('Keys:', Object.keys(data));
console.log('Sample:', data[0]);
console.log('Length:', data.length);

// Async operation wrapper
async function debugWrapper(fn, label) {
  console.log(`Starting: ${label}`);
  try {
    const result = await fn();
    console.log(`Success: ${label}`, result);
    return result;
  } catch (err) {
    console.error(`Failed: ${label}`, err);
    throw err;
  }
}
```

---

## Part 9: Debugging Workflow Summary

### The Complete Process
1. **Identify major steps** in the code
2. **Add verification points** at each step boundary
3. **Run and collect evidence** (logs, screenshots, network traces)
4. **Find the first failing step** by comparing expected vs actual
5. **Deep dive into that step** using appropriate tools:
   - Node Inspector for server code
   - Chrome DevTools for browser context
   - Headed mode + screenshots for automation
6. **Fix and verify** the fix works
7. **Check downstream steps** after fixing upstream issues

### Remember
- One step at a time
- Evidence over assumptions
- Clean signal over noisy logs
- Verify the basics before diving deep

---

## Part 10: Environment-Specific Tips

### When to Use Which Tool

| Scenario | Primary Tool | Secondary Tools |
|----------|--------------|-----------------|
| Node.js async issues | Node Inspector + debugger | Console.log boundaries |
| API call problems | Network panel, cURL comparison | Request logging |
| DOM not updating | DevTools Elements + Console | DOM breakpoints |
| Puppeteer timeouts | Headed mode + slowMo | waitForSelector logs |
| Data transformation bugs | Strategic console.log | Node debugger stepping |
| Session/auth issues | Application panel (cookies) | Network headers |

### Debug Mode Flags
```javascript
// Create a debug mode for your scripts
const DEBUG = process.env.DEBUG === 'true';

if (DEBUG) {
  // Extra logging
  console.log('Debug: Processing row', row);
  // Screenshots at each step
  await page.screenshot({ path: `step-${n}.png` });
  // Slower execution
  await page.waitForTimeout(1000);
}
```

---

## Conclusion

Effective debugging is about **systematic verification**, not random troubleshooting. By breaking your code into major steps and verifying each one with concrete evidence, you transform debugging from a frustrating guessing game into a methodical process.

Key takeaway: **Every bug lives in a specific step. Find that step, prove it's broken, then fix it.**

Happy debugging! 🐛🔨