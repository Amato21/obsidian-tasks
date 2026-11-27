import type { AllTaskDateFields } from 'DateTime/DateFieldTypes';
import { Priority } from 'Task/Priority';
import { i18n } from 'i18n/i18n';

/*
 * Translated names of task fields, for display in the user interface.
 *
 * The translation keys are written out in full, rather than built from the field names,
 * so that 'yarn extract-i18n' can find them.
 */

/**
 * The short, capitalised name of a date field, such as 'Due' for 'dueDate'.
 *
 * Used as the label in the Edit Task modal, and at the start of date menu items,
 * such as 'Due tomorrow, on ...'.
 */
export function dateFieldShortName(field: AllTaskDateFields): string {
    switch (field) {
        case 'createdDate':
            return i18n.t('dateFields.short.created');
        case 'startDate':
            return i18n.t('dateFields.short.start');
        case 'scheduledDate':
            return i18n.t('dateFields.short.scheduled');
        case 'dueDate':
            return i18n.t('dateFields.short.due');
        case 'doneDate':
            return i18n.t('dateFields.short.done');
        case 'cancelledDate':
            return i18n.t('dateFields.short.cancelled');
    }
}

/**
 * The name of a date field for use in the middle of a sentence, such as 'due date' for 'dueDate'.
 */
export function dateFieldLongName(field: AllTaskDateFields): string {
    switch (field) {
        case 'createdDate':
            return i18n.t('dateFields.long.created');
        case 'startDate':
            return i18n.t('dateFields.long.start');
        case 'scheduledDate':
            return i18n.t('dateFields.long.scheduled');
        case 'dueDate':
            return i18n.t('dateFields.long.due');
        case 'doneDate':
            return i18n.t('dateFields.long.done');
        case 'cancelledDate':
            return i18n.t('dateFields.long.cancelled');
    }
}

/**
 * The display name of a priority, such as 'Normal' for {@link Priority.None}.
 *
 * Do not use this in command ids or saved data: it changes with the user's language.
 */
export function priorityDisplayName(priority: Priority): string {
    switch (priority) {
        case Priority.Highest:
            return i18n.t('priorities.highest');
        case Priority.High:
            return i18n.t('priorities.high');
        case Priority.Medium:
            return i18n.t('priorities.medium');
        case Priority.None:
            return i18n.t('priorities.normal');
        case Priority.Low:
            return i18n.t('priorities.low');
        case Priority.Lowest:
            return i18n.t('priorities.lowest');
    }
}

type DurationDirection = 'forward' | 'backward';

/**
 * A duration such as 'a day', '2 weeks' or '1 month'.
 *
 * In English, forward durations use the article for a single unit ('in a week'),
 * and backward durations use the number ('1 week ago'), to match the original wording.
 *
 * @param amount - the number of units; the sign is ignored.
 * @param timeUnit - for example 'day', 'days', 'week' or 'months'.
 * @param direction - whether the duration is being added to or subtracted from a date.
 */
export function durationText(
    amount: number,
    timeUnit: moment.unitOfTime.DurationConstructor,
    direction: DurationDirection,
): string {
    const count = Math.abs(amount);
    const unit = String(timeUnit).replace(/s$/, '');
    const forward = direction === 'forward';
    switch (unit) {
        case 'day':
            return forward ? i18n.t('durations.forward.day', { count }) : i18n.t('durations.backward.day', { count });
        case 'week':
            return forward ? i18n.t('durations.forward.week', { count }) : i18n.t('durations.backward.week', { count });
        case 'month':
            return forward
                ? i18n.t('durations.forward.month', { count })
                : i18n.t('durations.backward.month', { count });
        case 'year':
            return forward ? i18n.t('durations.forward.year', { count }) : i18n.t('durations.backward.year', { count });
        default: {
            // Units that are not used by Tasks' menus: fall back on the untranslated text.
            const amountOrArticle = count === 1 && forward ? 'a' : count;
            return `${amountOrArticle} ${timeUnit}`;
        }
    }
}
