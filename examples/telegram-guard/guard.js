/*
 * Decide what the Telegram guard should do with one message, from a Vireo
 * API response for the moderation template. Pure function, no network,
 * so it can be tested on its own.
 *
 * Returns { action: 'none' | 'warn' | 'delete', reason, words }.
 */
'use strict';

const DEFAULT_RULES = {
  // act only when the field is confident enough to be routed to auto
  scam: { field: 'scam_risk', value: 'high' },
  spam: { field: 'spam', value: true },
};

function wordsOf(why) {
  const m = /matched: ([^;]+)/.exec(why || '');
  return m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
}

function decideAction(response, mode = 'warn', rules = DEFAULT_RULES) {
  const d = response && response.decision;
  if (!d) return { action: 'none', reason: 'no decision', words: [] };

  const hit = (rule) => {
    const f = d[rule.field];
    return f && f.value === rule.value && f.route === 'auto' ? f : null;
  };

  const scam = hit(rules.scam);
  if (scam) return { action: mode === 'delete' ? 'delete' : 'warn', reason: 'likely scam', words: wordsOf(scam.why) };
  const spam = hit(rules.spam);
  if (spam) return { action: 'warn', reason: 'likely spam', words: wordsOf(spam.why) };
  return { action: 'none', reason: 'looks fine', words: [] };
}

// where members can check a DM they got privately
const CHECK = '\nGot a DM like this? Check it at usevireo.dev/scam-check';

function warningText(result) {
  const why = result.words.length ? ` (matched: ${result.words.slice(0, 4).join(', ')})` : '';
  if (result.reason === 'likely scam') {
    return `⚠️ Careful: this message looks like a scam${why}. Admins never DM first, and nobody legit asks for a seed phrase or private key.${CHECK}`;
  }
  return `⚠️ This message looks like spam${why}.${CHECK}`;
}

module.exports = { decideAction, warningText, wordsOf, DEFAULT_RULES };
