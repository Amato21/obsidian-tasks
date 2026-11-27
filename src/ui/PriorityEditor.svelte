<script lang="ts">
    import { TASK_FORMATS } from '../Config/Settings';
    import { editTaskText, priorityOptionLabels, splitLabelAtAccessKey } from './EditTaskText';

    export let priority: string;
    export let withAccessKeys: boolean;

    $: accesskey = (key: string) => (withAccessKeys ? key : null);

    const { prioritySymbols } = TASK_FORMATS.tasksPluginEmoji.taskSerializer.symbols;

    const labels = priorityOptionLabels();

    type PriorityOption = {
        value: typeof priority;
        label: string;
        symbol: string;
        accessKey: string;
    };

    const options: PriorityOption[] = [
        { value: 'lowest', label: labels.lowest, symbol: prioritySymbols.Lowest, accessKey: 'o' },
        { value: 'low', label: labels.low, symbol: prioritySymbols.Low, accessKey: 'l' },
        { value: 'none', label: labels.none, symbol: prioritySymbols.None, accessKey: 'n' },
        { value: 'medium', label: labels.medium, symbol: prioritySymbols.Medium, accessKey: 'm' },
        { value: 'high', label: labels.high, symbol: prioritySymbols.High, accessKey: 'h' },
        { value: 'highest', label: labels.highest, symbol: prioritySymbols.Highest, accessKey: 'i' },
    ];

    // Split each label at its access key, for underlining. This works for translated labels too.
    const priorityOptions = options.map((option) => ({
        ...option,
        ...splitLabelAtAccessKey(option.label, option.accessKey),
    }));
</script>

<label for="priority-{priority}" id="priority">{editTaskText().priority}</label>
{#each priorityOptions as { value, label, symbol, accessKey, before, key, after }}
    <div class="task-modal-priority-option-container">
        <!-- svelte-ignore a11y-accesskey -->
        <input type="radio" id="priority-{value}" {value} bind:group={priority} accesskey={accesskey(accessKey)} />
        <label for="priority-{value}">
            {#if withAccessKeys}
                <span>{before}</span><span class="accesskey">{key}</span><span>{after}</span>
            {:else}
                <span>{label}</span>
            {/if}
            {#if symbol && symbol.charCodeAt(0) >= 0x100}
                <span>{symbol}</span>
            {/if}
        </label>
    </div>
{/each}
