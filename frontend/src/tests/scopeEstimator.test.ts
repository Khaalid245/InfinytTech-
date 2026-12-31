import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScopeEstimate,
  PROJECT_TYPES,
  FEATURE_OPTIONS,
} from '../data/scopeEstimator.ts';
import {
  getAvailabilityStatus,
  getBookingQuarterLabel,
} from '../utils/availabilityPulse.ts';

describe('Scope Estimator Calculation', () => {
  it('returns base estimate for MVP web app with no extra features', () => {
    const result = calculateScopeEstimate('web-app', [], 'mvp');
    assert.equal(result.projectType.id, 'web-app');
    assert.equal(result.contactService, 'engineering');
    assert.equal(result.minWeeks, 4);
    assert.equal(result.maxWeeks, 6);
    assert.ok(result.recommendedStack.includes('React'));
    assert.ok(result.recommendedStack.includes('Django'));
    assert.match(result.summaryText, /Key Features: Core essentials only/);
  });

  it('increases timeline, budget, and stack when features and full-scale are selected', () => {
    const mvp = calculateScopeEstimate('ai-automation', ['auth'], 'mvp');
    const full = calculateScopeEstimate(
      'ai-automation',
      ['auth', 'payments', 'ai-assistant'],
      'full-scale'
    );

    assert.equal(full.contactService, 'ai');
    assert.ok(full.minWeeks > mvp.minWeeks);
    assert.ok(full.maxBudget > mvp.maxBudget);
    assert.ok(full.recommendedStack.includes('LLM Integration'));
    assert.ok(full.recommendedStack.includes('Stripe / Checkout'));
    assert.match(full.summaryText, /Delivery Track: Full Scale/);
  });

  it('supports every configured project type and feature option cleanly', () => {
    const allFeatures = FEATURE_OPTIONS.map((f) => f.id);
    for (const type of PROJECT_TYPES) {
      const res = calculateScopeEstimate(type.id, allFeatures, 'mvp');
      assert.ok(res.minWeeks >= 2);
      assert.ok(res.maxWeeks > res.minWeeks);
      assert.ok(res.maxBudget > res.minBudget);
      assert.equal(res.phases.length, 3);
    }
  });
});

describe('Availability Pulse Utility', () => {
  it('rolls December forward to Q1 of the upcoming year', () => {
    const dec2026 = new Date(2026, 11, 31);
    assert.equal(getBookingQuarterLabel(dec2026), 'Q1 2027');
    const status = getAvailabilityStatus(dec2026, 2);
    assert.equal(
      status.badgeText,
      'Accepting Q1 2027 Projects • 2 Studio Slots Open'
    );
  });

  it('computes the active quarter in-year', () => {
    const feb2027 = new Date(2027, 1, 15);
    assert.equal(getBookingQuarterLabel(feb2027), 'Q1 2027');
    const jul2027 = new Date(2027, 6, 10);
    assert.equal(getBookingQuarterLabel(jul2027), 'Q3 2027');
  });
});
