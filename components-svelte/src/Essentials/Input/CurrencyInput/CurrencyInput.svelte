<script lang="ts">
    import { CURRENCY_INPUT_DEFAULTS, CurrencyInputUtils, FormValueUtils, TextSyncUtils } from "@thewaver/ss-components";

    import { MaskedFieldSvelteUtils } from "../../../Abstracts/MaskedField/MaskedFieldSvelte.utils.svelte.js";
    import FormValue from "../../../Primitives/FormValue/FormValue.svelte";
    import TextField from "../../../Primitives/TextField/TextField.svelte";
    import type { CurrencyInputProps } from "./CurrencyInput.types.js";

    let { value = $bindable(), ref = $bindable(), ...props }: CurrencyInputProps = $props();

    const decimals = $derived(props.decimals ?? CURRENCY_INPUT_DEFAULTS.decimals);
    const hasSign = $derived(props.hasSign ?? false);

    const groupDefs = $derived(
        CurrencyInputUtils.computeGroupDefs({
            locale: props.locale,
            groupSizes: props.groupSizes,
            decimals,
            hasSign,
        }),
    );

    const field = MaskedFieldSvelteUtils.createField<number>({
        getValue: () => value,
        setValue: (next) => {
            value = next;
        },
        getIsReadOnly: () => props.isReadOnly ?? false,
        ...CurrencyInputUtils.createFieldRules({
            getGroupDefs: () => groupDefs,
            getDecimals: () => decimals,
            getHasSign: () => hasSign,
            getMin: () => props.min,
            getMax: () => props.max,
        }),
    });

    const [getText, setText] = field.text;
</script>

<TextField
    {...props}
    name={undefined}
    bind:value={getText, setText}
    bind:ref
    element="input"
    inputMode="decimal"
    computeMaskedText={(previous, next, caret, isForwardDeletion) =>
        TextSyncUtils.applyGroupedMask(groupDefs, previous, next, caret, isForwardDeletion)}
    placeholderHint={CurrencyInputUtils.computeHint(groupDefs)}
    hasError={(props.hasError ?? false) || field.getHasIssue()}
    onInput={field.onInput}
    onBlur={field.onBlur}
/>

<FormValue name={props.name} values={[FormValueUtils.computeText(value) ?? FormValueUtils.EMPTY_TEXT]} />
