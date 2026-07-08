# ai-employee-starter

The smallest real **always-on AI employee**: one charter file, run on a schedule, that texts you and queues anything outbound for your approval.

Companion code to **[The AI Employee Blueprint](https://blueprint.nateroberteze.com)** (Chapter 6½, "Building the always-on team"). If you can follow a README, you can run this. If you can't, hand it to any developer or point Claude Code at it.

## The idea

Level 1 and 2 agents wait for you. This one doesn't. It's the same charter you wrote in the guide, now living on a small server, on a clock, reaching you on Telegram, with a hard rule: **it drafts and queues, it never sends on its own.**

- **Memory** → your `charters/*.md` (and `CLAUDE.md`) load as the system prompt
- **Clock** → `node-cron` wakes the agent on schedule (6:12am weekdays by default)
- **Channel** → Telegram (free, 2-min setup; graduate to WhatsApp later)
- **Cage** → outbound actions write to a local approval queue instead of sending
- **Spend cap** → set a hard monthly limit on your Anthropic API key. That cap *is* the guardrail.

## Run it

```bash
cp .env.example .env      # fill in your API key + Telegram bot token
npm install
npm run briefing          # fire one briefing right now (no waiting for the clock)
npm start                 # leave it running; it briefs you every weekday at 6:12am
```

## Costs (honest)

- Anthropic API key from [console.anthropic.com](https://console.anthropic.com) — per-token, **separate from your $20 Claude.ai plan**. Set a spend cap first.
- A $5–20/mo server (Railway, Render, Hetzner) once you move it off your laptop.

## Adding more employees

Drop another file in `charters/`, give it its own schedule, point its `allowedTools` at what it needs (least privilege), and route anything outbound through `queueForApproval()`. That's the whole pattern. The guide has the CFO, SDR, Content, and Inbox charters ready to paste.

MIT licensed. Build your team.
