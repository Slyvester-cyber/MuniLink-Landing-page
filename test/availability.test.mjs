import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('before intake opens, no action promises a request or submission', () => {
  const actions = [...html.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/g)];
  assert.ok(actions.length > 0);
  for (const [, , label] of actions) assert.doesNotMatch(label, /request an AI audit|book an audit|submit/i);
  assert.match(html, /id="contact"[^>]*>[\s\S]*?Audit requests are not open yet[\s\S]*?<\/section>/i);
});

test('the preparation dialog gives actionable prompts without collecting data', () => {
  const dialog = html.match(/<dialog\b[\s\S]*?<\/dialog>/)?.[0];
  assert.match(html, /data-open-dialog>[^<]*prepare/i);
  assert.match(dialog, /who/i);
  assert.match(dialog, /how long/i);
  assert.doesNotMatch(dialog, /<(form|input|textarea)\b|approved contact destination/i);
});
