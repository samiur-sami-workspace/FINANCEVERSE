const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const config = fs.readFileSync("config.js", "utf8");

const required = [
  "CFO Crisis Lab", "DCF", "WACC", "NPV", "IRR",
  "Supabase", "game_states", "FINANCEVERSE"
];
const missing = required.filter(term => !(html + "\n" + config).toLowerCase().includes(term.toLowerCase()));
if (missing.length) {
  console.error("Missing expected application markers:", missing.join(", "));
  process.exitCode = 1;
}

const scripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
let checked = 0;
for (const match of scripts) {
  const attrs = match[1] || "";
  const body = match[2] || "";
  if (/\\bsrc\\s*=/.test(attrs) || !body.trim()) continue;
  try {
    new vm.Script(body, { filename: `index.inline-${++checked}.js` });
  } catch (error) {
    console.error(`Inline script syntax error in block ${checked + 1}: ${error.message}`);
    process.exitCode = 1;
  }
}
if (!checked) {
  console.error("No inline application scripts were found to syntax-check.");
  process.exitCode = 1;
}
if (!process.exitCode) console.log(`FINANCEVERSE QA passed: ${checked} inline script block(s), required feature markers present.`);

if (/service_role|secret_key|smtp_pass/i.test(config)) {
  console.error("Potential server-side secret found in browser config.js.");
  process.exitCode = 1;
}
