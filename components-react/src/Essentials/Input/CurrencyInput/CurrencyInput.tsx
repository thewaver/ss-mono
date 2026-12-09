import { useLayoutEffect, useMemo } from "react";

import { CURRENCY_INPUT_DEFAULTS, CurrencyInputUtils, FormValueUtils, TextSyncUtils } from "@thewaver/ss-components";

import { MaskedFieldReactUtils } from "../../../Abstracts/MaskedField/MaskedFieldReact.utils";
import { FormValue } from "../../../Primitives/FormValue/FormValue";
import { TextField } from "../../../Primitives/TextField/TextField";
import type { CurrencyInputProps } from "./CurrencyInput.types";

export const CurrencyInput = (props: CurrencyInputProps) => {
    const [value, setValue] = props.value;

    const decimals = props.decimals ?? CURRENCY_INPUT_DEFAULTS.decimals;
    const hasSign = props.hasSign ?? false;
    const groupSizesKey = props.groupSizes?.join(",");

    const groupDefs = useMemo(
        () =>
            CurrencyInputUtils.computeGroupDefs({
                locale: props.locale,
                groupSizes: props.groupSizes,
                decimals,
                hasSign,
            }),
        [props.locale, groupSizesKey, decimals, hasSign],
    );

    const field = MaskedFieldReactUtils.useMaskedField<number>({
        getIsReadOnly: () => props.isReadOnly ?? false,
        ...CurrencyInputUtils.createFieldRules({
            getGroupDefs: () => groupDefs,
            getDecimals: () => decimals,
            getHasSign: () => hasSign,
            getMin: () => props.min,
            getMax: () => props.max,
        }),
        value,
        digitCount: undefined,
        setValue,
    });

    useLayoutEffect(() => {
        field.refresh();
    }, [groupDefs]);

    return (
        <>
            <TextField
                {...props}
                name={undefined}
                value={field.text}
                element={"input"}
                inputMode={"decimal"}
                computeMaskedText={(previous, next, caret, isForwardDeletion) =>
                    TextSyncUtils.applyGroupedMask(groupDefs, previous, next, caret, isForwardDeletion)
                }
                placeholderHint={CurrencyInputUtils.computeHint(groupDefs)}
                hasError={(props.hasError ?? false) || field.hasIssue}
                onInput={field.onInput}
                onBlur={field.onBlur}
            />

            <FormValue name={props.name} values={[FormValueUtils.computeText(value) ?? FormValueUtils.EMPTY_TEXT]} />
        </>
    );
};
