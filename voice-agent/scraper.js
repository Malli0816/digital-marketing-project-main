// Crawls your website and builds data/kb.json (the agent's knowledge base).
// Run:  npm run scrape
require('dotenv').config();
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const START = process.env.WEBSITE_URL || process.argv[2];
const MAX_PAGES = 40;
const CHUNK = 900;

if (!START) { console.error('Set WEBSITE_URL in .env'); process.exit(1); }
const origin = new URL(START).origin;

async function fetchPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'AgentKBBot/1.0' } });
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.includes('text/html')) return null;
  return res.text();
}

function chunkText(text, size) {
  const out = [];
  const sentences = text.split(/(?<=[.!?])\s+/);
  let cur = '';
  for (const s of sentences) {
    if ((cur + ' ' + s).length > size && cur) { out.push(cur.trim()); cur = s; }
    else cur += ' ' + s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

(async () => {
  const queue = [START];
  const seen = new Set();
  const chunks = [];

  while (queue.length && seen.size < MAX_PAGES) {
    const url = queue.shift().split('#')[0];
    if (seen.has(url)) continue;
    seen.add(url);
    try {
      const html = await fetchPage(url);
      if (!html) continue;
      const $ = cheerio.load(html);
      $('script, style, noscript, svg, iframe, nav, footer').remove();
      const title = $('title').first().text().trim() || url;
      const text = $('body').text().replace(/\s+/g, ' ').trim();
      if (text.length > 40) {
        chunkText(text, CHUNK).forEach((c, i) => chunks.push({ id: `${seen.size}-${i}`, url, title, text: c }));
      }
      $('a[href]').each((_, a) => {
        try {
          const next = new URL($(a).attr('href'), url);
          if (next.origin === origin && !seen.has(next.href.split('#')[0])) queue.push(next.href);
        } catch (_) {}
      });
      console.log('Scraped:', url);
    } catch (e) { console.warn('Skipped', url, e.message); }
  }

  fs.writeFileSync(path.join(__dirname, 'data', 'kb.json'), JSON.stringify(chunks, null, 2));
  console.log(`Done. ${seen.size} pages, ${chunks.length} chunks saved to data/kb.json`);
  if (!chunks.length) console.log('Nothing found. Check that the website is reachable from this machine.');
})();
