import { describe, expect, it } from 'vitest';
import { daysUntil, DEADLINES, toIcs } from './deadlines';

describe('deadlines', () => {
  it('has unique ids, valid dates and https links', () => {
    expect(new Set(DEADLINES.map((d) => d.id)).size).toBe(DEADLINES.length);
    for (const d of DEADLINES) {
      expect(Number.isNaN(Date.parse(d.date)), d.id).toBe(false);
      if (d.end) expect(d.end >= d.date, d.id).toBe(true);
      expect(d.url.startsWith('https://'), d.id).toBe(true);
    }
  });
  it('builds a valid calendar with two alarms per event', () => {
    const ics = toIcs(DEADLINES);
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(DEADLINES.length);
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(DEADLINES.length * 2);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270120\r\nDTEND;VALUE=DATE:20270129');
    expect(ics).toContain('(expected – not announced)');
  });
  it('counts days in local calendar days', () => {
    expect(daysUntil('2026-12-31', new Date(2026, 11, 16, 23, 30))).toBe(15);
    expect(daysUntil('2026-12-16', new Date(2026, 11, 16, 8))).toBe(0);
  });
});
