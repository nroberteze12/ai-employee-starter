/**
 * The other half of the cage: review what your agents want to send,
 * then approve it. In a real build this is the one-page dashboard;
 * here it's a CLI so the whole loop is visible in one repo.
 *
 *   npm run approve            # list what's waiting
 *   npm run approve 3          # approve job #3 (this is where a real send() fires)
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const QUEUE = "./queue.json";
const q = existsSync(QUEUE) ? JSON.parse(readFileSync(QUEUE, "utf8")) : [];
const id = Number(process.argv[2]);

if (!id) {
  const pending = q.filter((j: any) => j.status === "pending");
  if (!pending.length) console.log("Nothing waiting. Your agents have sent nothing on their own. Good.");
  for (const j of pending) console.log(`#${j.id}  ${j.tool}\n     ${JSON.stringify(j.input)}\n`);
  console.log("Approve one with:  npm run approve <id>");
} else {
  const job = q.find((j: any) => j.id === id);
  if (!job) process.exit(console.log("No job", id) as unknown as number);
  // >>> This is the ONLY place a real send happens. Wire your emailer / Twilio / API here. <<<
  job.status = "approved";
  writeFileSync(QUEUE, JSON.stringify(q, null, 2));
  console.log(`Approved #${id} (${job.tool}). In a live build, it sends now.`);
}
