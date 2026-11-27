import * as chrono from 'chrono-node';
import { TaskRegularExpressions } from 'Task/TaskRegularExpressions';
import { i18n } from 'i18n/i18n';
import { dateFieldLongName } from 'i18n/TaskFieldNames';

export function compareByDate(a: moment.Moment | null, b: moment.Moment | null): -1 | 0 | 1 {
    if (a !== null && b === null) {
        return -1;
    }
    if (a === null && b !== null) {
        return 1;
    }
    if (!(a !== null && b !== null)) {
        return 0;
    }

    if (a.isValid() && !b.isValid()) {
        return 1;
    } else if (!a.isValid() && b.isValid()) {
        return -1;
    }

    if (a.isAfter(b)) {
        return 1;
    } else if (a.isBefore(b)) {
        return -1;
    } else {
        return 0;
    }
}

/**
 * Returns true if {@link date} is a valid Moment whose `creationData().format` is
 * {@link TaskRegularExpressions.dateTimeFormat} (`YYYY-MM-DD HH:mm`).
 *
 * Note: This checks the creation format string rather than the hour/minute values, so it only
 * returns `true` for Moments built via {@link momentWithFormat} or strict parsing with
 * `TaskRegularExpressions.dateTimeFormat`. Moments created with other formats (such as
 * `moment('2026-10-23T14:30')` or `'YYYY-MM-DD HH:mm:ss'`) return `false`.
 */
export function hasTime(date: moment.Moment | null): boolean {
    if (!date?.isValid()) return false;
    return date.creationData()?.format === TaskRegularExpressions.dateTimeFormat;
}

/**
 * Returns the format string for {@link date}: `YYYY-MM-DD HH:mm` if {@link date} has a time,
 * or `YYYY-MM-DD` otherwise.
 */
export function getDateFormat(date: moment.Moment | null): string {
    return hasTime(date) ? TaskRegularExpressions.dateTimeFormat : TaskRegularExpressions.dateFormat;
}

/**
 * Returns true if {@link a} and {@link b} represent the same point in time (or are both null / both invalid)
 * and have the same date format (distinguishing date-only `YYYY-MM-DD` from timed `YYYY-MM-DD HH:mm` at `00:00`).
 */
export function datesAreIdentical(a: moment.Moment | null, b: moment.Moment | null): boolean {
    if (compareByDate(a, b) !== 0) {
        return false;
    }
    return getDateFormat(a) === getDateFormat(b);
}

/**
 * Formats and strictly re-parses {@link date} so that its `creationData().format` is {@link format}.
 */
export function momentWithFormat(date: Date | moment.Moment, format: string): moment.Moment {
    return window.moment(window.moment(date).format(format), format, true);
}

/**
 * If {@link sourceDate} has an explicit time component, returns a new Moment with {@link targetDate}'s
 * calendar date and {@link sourceDate}'s hour, minute, and format.
 * Otherwise returns a clone of {@link targetDate} unchanged.
 *
 * Daylight-saving transitions:
 * - If the copied time falls in a spring-forward gap on {@link targetDate} (for example, 02:30 on
 *   the spring-forward day in `America/New_York`), Moment normalizes the non-existent local time
 *   forward by one hour (to 03:30 EDT).
 * - If the copied time falls in a fall-back repeated hour on {@link targetDate} (for example, 01:30
 *   on the fall-back day in `America/New_York`), the wall-clock time (01:30) is preserved and
 *   Moment selects the first (daylight-saving, EDT) occurrence.
 */
export function preserveTime(targetDate: moment.Moment, sourceDate: moment.Moment | null): moment.Moment {
    if (!sourceDate || !hasTime(sourceDate)) {
        return targetDate.clone();
    }
    const withTime = targetDate.clone().set({
        hour: sourceDate.hour(),
        minute: sourceDate.minute(),
    });
    return momentWithFormat(withTime, getDateFormat(sourceDate));
}

/*
    MAINTENANCE NOTE on these Date functions:
        Repetitious date-related code in this file has been extracted
        out in to several parseTypedDateFor....() functions over time.

        There is some similarity between these functions, and also
        some subtle differences.

        Future refactoring to simplify them would be welcomed.

        When editing of Done date is introduced, the functions
        parseTypedDateForDisplayUsingFutureDate() and parseTypedDateForDisplay()
        may collapse in to a single case.
*/

type EditableDateFieldName = 'created' | 'start' | 'scheduled' | 'due' | 'done' | 'cancelled';

/**
 * Parse the entered value for a date field.
 * @param fieldName
 * @param typedDate - what the user has entered, such as '2023-01-23' or 'tomorrow'
 * @param forwardDate
 * @returns the text to display (the parsed date, or a translated message),
 *          and whether {@code typedDate} was valid. An empty value is valid.
 */
function parseTypedDateForDisplay(
    fieldName: EditableDateFieldName,
    typedDate: string,
    forwardDate: Date | undefined = undefined,
): { parsedDate: string; isDateValid: boolean } {
    const field = dateFieldLongName(`${fieldName}Date`);
    if (!typedDate) {
        return { parsedDate: `<i>${i18n.t('modals.editTask.dates.noDate', { field })}</i>`, isDateValid: true };
    }
    const parsed = chrono.parseDate(typedDate, forwardDate, {
        forwardDate: forwardDate != undefined,
    });
    if (parsed !== null) {
        return { parsedDate: window.moment(parsed).format('YYYY-MM-DD'), isDateValid: true };
    }
    return { parsedDate: `<i>${i18n.t('modals.editTask.dates.invalidDate', { field })}</i>`, isDateValid: false };
}

/**
 * Like {@link parseTypedDateForDisplay} but also accounts for the 'Only future dates' setting.
 * @param fieldName
 * @param typedDate - what the user has entered, such as '2023-01-23' or 'tomorrow'
 * @param forwardOnly
 * @returns the text to display, and whether {@code typedDate} was valid.
 *          Use {@code isDateValid} rather than looking for words in the text, which is translated.
 */
export function parseTypedDateForEditing(
    fieldName: EditableDateFieldName,
    typedDate: string,
    forwardOnly: boolean,
): { parsedDate: string; isDateValid: boolean } {
    return parseTypedDateForDisplay(fieldName, typedDate, forwardOnly ? new Date() : undefined);
}

/**
 * Like {@link parseTypedDateForEditing}, but only returns the text to display.
 * @param fieldName
 * @param typedDate - what the user has entered, such as '2023-01-23' or 'tomorrow'
 * @param forwardOnly
 * @returns the parsed date string, or a translated message if there is no date or it is invalid.
 */
export function parseTypedDateForDisplayUsingFutureDate(
    fieldName: EditableDateFieldName,
    typedDate: string,
    forwardOnly: boolean,
): string {
    return parseTypedDateForEditing(fieldName, typedDate, forwardOnly).parsedDate;
}

/**
 * Read the entered value for a date field, and return the value to be saved in the edited task.
 * @param typedDate - what the user has entered, such as '2023-01-23' or 'tomorrow'
 * @param forwardDate
 */
export function parseTypedDateForSaving(typedDate: string, forwardDate: boolean): moment.Moment | null {
    let date: moment.Moment | null = null;
    const parsedDate = chrono.parseDate(typedDate, new Date(), { forwardDate });
    if (parsedDate !== null) {
        date = window.moment(parsedDate);
    }
    return date;
}
