import { describe, expect, it } from 'vitest';
import {
  loadPlanTexts,
  parsePlansFile,
  periodFor,
  timeZoneForCountry,
} from '@/modules/plans/limits';
import { PLAN_IDS } from '@/modules/plans/types';
import plansJson from '../../../content/plans.json';

describe('plans file and period calculation', () => {
  it('loads the five plans and rejects a missing plan or a bad number', () => {
    const valid = parsePlansFile(plansJson);
    expect(valid.plans.map((plan) => plan.id).sort()).toEqual([...PLAN_IDS].sort());
    const clone = JSON.parse(JSON.stringify(plansJson)) as {
      version: number;
      plans: Array<{ id: string; limits: Record<string, number> }>;
    };
    clone.plans = clone.plans.filter((plan) => plan.id !== 'free');
    expect(() => parsePlansFile(clone)).toThrow(/free/);
    const bad = JSON.parse(JSON.stringify(plansJson)) as {
      version: number;
      plans: Array<{ id: string; limits: Record<string, number> }>;
    };
    const first = bad.plans[0];
    if (first) first.limits.guides_per_month = 1.5;
    expect(() => parsePlansFile(bad)).toThrow(/guides_per_month/i);
    const missingKey = JSON.parse(JSON.stringify(plansJson)) as {
      version: number;
      plans: Array<{ id: string; limits: Record<string, number> }>;
    };
    if (missingKey.plans[0]) delete missingKey.plans[0].limits.storage_mb;
    expect(() => parsePlansFile(missingKey)).toThrow();
  });

  it('has names and descriptions in both languages', () => {
    const en = loadPlanTexts('en');
    const ar = loadPlanTexts('ar');
    for (const id of PLAN_IDS) {
      expect(en.plans[id].name.length).toBeGreaterThan(0);
      expect(ar.plans[id].name.length).toBeGreaterThan(0);
      expect(en.plans[id].description.length).toBeGreaterThan(0);
      expect(ar.plans[id].description.length).toBeGreaterThan(0);
    }
  });

  it('changes month and day at midnight in Asia/Amman', () => {
    const before = periodFor('month', 'Asia/Amman', new Date('2026-12-31T20:59:00.000Z'));
    expect(before.key).toBe('2026-12');
    expect(before.resetsAt.toISOString()).toBe('2026-12-31T21:00:00.000Z');
    const after = periodFor('month', 'Asia/Amman', new Date('2026-12-31T21:00:00.000Z'));
    expect(after.key).toBe('2027-01');
    expect(after.resetsAt.toISOString()).toBe('2027-01-31T21:00:00.000Z');
    const dayBefore = periodFor('day', 'Asia/Amman', new Date('2026-12-22T20:59:00.000Z'));
    expect(dayBefore.key).toBe('2026-12-22');
    expect(dayBefore.resetsAt.toISOString()).toBe('2026-12-22T21:00:00.000Z');
    const dayAfter = periodFor('day', 'Asia/Amman', new Date('2026-12-22T21:00:00.000Z'));
    expect(dayAfter.key).toBe('2026-12-23');
    expect(dayAfter.resetsAt.toISOString()).toBe('2026-12-23T21:00:00.000Z');
  });

  it('handles a 23-hour day when the clock changes in America/New_York', () => {
    const normal = periodFor('day', 'America/New_York', new Date('2026-03-07T12:00:00.000Z'));
    expect(normal.resetsAt.toISOString()).toBe('2026-03-08T05:00:00.000Z');
    const short = periodFor('day', 'America/New_York', new Date('2026-03-08T12:00:00.000Z'));
    expect(short.resetsAt.toISOString()).toBe('2026-03-09T04:00:00.000Z');
    const hours =
      (short.resetsAt.getTime() - new Date('2026-03-08T05:00:00.000Z').getTime()) / 3600000;
    expect(hours).toBe(23);
  });

  it('maps countries to sensible time zones and falls back to default or UTC', () => {
    expect(timeZoneForCountry('JO')).toBe('Asia/Amman');
    expect(timeZoneForCountry('us')).toBe('America/New_York');
    expect(timeZoneForCountry('PS')).toBe('Asia/Hebron');
    expect(timeZoneForCountry(null)).toBeTruthy();
    expect(timeZoneForCountry('ZZ')).toBeTruthy();
  });
});
