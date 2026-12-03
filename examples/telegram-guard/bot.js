#!/usr/bin/env node
/*
 * Vireo Telegram guard: checks every message in a group with the Vireo API
 * (moderation template) and warns the group, or deletes the message, when it
 * looks like a scam. No dependencies: Node 18+ only.
 *
 * Run it for real (token from @BotFather, never commit it):
 *   TELEGRAM_BOT_TOKEN=123:abc node examples/telegram-guard/bot.js
 *   TELEGRAM_BOT_TOKEN=123:abc GUARD_MODE=delete node examples/telegram-guard/bot.js
 *
 * Try it without Telegram, one message per line:
 *   node examples/telegram-guard/bot.js --dry-run examples/telegram-guard/sample-chat.txt
 *
 * Env:
 *   TELEGRAM_BOT_TOKEN  bot token from @BotFather (not needed for --dry-run)
 *   GUARD_MODE          warn (default) or delete (bot must be an admin)
 *   VIREO_API           default https://www.usevireo.dev/api/decide
 */
'use strict';

const fs = require('node:fs');
const { decideAction, warningText } = require('./guard.js');

const VIREO_API = process.env.VIREO_API || 'https://www.usevireo.dev/api/decide';
const MODE = process.env.GUARD_MODE === 'delete' ? 'delete' : 'warn';
// strict bars: only act when the API is sure
const THRESHOLD = { scam_risk: 0.85, spam: 0.9, '*': 0.8 };

async function vireo(text) {
  const res = await fetch(VIREO_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ template: 'moderation', input: text.slice(0, 4000), threshold: THRESHOLD, options: { wholeWords: true } }),
  });
  if (!res.ok) throw new Error(`Vireo API ${res.status}`);
  return res.json();
}

async function dryRun(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  let flagged = 0;
  for (const line of lines) {
    const r = decideAction(await vireo(line), MODE);
    if (r.action !== 'none') flagged++;
    const tag = r.action === 'none' ? 'ok    ' : r.action.toUpperCase().padEnd(6);
    console.log(`${tag} ${line}`);
    if (r.action !== 'none') console.log(`       → ${warningText(r)}`);
  }
  console.log(`\n${lines.length} messages · ${flagged} flagged · mode ${MODE}`);
}

async function telegram(method, body) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`${method}: ${data.description}`);
  return data.result;
}

async function run() {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.error('Set TELEGRAM_BOT_TOKEN, or try --dry-run <file> first.');
    process.exit(1);
  }
  const me = await telegram('getMe');
  console.log(`guarding as @${me.username} · mode ${MODE}`);
  let offset = 0;
  for (;;) {
    let updates = [];
    try {
      updates = await telegram('getUpdates', { offset, timeout: 30, allowed_updates: ['message'] });
    } catch (e) {
      console.error(e.message); await new Promise((r) => setTimeout(r, 3000)); continue;
    }
    for (const u of updates) {
      offset = u.update_id + 1;
      const m = u.message;
      if (!m || !m.text || m.from?.is_bot) continue;
      try {
        const r = decideAction(await vireo(m.text), MODE);
        if (r.action === 'none') continue;
        if (r.action === 'delete') {
          await telegram('deleteMessage', { chat_id: m.chat.id, message_id: m.message_id }).catch(() => {});
          await telegram('sendMessage', { chat_id: m.chat.id, text: warningText(r) });
        } else {
          await telegram('sendMessage', { chat_id: m.chat.id, text: warningText(r), reply_to_message_id: m.message_id });
        }
        console.log(`${r.action} in ${m.chat.id}: ${r.reason}`);
      } catch (e) {
        console.error('check failed:', e.message);
      }
    }
  }
}

const i = process.argv.indexOf('--dry-run');
if (i >= 0) dryRun(process.argv[i + 1] || `${__dirname}/sample-chat.txt`).catch((e) => { console.error(e.message); process.exit(1); });
else run();
