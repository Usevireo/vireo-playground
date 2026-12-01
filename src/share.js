/*
 * Share links for the Vireo Playground.
 *
 * A decision is packed into the URL itself (#d=...), so a link reopens the
 * same template, message and threshold without any account or server.
 * The format is URL-safe base64 of a small JSON object: { t, m, th }.
 * th is one number, or an object of per-field thresholds.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.VireoShare = api;
})(this, function () {
  'use strict';

  const MAX_MESSAGE = 4000;
  const MIN_TH = 0.5;
  const MAX_TH = 0.99;

  function toBase64(str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'utf8').toString('base64');
    return btoa(unescape(encodeURIComponent(str)));
  }
  function fromBase64(b64) {
    if (typeof Buffer !== 'undefined') return Buffer.from(b64, 'base64').toString('utf8');
    return decodeURIComponent(escape(atob(b64)));
  }

  const clampOne = (x) => Math.min(MAX_TH, Math.max(MIN_TH, Number(x) || 0.8));
  /** A threshold is one number, or { field: number, '*': number } for per-field bars. */
  function clampTh(x) {
    if (x && typeof x === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(x)) {
        if (/^(\*|[a-z][a-z0-9_]{0,39})$/.test(k) && Number.isFinite(Number(v))) out[k] = clampOne(v);
      }
      return Object.keys(out).length ? out : 0.8;
    }
    return clampOne(x);
  }

  /** Pack { template, message, threshold } into a URL-safe string. */
  function encodeShare({ template, message, threshold }) {
    const json = JSON.stringify({ t: template, m: String(message).slice(0, MAX_MESSAGE), th: clampTh(threshold) });
    return toBase64(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /**
   * Read a share string, a "#d=..." hash or a full URL.
   * Returns { template, message, threshold } or null when the link is broken.
   * Pass knownTemplates to reject templates that do not exist.
   */
  function decodeShare(input, knownTemplates) {
    try {
      let s = String(input || '');
      const at = s.indexOf('#d=');
      if (at >= 0) s = s.slice(at + 3);
      if (!s) return null;
      const d = JSON.parse(fromBase64(s.replace(/-/g, '+').replace(/_/g, '/')));
      if (!d || typeof d.t !== 'string' || typeof d.m !== 'string') return null;
      if (knownTemplates && !Object.prototype.hasOwnProperty.call(knownTemplates, d.t)) return null;
      return { template: d.t, message: d.m.slice(0, MAX_MESSAGE), threshold: clampTh(d.th) };
    } catch (e) {
      return null;
    }
  }

  /** Build a full share URL on top of a base address. */
  function shareUrl(base, decision) {
    return String(base).split('#')[0] + '#d=' + encodeShare(decision);
  }

  return { encodeShare, decodeShare, shareUrl, limits: { MAX_MESSAGE, MIN_TH, MAX_TH } };
});
