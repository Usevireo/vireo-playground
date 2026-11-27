/*
 * Vireo Playground: everything in one import.
 *
 *   const vireo = require('vireo-playground');
 *   vireo.decide(text, vireo.PRESETS.support.fields);
 */
'use strict';

const engine = require('./vireo-decide.js');
const schema = require('./schema.js');
const share = require('./share.js');

module.exports = {
  ...engine,
  validateFields: schema.validateFields,
  normalizeFields: schema.normalizeFields,
  encodeShare: share.encodeShare,
  decodeShare: share.decodeShare,
  shareUrl: share.shareUrl,
};
