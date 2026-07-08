/**
 * The smallest real "always-on AI employee."
 * One charter, run on a schedule, that texts you and QUEUES anything
 * outbound for your approval. Companion to The AI Employee Blueprint (ch 6.5).
 *
 *   cp .env.example .env   # fill in API key + Telegram bot token
 *   npm install
 *   npm run briefing       # fire one briefing right now
 *   npm start              # leave running; briefs you at 6:12am weekdays
 */
import { query } from "@anthropic-ai/claude-agent-sdk";
import cron from "node-cron";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import "dotenv/config";

// THE MEMORY: the charter you wrote in the guide IS the system prompt.
const charter = readFileSync("./charters/chief-of-staff.md", "utf8");

// THE CAGE, in code: outbound tools never fire. They write to a queue file.
// (A tiny JSON file so `npm install` never needs a native build.)
const QUEUE = "./queue.json";
type Job = { id: number; created: string; tool: string; input: unknown; status: string };
const readQueue = (): Job[] => (existsSync(QUEUE) ? JSON.parse(readFileSync(QUEUE, "utf8")) : []);
const writeQueue = (q: Job[]) => writeFileSync(QUEUE, JSON.stringify(q, null, 2));
const OUTBOUND = /send|email|post|dm|message|tweet|publish/i;

// THE CHANNEL: text yourself on Telegram (free; graduate to WhatsApp later).
async function sendTelegram(text: string) {
  const t = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!t || !chat) return console.log("[would text you]:\n" + text);
  await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text }),
  });
}

async function runBriefing() {
  const run = query({
    prompt: "Run my morning briefing.",
    options: {
      systemPrompt: charter,           // the job description
      settingSources: ["project"],      // reads CLAUDE.md = Memory
      allowedTools: ["Read"],           // the Hands, least privilege

      // THE GATE on a headless server (no human to answer a prompt):
      // read-ish tools run; anything that reaches the outside world is
      // DENIED and dropped into the approval queue instead of sending.
      canUseTool: async (tool: string, input: unknown) => {
        if (OUTBOUND.test(tool)) {
          const q = readQueue();
          q.push({ id: q.length + 1, created: new Date().toISOString(), tool, input, status: "pending" });
          writeQueue(q);
          await sendTelegram(`Pat wants to ${tool}. Queued for approval (id ${q.length}). Run: npm run approve`);
          return { behavior: "deny", message: "Queued for human approval." };
        }
        return { behavior: "allow", updatedInput: input };
      },
    },
  });
  for await (const msg of run) if (msg.type === "result") await sendTelegram(msg.result);
}

// THE CLOCK: 6:12am on weekdays. Or `npm run briefing` to fire once now.
if (process.argv.includes("--once")) runBriefing();
else { cron.schedule("12 6 * * 1-5", runBriefing); console.log("Pat is on duty. Briefing at 6:12am on weekdays."); }
