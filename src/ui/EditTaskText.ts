import type { EditModalField } from 'Config/EditModalShowSettings';
import { i18n } from 'i18n/i18n';

/*
 * Translated text for the Svelte components of the Edit Task modal and its Options modal.
 *
 * The i18n.t() calls are kept in this TypeScript file, rather than in the .svelte files,
 * so that 'yarn extract-i18n' can find the translation keys.
 */

/**
 * The text shown in the Edit Task modal.
 *
 * This is a function, not a constant, because translations are only available once the plugin has loaded.
 */
export function editTaskText() {
    return {
        description: i18n.t('modals.editTask.description.label'),
        descriptionPlaceholder: i18n.t('modals.editTask.description.placeholder'),
        priority: i18n.t('modals.editTask.priority.label'),
        recurs: i18n.t('modals.editTask.recurrence.label'),
        recurrencePlaceholder: i18n.t('modals.editTask.recurrence.placeholder'),
        datePlaceholder: i18n.t('modals.editTask.dates.placeholder'),
        onlyFutureDates: i18n.t('modals.editTask.dates.onlyFutureDates'),
        status: i18n.t('modals.editTask.status.label'),
        beforeThis: i18n.t('modals.editTask.dependencies.beforeThis.label'),
        beforeThisPlaceholder: i18n.t('modals.editTask.dependencies.beforeThis.placeholder'),
        afterThis: i18n.t('modals.editTask.dependencies.afterThis.label'),
        afterThisPlaceholder: i18n.t('modals.editTask.dependencies.afterThis.placeholder'),
        dependenciesDisabled: i18n.t('modals.editTask.dependencies.disabledWhenNoTasks'),
        dependencySearchPlaceholder: i18n.t('modals.editTask.dependencies.searchPlaceholder'),
        apply: i18n.t('common.apply'),
        cancel: i18n.t('common.cancel'),
    };
}

/**
 * The labels for the priority options in the Edit Task modal, keyed by the editor's priority values.
 */
export function priorityOptionLabels() {
    return {
        lowest: i18n.t('priorities.lowest'),
        low: i18n.t('priorities.low'),
        none: i18n.t('priorities.normal'),
        medium: i18n.t('priorities.medium'),
        high: i18n.t('priorities.high'),
        highest: i18n.t('priorities.highest'),
    };
}

/**
 * Split a label into the text before its access key, the access key itself, and the text after it,
 * so that the access key can be underlined.
 *
 * If a translated label does not contain the access key, the key is shown after the label, in brackets.
 */
export function splitLabelAtAccessKey(label: string, accessKey: string) {
    const index = label.toLowerCase().indexOf(accessKey.toLowerCase());
    if (index === -1) {
        return { before: `${label} (`, key: accessKey.toLowerCase(), after: ')' };
    }
    return {
        before: label.substring(0, index),
        key: label.substring(index, index + 1),
        after: label.substring(index + 1),
    };
}

/**
 * The text shown in the Options modal, where users hide and reorder the Edit Task modal's fields.
 */
export function editTaskOptionsText() {
    return {
        dragToRearrangeGroup: i18n.t('modals.editTaskOptions.dragToRearrangeGroup'),
        dragToRearrange: i18n.t('modals.editTaskOptions.dragToRearrange'),
        resetOrder: i18n.t('modals.editTaskOptions.resetOrder'),
        apply: i18n.t('common.apply'),
        cancel: i18n.t('common.cancel'),
    };
}

/**
 * The display name of a field in the Options modal, such as 'Before this' for 'before_this'.
 */
export function editModalFieldName(field: EditModalField): string {
    switch (field) {
        case 'priority':
            return i18n.t('taskFields.priority');
        case 'recurrence':
            return i18n.t('taskFields.recurrence');
        case 'due':
            return i18n.t('taskFields.due');
        case 'scheduled':
            return i18n.t('taskFields.scheduled');
        case 'start':
            return i18n.t('taskFields.start');
        case 'before_this':
            return i18n.t('taskFields.beforeThis');
        case 'after_this':
            return i18n.t('taskFields.afterThis');
        case 'status':
            return i18n.t('taskFields.status');
        case 'created':
            return i18n.t('taskFields.created');
        case 'done':
            return i18n.t('taskFields.done');
        case 'cancelled':
            return i18n.t('taskFields.cancelled');
    }
}
