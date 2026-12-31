import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONCIERGE_QUICK_QUESTIONS,
  getConciergeAiReply,
} from '../utils/conciergeAi.ts';

describe('Concierge Simple AI Helper', () => {
  it('provides non-empty quick questions', () => {
    assert.equal(CONCIERGE_QUICK_QUESTIONS.length, 3);
    for (const q of CONCIERGE_QUICK_QUESTIONS) {
      assert.ok(q.length > 0);
    }
  });

  it('answers MVP timeline questions with scope suggestion', () => {
    const res = getConciergeAiReply('How fast can we launch an MVP?');
    assert.match(res.answer, /4–8 weeks/i);
    assert.equal(res.suggestedAction, 'scope');
  });

  it('answers AI and Mobile questions accurately', () => {
    const res = getConciergeAiReply('Do you build AI & Mobile apps?');
    assert.match(res.answer, /Mobile Apps/i);
    assert.match(res.answer, /AI/i);
  });

  it('handles unknown or empty input gracefully with WhatsApp handoff', () => {
    const emptyRes = getConciergeAiReply('   ');
    assert.equal(emptyRes.suggestedAction, 'whatsapp');

    const unknownRes = getConciergeAiReply('Can we partner in Dubai?');
    assert.equal(unknownRes.suggestedAction, 'whatsapp');
    assert.match(unknownRes.answer, /WhatsApp/i);
  });
});
