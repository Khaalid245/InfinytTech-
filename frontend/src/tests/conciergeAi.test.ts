import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONCIERGE_QUICK_QUESTIONS,
  getConciergeAiReply,
} from '../utils/conciergeAi.ts';

describe('Concierge Simple AI Helper', () => {
  it('provides non-empty quick questions', () => {
    assert.equal(CONCIERGE_QUICK_QUESTIONS.length, 4);
    for (const q of CONCIERGE_QUICK_QUESTIONS) {
      assert.ok(q.length > 0);
    }
  });

  it('answers MVP timeline questions with scope suggestion', () => {
    const res = getConciergeAiReply('How fast can we launch an MVP?');
    assert.match(res.answer, /4–8 weeks/i);
    assert.equal(res.suggestedAction, 'scope');
  });

  it('grounds portfolio answers in live CMS project titles when provided', () => {
    const res = getConciergeAiReply('Can I see your recent work?', {
      projectTitles: ['N3LEFA – Online Pharmacy & Store', 'FinTech Gateway'],
    });
    assert.match(res.answer, /N3LEFA/);
    assert.equal(res.suggestedAction, 'work');
  });

  it('grounds service overview in live CMS services when provided', () => {
    const res = getConciergeAiReply('What does InfinytTech offer?', {
      serviceNames: ['Cloud Architecture', 'AI Engineering'],
    });
    assert.match(res.answer, /Cloud Architecture/);
    assert.equal(res.suggestedAction, 'scope');
  });

  it('generates architecture & timeline recommendations for custom project ideas', () => {
    const res = getConciergeAiReply(
      'I want to build a pharmacy store with online payments and admin dashboard'
    );
    assert.equal(res.suggestedAction, 'scope');
    assert.ok(res.timelineLabel);
    assert.ok(res.recommendedStack && res.recommendedStack.length > 0);
    assert.match(res.answer, /E-Commerce Store/i);
  });

  it('handles unknown or empty input gracefully with WhatsApp handoff', () => {
    const emptyRes = getConciergeAiReply('   ');
    assert.equal(emptyRes.suggestedAction, 'whatsapp');

    const weatherRes = getConciergeAiReply('What is the weather today?');
    assert.equal(weatherRes.suggestedAction, 'whatsapp');
    assert.match(weatherRes.answer, /WhatsApp/i);

    const unknownRes = getConciergeAiReply('Can we partner in Dubai?');
    assert.equal(unknownRes.suggestedAction, 'whatsapp');
    assert.match(unknownRes.answer, /WhatsApp/i);
  });
});
