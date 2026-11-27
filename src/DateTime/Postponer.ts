import { getSettings } from 'Config/Settings';
import { Task } from 'Task/Task';
import { DateFallback } from 'DateTime/DateFallback';
import { TasksDate } from 'DateTime/TasksDate';
import type { AllTaskDateFields, HappensDate } from 'DateTime/DateFieldTypes';
import { i18n } from 'i18n/i18n';
import { dateFieldLongName, dateFieldShortName, durationText } from 'i18n/TaskFieldNames';

export function shouldShowPostponeButton(task: Task) {
    // don't postpone if any invalid dates
    for (const dateField of Task.allDateFields()) {
        const taskElement = task[dateField] as Moment;
        if (taskElement && !taskElement.isValid()) {
            return false;
        }
    }

    // require a valid date to postpone
    const dateFieldToPostpone = getDateFieldToPostpone(task);
    const hasAValidDateToPostpone = dateFieldToPostpone !== null && !!task[dateFieldToPostpone]?.isValid();

    // only postpone not done tasks
    return !task.isDone && hasAValidDateToPostpone;
}

/**
 * Gets a {@link HappensDate} field from a {@link Task} according to the configured
 * `postpone.dateField` setting (default: due > scheduled > start).
 * If none of the configured date fields are present on the task, null is returned.
 *
 * @param task
 */
export function getDateFieldToPostpone(task: Task): HappensDate | null {
    const candidateFields = getSettings()
        .postpone.dateField.split('-')
        .map((value) => value + 'Date') as HappensDate[];
    for (const field of candidateFields) {
        if (task[field]) {
            return field;
        }
    }

    return null;
}

/**
 * Postpone a date value in a task a certain number of increments from the field's current date.
 * @param task
 * @param dateFieldToPostpone - The field whose value is to be postponed
 * @param timeUnit - the increment to postpone by (day, week, month....)
 * @param amount - the number of timeUnits to increment by.
 *
 * @see createFixedDateTask
 * @see createTaskWithDateRemoved
 */
export function createPostponedTask(
    task: Task,
    dateFieldToPostpone: HappensDate,
    timeUnit: moment.unitOfTime.DurationConstructor,
    amount: number,
) {
    const dateToPostpone = task[dateFieldToPostpone];
    return createPostponedTaskFromDate(dateToPostpone, task, dateFieldToPostpone, timeUnit, amount);
}

/**
 * Set a date value in a task a certain number of increments from today's date.
 * @param task
 * @param dateFieldToPostpone - The field whose value is to be postponed
 * @param timeUnit - the increment to postpone by (day, week, month....)
 * @param amount - the number of timeUnits to increment by.
 *
 * @see createPostponedTask
 * @see createTaskWithDateRemoved
 */
export function createFixedDateTask(
    task: Task,
    dateFieldToPostpone: HappensDate,
    timeUnit: moment.unitOfTime.DurationConstructor,
    amount: number,
) {
    const dateToPostpone = window.moment();
    return createPostponedTaskFromDate(dateToPostpone, task, dateFieldToPostpone, timeUnit, amount);
}

/**
 * Remove a date value from a task.
 * @param task
 * @param dateFieldToPostpone - The field whose value is to be removed
 * @param _timeUnit - unused
 * @param _amount - unused
 *
 * @see createPostponedTask
 * @see createFixedDateTask
 */
export function createTaskWithDateRemoved(
    task: Task,
    dateFieldToPostpone: HappensDate,
    _timeUnit: moment.unitOfTime.DurationConstructor,
    _amount: number,
) {
    return createTaskFromDate(task, dateFieldToPostpone, null);
}

function createPostponedTaskFromDate(
    dateToPostpone: moment.Moment | null,
    task: Task,
    dateFieldToPostpone: HappensDate,
    timeUnit: moment.unitOfTime.DurationConstructor,
    amount: number,
): { postponedDate: moment.Moment | null; postponedTask: Task } {
    const postponedDate = new TasksDate(dateToPostpone).postpone(timeUnit, amount);
    return createTaskFromDate(task, dateFieldToPostpone, postponedDate);
}

function createTaskFromDate(task: Task, dateFieldToPostpone: HappensDate, postponedDate: moment.Moment | null) {
    const postponedTask = DateFallback.removeInferredStatusIfNeeded(task, [
        new Task({
            ...task,
            [dateFieldToPostpone]: postponedDate,
        }),
    ])[0];
    return { postponedDate, postponedTask };
}

