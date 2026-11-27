/*
 * Browser demo for the Vireo Playground engine.
 * Uses window.Vireo (src/vireo-decide.js) and window.VireoShare (src/share.js).
 */
(function () {
  'use strict';
  const { PRESETS, decide, decideBatch, toCSV } = window.Vireo;
  const { shareUrl, decodeShare } = window.VireoShare;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const state = { template: 'support', mode: 'single', last: null };
  const EMPTY = '<p class="empty">Pick an example to start.</p>';

  function threshold() {
    return Number($('#th').value);
  }

  function renderControls() {
    $('#templates').innerHTML = Object.entries(PRESETS)
      .map(([k, p]) => `<button type="button" data-k="${k}" class="${k === state.template ? 'on' : ''}">${esc(p.name)}</button>`)
      .join('');
    const ex = PRESETS[state.template].examples;
    $('#examples').innerHTML = state.mode === 'batch'
      ? `<button type="button" data-all="1">Load all ${ex.length} examples</button>`
      : ex.map((_, i) => `<button type="button" data-i="${i}">Example ${i + 1}</button>`).join('');
    document.querySelectorAll('#mode button').forEach((b) => b.classList.toggle('on', b.dataset.m === state.mode));
    $('#input').placeholder = state.mode === 'batch' ? 'One message per line, up to 200' : 'Paste a customer message, payment note or post';
  }

  function flash(msg) {
    const m = $('#msg');
    m.textContent = msg;
    clearTimeout(flash.t);
    flash.t = setTimeout(() => (m.textContent = ''), 2200);
  }

  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    flash(msg);
  }

  function runSingle() {
    const text = $('#input').value.trim();
    const th = threshold();
    if (!text) return ($('#out').innerHTML = '<p class="empty">Type or pick a message first.</p>');
    const result = decide(text, PRESETS[state.template].fields);
    state.last = { kind: 'single', text, th, result };
    const rows = Object.entries(result).map(([name, x]) => {
      const auto = x.p >= th;
      return `<div class="row">
        <span class="k">${esc(name)}</span><span class="v">${esc(x.value)}</span>
        <span class="track"><i style="width:${x.p * 100}%"></i><s style="left:${th * 100}%"></s></span>
        <span class="p">${x.p.toFixed(2)}</span><span class="tag ${auto ? 'a' : 'r'}">${auto ? 'auto' : 'review'}</span>
        <span class="why">${esc(x.why)}</span></div>`;
    }).join('');
    $('#out').innerHTML = rows + actions(['share', 'json']);
  }

  function runBatch() {
    const th = threshold();
    const fields = PRESETS[state.template].fields;
    const lines = $('#input').value.split(/\r?\n/);
    const batch = decideBatch(lines, fields, th);
    if (!batch.items.length) return ($('#out').innerHTML = '<p class="empty">Paste one message per line.</p>');
    state.last = { kind: 'batch', th, batch, fields };
    const rows = batch.items.map((it, i) => `<div class="brow">
        <span class="n">${String(i + 1).padStart(2, '0')}</span>
        <div><p>${esc(it.message)}</p><div class="chips">${Object.entries(it.result)
          .map(([n, x]) => `<span class="${x.p >= th ? 'a' : 'r'}" title="${esc(x.why)}">${esc(n)}: ${esc(x.value)} · ${x.p.toFixed(2)}</span>`)
          .join('')}</div></div>
        <span class="tag ${it.auto ? 'a' : 'r'}">${it.auto ? 'auto' : 'review'}</span></div>`).join('');
    $('#out').innerHTML = `<div class="sum"><span>${batch.items.length} messages</span><span class="a">${batch.fullyAuto} fully auto</span><span class="r">${batch.needReview} need review</span></div>`
      + rows + actions(['csv', 'json']);
  }

  function actions(which) {
    const label = { share: 'Copy share link', json: 'Copy JSON', csv: 'Download CSV' };
    return `<div class="actions">${which.map((w) => `<button type="button" data-act="${w}">${label[w]}</button>`).join('')}<em id="msg" aria-live="polite"></em></div>`;
  }

  function run() {
    state.mode === 'batch' ? runBatch() : runSingle();
  }

  function onAction(act) {
    const last = state.last;
    if (!last) return;
    if (act === 'share') {
      const url = shareUrl(location.href, { template: state.template, message: last.text, threshold: last.th });
      history.replaceState(null, '', url);
      copy(url, 'Link copied');
    }
    if (act === 'json') {
      const fmt = (r) => Object.fromEntries(Object.entries(r).map(([k, x]) => [k, { value: x.value, confidence: x.p, route: x.p >= last.th ? 'auto' : 'review' }]));
      const data = last.kind === 'batch' ? last.batch.items.map((it) => ({ message: it.message, decision: fmt(it.result) })) : fmt(last.result);
      copy(JSON.stringify(data, null, 2), 'JSON copied');
    }
    if (act === 'csv') {
      const blob = new Blob(['﻿' + toCSV(last.batch, last.fields, last.th)], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `vireo-${state.template}-batch.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      flash('CSV downloaded');
    }
  }

  function openFromLink() {
    const d = decodeShare(location.hash, PRESETS);
    if (!d) return;
    Object.assign(state, { template: d.template, mode: 'single' });
    renderControls();
    $('#input').value = d.message;
    $('#th').value = d.threshold;
    $('#thv').textContent = d.threshold.toFixed(2);
    run();
  }

  function reset() {
    state.last = null;
    renderControls();
    $('#input').value = '';
    $('#out').innerHTML = EMPTY;
  }

  $('#templates').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { state.template = b.dataset.k; reset(); }
  });
  $('#mode').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && b.dataset.m !== state.mode) { state.mode = b.dataset.m; reset(); }
  });
  $('#examples').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ex = PRESETS[state.template].examples;
    $('#input').value = b.dataset.all ? ex.join('\n') : ex[b.dataset.i];
    run();
  });
  $('#go').addEventListener('click', run);
  $('#th').addEventListener('input', () => {
    $('#thv').textContent = threshold().toFixed(2);
    if ($('#input').value.trim()) run();
  });
  $('#out').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (b) onAction(b.dataset.act);
  });
  window.addEventListener('hashchange', openFromLink);

  renderControls();
  $('#out').innerHTML = EMPTY;
  openFromLink();
})();
