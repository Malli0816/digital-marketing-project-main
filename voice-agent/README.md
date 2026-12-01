# Voice + Chat AI Agent for Your Website / మీ వెబ్‌సైట్ కోసం వాయిస్ AI ఏజెంట్

## Files / ఫైళ్లు
| File | Purpose / ఉపయోగం |
|---|---|
| `server.js` | Backend: AI brain, tools (knowledge search, quote, booking, human transfer) / బ్యాకెండ్ |
| `scraper.js` | Reads your website and builds the knowledge base / వెబ్‌సైట్ నుంచి సమాచారం సేకరిస్తుంది |
| `data/pricing.json` | Your real prices (edit this!) / మీ నిజమైన ధరలు |
| `data/extra_knowledge.md` | Extra facts: address, payment terms, FAQs / అదనపు సమాచారం |
| `public/widget.js` | Chat + voice button for your website / వెబ్‌సైట్‌లో కనిపించే బటన్ |
| `public/demo.html` | Test page / టెస్ట్ పేజీ |
| `.env.example` | Settings template / సెట్టింగ్స్ |

## Setup / సెటప్

1. Install Node.js 18+ from nodejs.org. / Node.js 18+ ఇన్‌స్టాల్ చేయండి.
2. In this folder run: `npm install`
3. Copy `.env.example` to `.env`. Add your Anthropic API key (console.anthropic.com) and your agency details. / `.env` లో API key, ఏజెన్సీ వివరాలు నింపండి.
4. Edit `data/pricing.json` with your real prices. / `pricing.json` లో మీ ధరలు పెట్టండి.
5. Build the knowledge base: `npm run scrape`. Your website must be reachable from the machine where you run it. / `npm run scrape` రన్ చేయండి.
6. Start: `npm start`, then open http://localhost:3000/demo.html and test. / `npm start` చేసి టెస్ట్ చేయండి.

## Put it on your website / వెబ్‌సైట్‌లో పెట్టడం

Add this line before `</body>` on every page:

```html
<script src="https://agent.yourdomain.com/widget.js" data-api="https://agent.yourdomain.com" defer></script>
```

## IMPORTANT: HTTPS is required for voice / వాయిస్‌కు HTTPS తప్పనిసరి

Browsers block the microphone on plain `http://` pages (like `http://20.51.161.93:8082`). Typing works, but voice will not until your website AND the agent server use https.
బ్రౌజర్లు `http://` పేజీలలో మైక్రోఫోన్‌ను బ్లాక్ చేస్తాయి. కాబట్టి డొమైన్ పేరు + HTTPS అవసరం.

Easy way: point a domain (for example `agent.yourdomain.com`) to your server and use Caddy, which gets a free certificate automatically. `Caddyfile`:

```
agent.yourdomain.com {
    reverse_proxy localhost:3000
}
```

Run the agent in the background with `npm i -g pm2 && pm2 start server.js --name agent`.
Set `ALLOWED_ORIGINS=https://yourdomain.com` in `.env` so only your site can use it.

## Bookings and handoffs / బుకింగ్‌లు

Every booking and handoff is saved in `data/bookings.jsonl` and `data/handoffs.jsonl`, and all chats in `data/transcripts.jsonl`. To get WhatsApp, email, or Google Calendar updates, create a webhook in Make, Zapier, or n8n and put its URL in `WEBHOOK_URL`.

## Notes / గమనికలు
- Telugu voice quality depends on the visitor's browser (Chrome on Android works best). Test it.
- The prices in `pricing.json` are examples. The agent only quotes from this file.
- Tell visitors that chats may be recorded (the widget shows a notice).
- Keep your API key only in `.env`. Never put it in widget.js.
