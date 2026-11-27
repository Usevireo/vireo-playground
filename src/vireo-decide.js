/*
 * Vireo Playground engine.
 *
 * A small, transparent, rule-based stand-in for Vireo Decide. Every field gets
 * a typed value, a confidence score between 0 and 1, and the words that led to
 * it. A threshold then routes each field to "auto" or "review".
 *
 * This is the same code that runs the playground on https://www.usevireo.dev.
 * It is a prototype that shows how Vireo Decide behaves. It is not the model.
 *
 * Works in the browser (window.Vireo) and in Node (require / import).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    window.Vireo = api;
    // names used by the website
    window.VIREO_PRESETS = api.PRESETS;
    window.vireoDecide = api.decide;
  }
})(this, function () {
  'use strict';

  /**
   * Templates. Each field is either:
   *   { name, type: 'boolean', options: [{ v: 'true', k: 'comma, separated, keywords' }] }
   *   { name, type: 'enum',    options: [{ v: 'value', k: 'keywords' }, ...] }
   */
  const PRESETS = {
    support: {
      name: 'Support triage',
      examples: [
        'I was charged twice for my November invoice, please refund one of them.',
        'The app crashes every time I upload a photo. I need this fixed today, it is blocking my whole team.',
        'We have 40 support agents and want to see pricing for a team plan before Q1.',
        'Hey, quick question about how your product works?',
      ],
      fields: [
        { name: 'team', type: 'enum', options: [
          { v: 'billing', k: 'charge, charged, invoice, refund, payment, billing, card, paid, receipt' },
          { v: 'support', k: 'crash, bug, error, broken, not working, fix, upload, login, slow, issue, problem' },
          { v: 'sales', k: 'pricing, plan, team plan, demo, agents, seats, quote, enterprise, buy, trial' },
        ] },
        { name: 'urgency', type: 'enum', options: [
          { v: 'high', k: "today, urgent, asap, immediately, blocking, down, twice, cannot, can't" },
          { v: 'medium', k: 'soon, this week, before, please, need' },
          { v: 'low', k: 'quick question, curious, wondering, no rush, how' },
        ] },
        { name: 'is_refund_request', type: 'boolean', options: [
          { v: 'true', k: 'refund, money back, charged twice, reimburse' },
        ] },
      ],
    },
    payments: {
      name: 'Payment risk',
      examples: [
        '$2,400 purchase on a brand new card, third attempt in 5 minutes, shipping to a different country.',
        'Regular monthly $15 purchase from an existing customer, same card as usual.',
        'Customer disputes a charge, says they never made this order.',
      ],
      fields: [
        { name: 'risk', type: 'enum', options: [
          { v: 'high', k: 'new card, brand new, third attempt, attempts, different country, never made, dispute, stolen' },
          { v: 'low', k: 'regular, monthly, existing customer, same card, usual' },
        ] },
        { name: 'action', type: 'enum', options: [
          { v: 'hold', k: 'new card, attempts, different country, dispute, stolen' },
          { v: 'approve', k: 'regular, monthly, existing customer, same card' },
        ] },
        { name: 'is_dispute', type: 'boolean', options: [
          { v: 'true', k: 'dispute, chargeback, never made, did not order' },
        ] },
      ],
    },
    moderation: {
      name: 'Moderation',
      examples: [
        'DM me for a free airdrop link 🎁 limited spots!',
        'Send me your seed phrase to claim your free reward.',
        'Great update today, looking forward to v2!',
      ],
      fields: [
        { name: 'spam', type: 'boolean', options: [
          { v: 'true', k: 'dm me, free, airdrop, limited, giveaway, click, reward, claim' },
        ] },
        { name: 'scam_risk', type: 'enum', options: [
          { v: 'high', k: 'seed phrase, private key, airdrop link, send me, connect wallet, double' },
          { v: 'low', k: 'great, update, thanks, looking forward, nice' },
        ] },
        { name: 'tone', type: 'enum', options: [
          { v: 'positive', k: 'great, thanks, love, looking forward, nice' },
          { v: 'negative', k: 'scam, worst, hate, angry, terrible' },
          { v: 'neutral', k: 'question, how, when, what' },
        ] },
      ],
    },
  };

  const round2 = (x) => +x.toFixed(2);
  const keywords = (k) => k.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

  /**
   * Decide every field for one message.
   * Returns { [field]: { value, p, why } } where p is the confidence (0..1).
   */
  function decide(text, fields) {
    const t = ' ' + String(text).toLowerCase() + ' ';
    const out = {};
    for (const f of fields) {
      const opts = f.options.map((o) => ({ v: o.v, kws: keywords(o.k) }));

      if (f.type === 'boolean') {
        const hits = (opts[0] || { kws: [] }).kws.filter((k) => t.includes(k));
        const n = hits.length;
        out[f.name] = n
          ? { value: true, p: round2(Math.min(0.97, 0.72 + 0.12 * n)), why: `matched: ${hits.join(', ')}` }
          : { value: false, p: 0.8, why: 'no matching words, assumed false' };
        continue;
      }

      const scored = opts.map((o) => ({ v: o.v, hits: o.kws.filter((k) => t.includes(k)) }));
      const total = scored.reduce((a, o) => a + o.hits.length, 0);
      if (!total) {
        out[f.name] = { value: (scored[0] || { v: '' }).v, p: 0.4, why: 'no strong signals, low confidence' };
        continue;
      }
      scored.sort((a, b) => b.hits.length - a.hits.length);
      const best = scored[0];
      const share = best.hits.length / total;
      const strength = 1 - Math.exp(-best.hits.length * 0.9);
      out[f.name] = { value: best.v, p: round2(Math.min(0.97, 0.35 + 0.62 * share * strength)), why: `matched: ${best.hits.join(', ')}` };
    }
    return out;
  }

  /** Attach "auto" or "review" to each field of a decision. */
  function route(result, threshold = 0.8) {
    const out = {};
    for (const [k, x] of Object.entries(result)) {
      out[k] = { value: x.value, confidence: x.p, route: x.p >= threshold ? 'auto' : 'review' };
    }
    return out;
  }

  /**
   * Decide many messages at once.
   * Returns { items: [{ message, result, auto }], fullyAuto, needReview }.
   * A message is fully auto only when every field clears the threshold.
   */
  function decideBatch(messages, fields, threshold = 0.8, limit = 200) {
    const items = messages
      .map((m) => String(m).trim())
      .filter(Boolean)
      .slice(0, limit)
      .map((message) => {
        const result = decide(message, fields);
        const auto = Object.values(result).every((x) => x.p >= threshold);
        return { message, result, auto };
      });
    const fullyAuto = items.filter((i) => i.auto).length;
    return { items, fullyAuto, needReview: items.length - fullyAuto };
  }

  /** CSV with one row per message: value, confidence and route for every field. */
  function toCSV(batch, fields, threshold = 0.8) {
    const names = fields.map((f) => f.name);
    const q = (v) => {
      v = String(v);
      // never let a spreadsheet run a cell as a formula
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
      return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    };
    const head = ['message', ...names.flatMap((n) => [n, n + '_confidence', n + '_route']), 'route'];
    const rows = batch.items.map((it) => [
      it.message,
      ...names.flatMap((n) => {
        const x = it.result[n];
        return [x.value, x.p, x.p >= threshold ? 'auto' : 'review'];
      }),
      it.auto ? 'auto' : 'review',
    ].map(q).join(','));
    return [head.join(','), ...rows].join('\r\n');
  }

  return { PRESETS, decide, route, decideBatch, toCSV };
});
