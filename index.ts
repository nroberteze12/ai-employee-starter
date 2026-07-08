/**
 * The smallest real "always-on AI employee."
 * One charter, run on a schedule, that texts you and queues anything
 * outbound for your approval. Companion to The AI Employee Blueprint (ch 6.5).
 *
 * Setup:  cp .env.example .env  &&  fill it in  &&  npm install  &&  npm start
 * Test now (no waiting for the clock):  npm run briefing
 */
import { query } from "@anthropic-ai/claude-agent-sdk";
import cron from "node-cron";
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import "dotenv/config";

// THE MEMORY: the charter you wrote this week IS the system prompt.
const charter = readFileSync("./charters/chief-of-staff.md", "utf8");

// THE QUEUE (the Cage, in code): outbound actions land here, they do NOT send.
const db = new Database("approvals.db");
db.exec(`CREATE TABLE IF NOT EXISTS queue (
  id INTEGER PRIMARY KEY, created TEXT, action TEXT, payload TEXT, status TEXT DEFAULT 'pending'
)`);
function queueForApproval(action: string, payload: string) {
  db.prepare("INSERT INTO queue (created, action, payload) VALUES (?,?,?)")
    .run(new Date().toISOString(), action, payload);
  // A real build shows these in a one-page dashboard where you tap approve/kill.
}

// THE CHANNEL: text yourself. (Start on Telegram; graduate to WhatsApp later.)
async function sendTelegram(text: string) {
  const t = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text }),
  });
}

// One run of the employee.
async function runBriefing() {
  const run = query({
    prompt: "Run my morning briefing.",
    options: {
      systemPrompt: charter,          // the job description
      settingSources: ["project"],     // reads CLAUDE.md = memory
      allowedTools: ["Read"],          // the Hands, least privilege (add gcal/gmail MCP here)
      permissionMode: "default",       // asks before acting = the Cage
    },
  });
  for await (const msg of run) {
    if (msg.type === "result") await sendTelegram(msg.result);
  }
}

// THE CLOCK: every weekday at 6:12am. Or `npm run briefing` to fire once now.
if (process.argv.includes("--once")) {
  runBriefing();
} else {
  cron.schedule("12 6 * * 1-5", runBriefing);
  console.log("Pat is on duty. Briefing scheduled for 6:12am on weekdays.");
}

export { queueForApproval }; // outbound agents write here instead of sending.
