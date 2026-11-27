import moment from 'moment';
import i18next from 'i18next';
import { resetSettings } from 'Config/Settings';
import {
    postponeButtonTitle,
    postponeMenuItemTitle,
    postponeMenuItemTitleFromDate,
    postponementSuccessMessage,
    removeDateMenuItemTitle,
} from 'DateTime/Postponer';
import { Priority } from 'Task/Priority';
import { Status } from 'Statuses/Status';
import { SetPriority, ShiftPriority } from 'ui/EditInstructions/PriorityInstructions';
import { SetStatus } from 'ui/EditInstructions/StatusInstructions';
import { editModalFieldName, splitLabelAtAccessKey } from 'ui/EditTaskText';
import { durationText } from 'i18n/TaskFieldNames';
import { parseTypedDateForEditing } from 'DateTime/DateTools';
import { EditableTask } from 'ui/EditableTask';
import { TaskBuilder } from '../TestingTools/TaskBuilder';

window.moment = moment;

const today = '2023-12-03';
const tomorrow = '2023-12-04';

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(today));
});

afterEach(async () => {
    vi.useRealTimers();
    resetSettings();
    await i18next.changeLanguage('en');
});

describe('durationText', () => {
    it('should keep the original English wording', () => {
        expect(durationText(1, 'day', 'forward')).toEqual('a day');
        expect(durationText(1, 'week', 'forward')).toEqual('a week');
        expect(durationText(-1, 'week', 'backward')).toEqual('1 week');
        expect(durationText(0, 'days', 'forward')).toEqual('0 days');
        expect(durationText(3, 'weeks', 'forward')).toEqual('3 weeks');
        expect(durationText(-2, 'months', 'backward')).toEqual('2 months');
    });

    it('should fall back on untranslated text for units not used in menus', () => {
        expect(durationText(1, 'hour', 'forward')).toEqual('a hour');
        expect(durationText(2, 'hours', 'forward')).toEqual('2 hours');
    });
});

describe('English menu text is unchanged', () => {
    it('should describe past dates relative to today', () => {
        const dateToUpdate = moment(today);
        expect(postponeMenuItemTitleFromDate('doneDate', dateToUpdate, -1, 'day')).toEqual(
            'Done yesterday, on Sat 2nd Dec',
        );
        expect(postponeMenuItemTitleFromDate('doneDate', dateToUpdate, -2, 'days')).toEqual(
            'Done 2 days ago, on Fri 1st Dec',
        );
        expect(postponeMenuItemTitleFromDate('doneDate', dateToUpdate, -1, 'week')).toEqual(
            'Done 1 week ago, on Sun 26th Nov',
        );
        expect(postponeMenuItemTitleFromDate('dueDate', dateToUpdate, 1, 'week')).toEqual(
            'Due in a week, on Sun 10th Dec',
        );
    });

    it('should describe backdating a future date', () => {
        const dateToUpdate = moment(tomorrow);
        expect(postponeMenuItemTitleFromDate('createdDate', dateToUpdate, -1, 'day')).toEqual(
            'Backdate created date by 1 day, to Sun 3rd Dec',
        );
    });

    it('should name priorities and statuses as before', () => {
        expect(new SetPriority(Priority.None).instructionDisplayName()).toEqual('Change Priority to: Normal');
        expect(new SetPriority(Priority.None).commandId()).toEqual('set-priority-to-normal');
        expect(new ShiftPriority('increase').instructionDisplayName()).toEqual('Increase Priority');
        expect(new SetStatus(Status.DONE).instructionDisplayName()).toEqual('Change status to: [x] Done');
    });

    it('should name the fields in the Options modal as before', () => {
        expect(editModalFieldName('before_this')).toEqual('Before this');
        expect(editModalFieldName('due')).toEqual('Due');
    });
});

