import { SFDate, SFTime } from 'bh-sf-test-automation';

/**
 * Demo 04 — Date / Time helpers (no org required).
 *
 * The framework ships three classes that mirror Apex:
 *   - `SFDate`     — date only (no timezone)
 *   - `SFTime`     — time only (no timezone)
 *   - `SFDateTime` — date + time + timezone
 *
 * All are immutable: every `addDays(...)`, `plus({...})` returns a NEW object.
 *
 * This spec does NO Salesforce I/O. It's the fastest way to sanity-check that
 * your install + WDIO + ts-node pipeline is healthy.
 */
describe('Demo 04 — Date / Time helpers', () => {
    it('builds an SFDate and does arithmetic on it', () => {
        const start = new SFDate(2026, 5, 27);            // 27 May 2026 (months are 1-indexed)
        const twoMonthsLater = start.addMonths(2);
        const aWeekBefore = start.addWeeks(-1);

        expect(start.toJSON()).toBe('2026-05-27');
        expect(twoMonthsLater.toJSON()).toBe('2026-07-27');
        expect(aWeekBefore.toJSON()).toBe('2026-05-20');

        // Immutable: `start` itself didn't change.
        expect(start.toJSON()).toBe('2026-05-27');
    });

    it('measures days between two SFDates', () => {
        const start = new SFDate(2026, 1, 1);
        const end = new SFDate(2026, 2, 1);

        // Apex-style: `a.daysBetween(b)` returns `b - a`.
        expect(start.daysBetween(end)).toBe(31);
    });

    it('builds an SFTime and rounds it down to the start of the hour', () => {
        const meeting = new SFTime(14, 35, 0);
        const startOfHour = meeting.toStartOfHour();

        expect(meeting.toJSON()).toBe('14:35:00.000Z');
        expect(startOfHour.toJSON()).toBe('14:00:00.000Z');
    });
});
