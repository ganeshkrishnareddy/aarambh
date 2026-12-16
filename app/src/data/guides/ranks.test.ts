import { describe, expect, it } from 'vitest';
import { estimateFromSource, estimateTable, RANK_EXAMS, type TableExam } from './ranks';

const table = (id: string) => RANK_EXAMS.find((e) => e.id === id) as TableExam;

describe('rank tables', () => {
  it('every source is monotonic: more marks never gives a worse rank', () => {
    for (const e of RANK_EXAMS) if (e.method === 'table') for (const s of e.sources) {
      const pts = [...s.points].sort((a, b) => b[0] - a[0]);
      for (let i = 1; i < pts.length; i++) expect(pts[i][1], `${s.label} at ${pts[i][0]}`).toBeGreaterThanOrEqual(pts[i - 1][1]);
    }
  });
  it('hits published points exactly and interpolates between them', () => {
    const pw = table('neet-ug').sources[0];
    expect(estimateFromSource(pw, 600).rank).toBe(1386);
    const mid = estimateFromSource(pw, 590).rank!;
    expect(mid).toBeGreaterThan(1386); expect(mid).toBeLessThan(3200);
  });
  it('reports bounds outside the published range', () => {
    const pw = table('neet-ug').sources[0];
    expect(estimateFromSource(pw, 200)).toMatchObject({ rank: null, bound: 'worse-than', edge: 335000 });
    expect(estimateFromSource(pw, 700).rank).toBe(1);
  });
  it('NEET sources agree where they overlap; TG EAPCET sources do not', () => {
    expect(estimateTable(table('neet-ug'), 528).agree).toBe(true);
    expect(estimateTable(table('ts-eapcet'), 80).agree).toBe(false);
  });
});
