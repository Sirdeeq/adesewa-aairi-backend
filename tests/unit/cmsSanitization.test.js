const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeBody, bodyToHtml, allowlistedEmbed } = require('../../services/content/sanitizationService');

test('strips script nodes from Tiptap JSON', () => {
  const clean = sanitizeBody({
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] },
      { type: 'script', content: [{ type: 'text', text: 'alert(1)' }] },
    ],
  });
  const html = bodyToHtml(clean);
  assert.equal(html.includes('script'), false);
  assert.equal(html.includes('Hello'), true);
});

test('allows only YouTube and Vimeo embeds', () => {
  assert.ok(allowlistedEmbed('https://www.youtube.com/watch?v=dQw4w9wgGcQ'));
  assert.equal(allowlistedEmbed('https://example.com/watch'), null);
});
