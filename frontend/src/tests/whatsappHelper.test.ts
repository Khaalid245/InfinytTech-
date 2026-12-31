import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  WHATSAPP_QUICK_TOPICS,
} from '../utils/whatsappHelper.ts';

describe('WhatsApp Concierge Helper', () => {
  it('returns null when number is missing or too short', () => {
    assert.equal(buildWhatsAppUrl(undefined), null);
    assert.equal(buildWhatsAppUrl(''), null);
    assert.equal(buildWhatsAppUrl('12345'), null);
  });

  it('normalizes formatted phone numbers into a wa.me URL', () => {
    assert.equal(
      buildWhatsAppUrl('+971 50 123 4567'),
      'https://wa.me/971501234567'
    );
  });

  it('appends URL-encoded prefilled message when provided', () => {
    const url = buildWhatsAppUrl('+971-50-123-4567', 'Hello InfinytTech!');
    assert.equal(
      url,
      'https://wa.me/971501234567?text=Hello%20InfinytTech!'
    );
  });

  it('provides non-empty quick topics for the concierge card', () => {
    assert.ok(WHATSAPP_QUICK_TOPICS.length >= 3);
    for (const topic of WHATSAPP_QUICK_TOPICS) {
      assert.ok(topic.label.length > 0);
      assert.ok(topic.message.length > 0);
    }
  });
});