export function postponementSuccessMessage(postponedDate: Moment | null, dateFieldToPostpone: HappensDate) {
    // 'field' is the property name, such as 'dueDate', as in the original English text.
    // 'fieldName' is the translated name, such as 'due date', for use in other languages.
    const fieldNames = { field: dateFieldToPostpone, fieldName: dateFieldLongName(dateFieldToPostpone) };
    // TODO all logic for invalid dates
    if (postponedDate) {
        const postponedDateString = postponedDate?.format('DD MMM YYYY');
        return i18n.t('notices.postpone.dateChanged', { ...fieldNames, date: postponedDateString });
    } else {
        return i18n.t('notices.postpone.dateRemoved', fieldNames);
    }
}

export function postponeButtonTitle(task: Task, amount: number, timeUnit: moment.unitOfTime.DurationConstructor) {
    const buttonText = postponeMenuItemTitle(task, amount, timeUnit);
    return i18n.t('menus.postpone.buttonTooltip', { title: buttonText });
}

/**
 * Get the menu text to use when changing a task date relative to its current value.
 * @param task
 * @param amount - the number of timeUnits to increment by.
 * @param timeUnit - the increment to postpone by (day, week, month....)
 *
 * @see fixedDateMenuItemTitle
 */
export function postponeMenuItemTitle(task: Task, amount: number, timeUnit: moment.unitOfTime.DurationConstructor) {
    const updatedDateType = getDateFieldToPostpone(task)!;
    const dateToUpdate = task[updatedDateType] as Moment;
    return postponeMenuItemTitleFromDate(updatedDateType, dateToUpdate, amount, timeUnit);
}

/**
 * Get the menu text to use when changing a task date relative to today's date.
 * @param task
 * @param amount - the number of timeUnits to increment by.
 * @param timeUnit - the increment to postpone by (day, week, month....)
 *
 * @see postponeMenuItemTitle
 */
export function fixedDateMenuItemTitle(task: Task, amount: number, timeUnit: moment.unitOfTime.DurationConstructor) {
    const updatedDateType = getDateFieldToPostpone(task)!;
    const dateToUpdate = window.moment().startOf('day');
    return postponeMenuItemTitleFromDate(updatedDateType, dateToUpdate, amount, timeUnit);
}

/**
 * Get the menu text to use when removing a date.
 * @param task
 * @param _amount - unused.
 * @param _timeUnit - unused
 *
 * @see postponeMenuItemTitle
 */
export function removeDateMenuItemTitle(task: Task, _amount: number, _timeUnit: moment.unitOfTime.DurationConstructor) {
    const updatedDateType = getDateFieldToPostpone(task)!;
    return removeDateMenuItemTitleForField(updatedDateType, task);
}

export function removeDateMenuItemTitleForField(updatedDateType: AllTaskDateFields, task: Task) {
    if (updatedDateType === 'scheduledDate' && task.scheduledDateIsInferred) {
        return i18n.t('menus.dates.cannotRemoveInferredScheduledDate');
    } else {
        return i18n.t('menus.dates.remove', { field: dateFieldLongName(updatedDateType) });
    }
}

export function postponeMenuItemTitleFromDate(
    updatedDateType: AllTaskDateFields,
    dateToUpdate: moment.Moment,
    amount: number,
    timeUnit: moment.unitOfTime.DurationConstructor,
) {
    const postponedDate = new TasksDate(dateToUpdate).postpone(timeUnit, amount);
    const formattedNewDate = postponedDate.format('ddd Do MMM');
    const isSingleDay = String(timeUnit) === 'day';

    if (dateToUpdate.isSameOrBefore(window.moment(), 'day')) {
        const field = dateFieldShortName(updatedDateType);
        const options = { field, date: formattedNewDate };
        if (amount === 0) {
            return i18n.t('menus.dates.relativeToToday.today', options);
        }
        if (amount === 1 && isSingleDay) {
            return i18n.t('menus.dates.relativeToToday.tomorrow', options);
        }
        if (amount === -1 && isSingleDay) {
            return i18n.t('menus.dates.relativeToToday.yesterday', options);
        }
        return amount > 0
            ? i18n.t('menus.dates.relativeToToday.inFuture', {
                  ...options,
                  duration: durationText(amount, timeUnit, 'forward'),
              })
            : i18n.t('menus.dates.relativeToToday.inPast', {
                  ...options,
                  duration: durationText(amount, timeUnit, 'backward'),
              });
    }

    const options = { field: dateFieldLongName(updatedDateType), date: formattedNewDate };
    if (amount >= 0) {
        return i18n.t('menus.dates.postpone', { ...options, duration: durationText(amount, timeUnit, 'forward') });
    } else {
        return i18n.t('menus.dates.backdate', { ...options, duration: durationText(amount, timeUnit, 'backward') });
    }
}
