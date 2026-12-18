import { describe, expect, it } from 'vitest';
import { semanticFixSimilarity } from '@/modules/fixes/find';
import {
  FIX_SAME_MODEL_SIMILARITY,
  FIX_SAME_TYPE_SIMILARITY,
} from '@/modules/fixes/types';

describe('fix library meaning match keeps negated faults as faults', () => {
  it('matches a fault described with "not" to the same negated fault', () => {
    expect(
      semanticFixSimilarity(
        'The kitchen sink is not draining.',
        'kitchen sink\nkitchen sink not draining',
      ),
    ).toBeGreaterThanOrEqual(FIX_SAME_MODEL_SIMILARITY);
  });

  it('matches an Arabic fault described with لا to the same negated fault', () => {
    expect(
      semanticFixSimilarity('المغسلة لا تصرف الماء.', 'مغسلة\nمغسلة لا تصرف الماء'),
    ).toBeGreaterThanOrEqual(FIX_SAME_MODEL_SIMILARITY);
  });

  it('never matches "not leaking" to a leaking fix', () => {
    expect(
      semanticFixSimilarity(
        'The kitchen mixer tap is not leaking. The handle is stiff and hard to turn.',
        'kitchen mixer tap\nkitchen mixer tap leaking at the spout base',
      ),
    ).toBeLessThan(FIX_SAME_MODEL_SIMILARITY);
  });

  it('never matches an Arabic "لا تسرب" to a leaking fix', () => {
    expect(
      semanticFixSimilarity(
        'حنفية المطبخ لا تسرب الماء لكن المقبض قاس.',
        'حنفية مطبخ\nتسرب الماء من قاعدة حنفية المطبخ',
      ),
    ).toBeLessThan(FIX_SAME_MODEL_SIMILARITY);
  });

  it('ends the negation at "and", so a stiff handle still counts as the fault', () => {
    expect(
      semanticFixSimilarity(
        'The tap is not leaking and the handle is stiff.',
        'kitchen tap handle stiff',
      ),
    ).toBeGreaterThanOrEqual(FIX_SAME_MODEL_SIMILARITY);
  });

  it('does not treat "not draining" as the same fault as "draining slowly"', () => {
    const score = semanticFixSimilarity(
      'The sink is not draining.',
      'sink\nthe sink is draining slowly',
    );
    expect(score).toBeLessThan(FIX_SAME_MODEL_SIMILARITY);
    expect(score).toBeLessThan(FIX_SAME_TYPE_SIMILARITY);
  });
});
