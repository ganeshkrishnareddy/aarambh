import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../engine/questions';
import { STRINGS } from './strings';
import { translate } from '.';

describe('translations', () => {
  it('every row has all 10 languages, none blank', () => {
    for (const [k, row] of Object.entries(STRINGS)) {
      expect(row, k).toHaveLength(10);
      row.forEach((s) => expect(s.trim(), k).not.toBe(''));
    }
  });
  it('every eligibility question, help, option and hint is translated', () => {
    const missing: string[] = [];
    for (const q of QUESTIONS) {
      for (const s of [q.text, q.help, ...(q.options ?? []).flatMap((o) => [o.label, o.hint])]) {
        if (s && !STRINGS[s] && !/^(SC|ST|OBC \/ BC|EWS)$/.test(s)) missing.push(s);
      }
    }
    expect(missing).toEqual([]);
  });
  it('keeps {n} placeholders and falls back to English', () => {
    for (const [k, row] of Object.entries(STRINGS)) if (k.includes('{n}')) row.forEach((s) => expect(s, k).toContain('{n}'));
    expect(translate('te', 'Question {n}', 3)).toBe('ప్రశ్న 3');
    expect(translate('hi', 'Not in the dictionary')).toBe('Not in the dictionary');
  });
});