describe('French translations', () => {
    beforeEach(async () => {
        await i18next.changeLanguage('fr');
    });

    it('should translate the postpone button and menu', () => {
        const task = new TaskBuilder().dueDate(today).build();
        // Dates are formatted by moment, whose locale is set by Obsidian, so they stay in English here.
        expect(postponeButtonTitle(task, 1, 'day')).toEqual(
            "ℹ️ Échéance demain, le Mon 4th Dec (clic droit pour plus d'options)",
        );
        expect(postponeMenuItemTitle(task, 2, 'days')).toEqual('Échéance dans 2 jours, le Tue 5th Dec');
        expect(removeDateMenuItemTitle(task, 1, 'day')).toEqual("Supprimer la date d'échéance");
    });

    it('should translate postponing a future date', () => {
        const task = new TaskBuilder().startDate(tomorrow).build();
        expect(postponeMenuItemTitle(task, 1, 'day')).toEqual('Reporter la date de début de 1 jour, au Tue 5th Dec');
        expect(postponeMenuItemTitle(task, 3, 'weeks')).toEqual(
            'Reporter la date de début de 3 semaines, au Mon 25th Dec',
        );
    });

    it('should translate past dates', () => {
        expect(postponeMenuItemTitleFromDate('doneDate', moment(today), -2, 'days')).toEqual(
            'Terminée il y a 2 jours, le Fri 1st Dec',
        );
    });

    it('should translate the success message', () => {
        expect(postponementSuccessMessage(moment('2023-11-30'), 'scheduledDate')).toEqual(
            'La date planifiée de la tâche a été changée au 30 Nov 2023',
        );
        expect(postponementSuccessMessage(null, 'dueDate')).toEqual("La date d'échéance de la tâche a été supprimée");
    });

    it('should translate priority and status menus, but not command ids', () => {
        expect(new SetPriority(Priority.Highest).instructionDisplayName()).toEqual(
            'Changer la priorité en : Très haute',
        );
        expect(new SetPriority(Priority.Highest).commandId()).toEqual('set-priority-to-highest');
        expect(new SetStatus(Status.DONE).instructionDisplayName()).toEqual('Changer le statut en : [x] Done');
    });
});

describe('Edit Task modal previews', () => {
    function recurrencePreview(line: string) {
        const task = new TaskBuilder().description(line).build();
        const editableTask = EditableTask.fromTask(task, [task]);
        return editableTask;
    }

    it('should report date validity separately from the translated text', async () => {
        await i18next.changeLanguage('de'); // has no translation yet, so falls back to English text
        expect(parseTypedDateForEditing('due', 'not a date', false)).toEqual({
            parsedDate: '<i>invalid due date</i>',
            isDateValid: false,
        });

        await i18next.changeLanguage('fr');
        expect(parseTypedDateForEditing('due', '', false)).toEqual({
            parsedDate: "<i>aucune date d'échéance</i>",
            isDateValid: true,
        });
        expect(parseTypedDateForEditing('scheduled', 'not a date', false)).toEqual({
            parsedDate: '<i>date planifiée invalide</i>',
            isDateValid: false,
        });
        expect(parseTypedDateForEditing('start', '2023-12-25', false)).toEqual({
            parsedDate: '2023-12-25',
            isDateValid: true,
        });
    });

    it('should translate the recurrence preview, but not the recurrence rule itself', async () => {
        await i18next.changeLanguage('fr');
        const editableTask = recurrencePreview('task');

        expect(editableTask.parseAndValidateRecurrence()).toEqual({
            parsedRecurrence: '<i>non récurrente</>',
            isRecurrenceValid: true,
        });

        editableTask.recurrenceRule = 'thisIsWrong';
        expect(editableTask.parseAndValidateRecurrence().parsedRecurrence).toEqual(
            '<i>règle de récurrence invalide</i>',
        );

        editableTask.recurrenceRule = 'every day';
        expect(editableTask.parseAndValidateRecurrence().parsedRecurrence).toEqual(
            "<i>date d'échéance, planifiée ou de début requise</i>",
        );

        editableTask.dueDate = '2023-12-25';
        expect(editableTask.parseAndValidateRecurrence()).toEqual({
            parsedRecurrence: 'every day',
            isRecurrenceValid: true,
        });
    });
});

describe('splitLabelAtAccessKey', () => {
    it('should split a label that contains the access key', () => {
        expect(splitLabelAtAccessKey('Lowest', 'o')).toEqual({ before: 'L', key: 'o', after: 'west' });
    });

    it('should show the access key in brackets if the label does not contain it', () => {
        expect(splitLabelAtAccessKey('Très basse', 'o')).toEqual({ before: 'Très basse (', key: 'o', after: ')' });
    });
});
