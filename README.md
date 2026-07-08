# ai-employee-starter

The smallest **real** always-on AI employee: one charter file, run on a schedule, that texts you and **queues anything outbound for your approval**. Nothing sends on its own.

Companion code to **[The AI Employee Blueprint](https://blueprint.nateroberteze.com)** (Chapter 6½). If you can follow a README you can run this. If you can't, hand it to any developer, or point Claude Code at it.

## Run it

```bash
cp .env.example .env      # fill in your Anthropic API key + (optional) Telegram bot token
npm install
npm run briefing          # fire one briefing right now
```

**What you'll see when it works:** your Chief of Staff reads its charter, writes your morning briefing, and texts it to you on Telegram (or prints it to the terminal if you left Telegram blank). If it ever tries to *send* anything, that action doesn't fire, it lands in `queue.json` and you get "Pat wants to send… queued for approval." You approve it with `npm run approve`. That is the whole idea: agents draft, you approve, then it sends.

```bash
npm start                 # leave it running: briefs you at 6:12am every weekday
npm run approve           # see what's waiting; `npm run approve 3` releases job #3
```

Verified: `npm install` pulls the real `@anthropic-ai/claude-agent-sdk`, no native build step, 0 vulnerabilities.

## The map (same anatomy as the guide)

- **Memory** → `charters/*.md` + `CLAUDE.md` load as the system prompt
- **Clock** → `node-cron` wakes the agent (6:12am weekdays)
- **Channel** → Telegram (free; graduate to WhatsApp later)
- **Cage** → the `canUseTool` gate in `index.ts` denies every outbound tool and writes it to the approval queue; `approve.ts` is the only place a real send happens
- **Spend cap** → set a hard monthly limit on your Anthropic API key. That cap *is* the guardrail.

## Costs (honest)

- Anthropic API key from [console.anthropic.com](https://console.anthropic.com), per-token, **separate from your $20 Claude.ai plan**. Set a spend cap first.
- A $5–20/mo server (Railway, Render, Hetzner) once you move it off your laptop.

## Add more employees

Drop another file in `charters/`, give it its own schedule and its own least-privilege `allowedTools`, and every outbound action routes through the same approval gate. The guide has the CFO, SDR, Content, and Inbox charters ready to paste.

MIT licensed. Build your team.
