import { type SlotsType, computed, defineComponent, shallowRef } from "vue";

import { FormValueUtils, type TextSyncElement, TextSyncUtils, TimeInputUtils } from "@thewaver/ss-components";
import { TimeUtils, type TimeValue, type TimeValueMeridiem } from "@thewaver/ss-utils";

import { MaskedFieldVueUtils } from "../../../Abstracts/MaskedField/MaskedFieldVue.utils";
import { FormValue } from "../../../Primitives/FormValue/FormValue";
import { TextField } from "../../../Primitives/TextField/TextField";
import type { TextFieldSlots } from "../../../Primitives/TextField/TextField.types";
import { watchAfterRender } from "../../../Utils/effectUtils";
import { callSlot, declareProps, forwardProps, useTwoWay } from "../../../Utils/propUtils";
import { exposeElement, toElement } from "../../../Utils/refUtils";
import type { SlotsContext } from "../../../Utils/typeUtils";
import type { TimeInputMeridiem, TimeInputProps, TimeInputSlots } from "./TimeInput.types";

export const TimeInput = defineComponent(
    (props: TimeInputProps, { slots, expose }: SlotsContext<TimeInputSlots>) => {
        const controlRef = shallowRef<HTMLElement>();

        exposeElement(expose, () => controlRef.value);

        const value = useTwoWay(props, "value");

        const getIsTwelveHour = () => props.isTwelveHour ?? false;
        const getSegmentCount = () => TimeInputUtils.getSegmentCount(props.hasSeconds ?? false);
        const getIsWritable = () => !(props.isDisabled ?? false) && !(props.isReadOnly ?? false);

        const mask = computed(() => TimeInputUtils.computeMask(getSegmentCount()));

        const meridiem = shallowRef<TimeValueMeridiem>(TimeInputUtils.getInitialMeridiem(value.value));

        const field = MaskedFieldVueUtils.useMaskedField<TimeValue>({
            getValue: () => value.value,
            setValue: (next) => {
                value.value = next;
            },
            getIsReadOnly: () => props.isReadOnly ?? false,
            formatDigits: (digits) => TextSyncUtils.formatWithMask(mask.value, digits),
            getDigitCount: () => getSegmentCount() * TimeInputUtils.SEGMENT_DIGITS,
            toDigits: (next) => TimeInputUtils.toDigits(next, getIsTwelveHour(), props.hasSeconds ?? false),
            fromDigits: (digits) =>
                TimeInputUtils.parseDigits(digits, {
                    segmentCount: getSegmentCount(),
                    isTwelveHour: getIsTwelveHour(),
                    meridiem: meridiem.value,
                }),
            getHasImpossibleDigits: (digits) =>
                TimeInputUtils.getHasImpossibleSegment(digits, getSegmentCount(), getIsTwelveHour()),
            getIsSame: TimeUtils.isSame,
            settleValue: (value) => TimeUtils.clamp(value, props.minValue, props.maxValue),
        });

        watchAfterRender([value], ([next]) => {
            if (next) meridiem.value = TimeUtils.getMeridiem(next);
        });

        watchAfterRender([getIsTwelveHour, getSegmentCount], () => {
            field.refresh();
        });

        const setFieldMeridiem = (next: TimeValueMeridiem) => {
            if (!getIsWritable()) return;

            meridiem.value = next;

            if (!value.value) return;

            field.commit(TimeInputUtils.withMeridiem(value.value, next, props.minValue, props.maxValue));
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (!getIsWritable()) return;

            const element = e.currentTarget as TextSyncElement;
            const step = TimeInputUtils.computeStep(
                e.key,
                value.value,
                element.selectionStart ?? 0,
                props.minValue,
                props.maxValue,
            );

            if (!step) return;

            e.preventDefault();

            value.value = step.time;
            element.setSelectionRange(step.selectionStart, step.selectionEnd);
        };

        return () => {
            const meridiemControl: TimeInputMeridiem = {
                value: meridiem.value,
                set: setFieldMeridiem,
                toggle: () => setFieldMeridiem(TimeInputUtils.toggleMeridiem(meridiem.value)),
            };

            const forwarded = {
                ...forwardProps(props, TextField),
                "name": undefined,
                "value": field.text.value,
                "onUpdate:value": (text: string) => {
                    field.text.value = text;
                },
            };

            const textField = (
                <TextField
                    {...forwarded}
                    ref={(target) => {
                        controlRef.value = toElement(target);
                    }}
                    element={"input"}
                    inputMode={"numeric"}
                    computeMaskedText={(previous, next, caret, isForwardDeletion) =>
                        TextSyncUtils.applyMask(mask.value, previous, next, caret, isForwardDeletion)
                    }
                    placeholderHint={TimeInputUtils.computeHint(getSegmentCount(), props.segmentHints)}
                    hasError={(props.hasError ?? false) || field.hasIssue.value}
                    onInput={field.onInput}
                    onKeyDown={handleKeyDown}
                    onBlur={field.onBlur}
                >
                    {
                        {
                            renderContent: slots.renderContent,
                            renderPlaceholder: slots.renderPlaceholder,
                            renderLeading: slots.renderLeading,
                            renderDecoration: slots.renderDecoration,
                            renderTrailing:
                                slots.renderTrailing &&
                                ((flags) => callSlot(slots.renderTrailing, { flags, meridiem: meridiemControl })),
                        } satisfies Partial<TextFieldSlots>
                    }
                </TextField>
            );

            return (
                <>
                    {textField}

                    <FormValue
                        name={props.name}
                        values={[value.value ? TimeUtils.toIso(value.value) : FormValueUtils.EMPTY_TEXT]}
                    />
                </>
            );
        };
    },
    {
        name: "TimeInput",
        inheritAttrs: false,
        slots: Object as SlotsType<TimeInputSlots>,
        props: declareProps<TimeInputProps>({
            "isDisabled": Boolean,
            "isPressed": Boolean,
            "hasError": Boolean,
            "role": null,
            "sizing": null,
            "isReachableWhenDisabled": Boolean,
            "isFocusableWhenDisabled": Boolean,
            "isTabbable": Boolean,
            "onActivation": null,
            "tooltipDefs": null,
            "computeTextStyle": null,
            "onMouseEnter": null,
            "onMouseLeave": null,
            "id": null,
            "name": null,
            "ariaLabel": null,
            "isReadOnly": Boolean,
            "isRequired": Boolean,
            "autoComplete": null,
            "isConcealed": Boolean,
            "isLeftToRight": Boolean,
            "padding": null,
            "gap": null,
            "ariaAttributes": null,
            "minValue": null,
            "maxValue": null,
            "hasSeconds": Boolean,
            "isTwelveHour": Boolean,
            "segmentHints": null,
            "value": null,
            "onUpdate:value": null,
        }),
    },
);
