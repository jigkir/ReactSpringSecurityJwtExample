import {useEffect, useMemo, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {
    buildEvaluationPayload,
    createEmptyShiftRange,
    createInitialEvaluation,
    EVALUATION_CRITERIA,
    EVALUATION_RATINGS,
    hasDisagreement,
    INTERN_CAPACITY_OPTIONS,
    PREFERRED_STAGE_OPTIONS,
    validateEvaluation,
} from "../../../utils/evaluations/WorkplaceEvaluation.js";
import {getChoiceClasses, getEvaluationFormClasses} from "../../../styles/theme/AppStyles.jsx";
import AutoResizeTextarea from "../../../styles/ui/AutoResizeTextarea.jsx";
import Button from "../../../styles/ui/Button.jsx";
import RadioGroup from "../../../styles/ui/RadioGroup.jsx";
import RequiredMark, {RequiredNote} from "../../../styles/ui/RequiredMark.jsx";
import {decimalInputProps, LockableInput} from "../../../styles/ui/FormControls.jsx";

function EvaluationForm({
                            dark,
                            initialData,
                            onSubmit,
                            onCancel,
                            onDirtyChange,
                            readOnly = false,
                            extraActions = null,
                        }) {
    const {t} = useTranslation();
    const styles = getEvaluationFormClasses(dark);
    const choiceClasses = getChoiceClasses(dark);

    const baseline = useMemo(() => createInitialEvaluation(initialData), [initialData]);
    const baselineKey = useMemo(() => JSON.stringify(baseline), [baseline]);
    const [formData, setFormData] = useState(baseline);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const commentRequired = hasDisagreement(formData.criteria);

    const isDirty = useMemo(
        () => JSON.stringify(formData) !== baselineKey,
        [formData, baselineKey]
    );

    // Number of mandatory fields still empty (same rule as the one that unlocks the Sign button)
    const missingCount = useMemo(
        () => Object.keys(validateEvaluation(formData, {requireComplete: true})).length,
        [formData]
    );

    const isDirtyRef = useRef(isDirty);
    isDirtyRef.current = isDirty;

    useEffect(() => {
        if (!isDirtyRef.current) {
            setFormData(baseline);
            setErrors({});
        }
    }, [baselineKey, baseline]);

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty, onDirtyChange]);

    const updateCriterion = (key, value) => {
        setFormData((previous) => ({
            ...previous,
            criteria: {...previous.criteria, [key]: value},
        }));
        setErrors((previous) => ({...previous, [`criteria.${key}`]: undefined}));
    };

    const updateObservation = (key, value) => {
        setFormData((previous) => ({
            ...previous,
            generalObservations: {...previous.generalObservations, [key]: value},
        }));
        setErrors((previous) => ({...previous, [key]: undefined}));
    };

    const handleVariableShiftsChange = (value) => {
        setFormData((previous) => ({
            ...previous,
            generalObservations: {
                ...previous.generalObservations,
                variableShifts: value,
                shiftRanges:
                    value === true
                        ? previous.generalObservations.shiftRanges?.length
                            ? previous.generalObservations.shiftRanges
                            : [createEmptyShiftRange()]
                        : [],
            },
        }));
        setErrors((previous) => ({
            ...previous,
            variableShifts: undefined,
            shiftRanges: undefined,
        }));
    };

    const updateShiftRange = (index, field, value) => {
        setFormData((previous) => ({
            ...previous,
            generalObservations: {
                ...previous.generalObservations,
                shiftRanges: previous.generalObservations.shiftRanges.map((range, rangeIndex) =>
                    rangeIndex === index ? {...range, [field]: value} : range
                ),
            },
        }));
        setErrors((previous) => ({...previous, shiftRanges: undefined}));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (readOnly || submitting) return;

        setSubmitting(true);
        setSubmitError(null);
        setErrors({});
        try {
            const payload = buildEvaluationPayload(formData);
            const result = await onSubmit(payload);
            if (result?.success) {
                setFormData(createInitialEvaluation(payload));
            } else {
                if (result?.fieldErrors && typeof result.fieldErrors === "object") {
                    setErrors(result.fieldErrors);
                }
                const message = result?.message;
                setSubmitError(
                    typeof message === "string"
                        ? message
                        : message?.key ?? "workplaceEvaluation.errors.submitFailed"
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="space-y-6">
            {submitError && (
                <div className={styles.errorBanner} role="alert">
                    {t(submitError)}
                </div>
            )}

            {!readOnly && <RequiredNote dark={dark} missing={missingCount} dirty={isDirty}/>}

            <fieldset disabled={readOnly} className="m-0 min-w-0 space-y-6 border-0 p-0">
                <section className="space-y-4">
                    <div className="overflow-x-auto">
                        <table
                            aria-label={t("workplaceEvaluation.criteriaLabel")}
                            className={`w-full ${styles.tableMinWidth} table-fixed border-collapse`}
                        >
                            <colgroup>
                                <col style={{width: "34%"}}/>
                                {EVALUATION_RATINGS.map((rating) => (
                                    <col key={rating} style={{width: "13.2%"}}/>
                                ))}
                            </colgroup>
                            <thead>
                            <tr className="border-b border-slate-700/60">
                                <th scope="col" className="px-3 py-3 text-left"/>
                                {EVALUATION_RATINGS.map((rating) => (
                                    <th
                                        key={rating}
                                        scope="col"
                                        id={`evaluation-rating-${rating}`}
                                        className={styles.ratingHeader}
                                    >
                                        {t(`workplaceEvaluation.ratings.${rating}`)}
                                    </th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {EVALUATION_CRITERIA.map(({key, extra}) => {
                                const criterionLabel = t(`workplaceEvaluation.criteria.${key}`);

                                return (
                                    <tr key={key} className="border-b border-slate-700/30">
                                        <th scope="row" className={styles.criterion}>
                                            <span id={`evaluation-criterion-${key}`}>{criterionLabel}</span>
                                            {!readOnly && <RequiredMark/>}
                                            {errors[`criteria.${key}`] && (
                                                <span className={styles.fieldError} role="alert">
                                                    {t(errors[`criteria.${key}`])}
                                                </span>
                                            )}
                                            {extra === "hourlySalary" && (
                                                <label className={`mt-3 block max-w-48 ${styles.extraLabel}`}>
                                                    <span className="mb-1 block">
                                                        {t("workplaceEvaluation.hourlySalary.label")}
                                                        {!readOnly && formData.criteria.salaryInteresting !== "CANNOT_SAY" &&
                                                            <RequiredMark/>}
                                                    </span>
                                                    <LockableInput
                                                        locked={readOnly}
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        {...decimalInputProps}
                                                        value={formData.criteria.hourlySalary}
                                                        className={styles.input}
                                                        onChange={(event) => {
                                                            const value = event.target.value;
                                                            setFormData((previous) => ({
                                                                ...previous,
                                                                criteria: {...previous.criteria, hourlySalary: value},
                                                            }));
                                                            setErrors((previous) => ({
                                                                ...previous,
                                                                hourlySalary: undefined,
                                                            }));
                                                        }}
                                                    />
                                                    {errors.hourlySalary && (
                                                        <span className={styles.fieldError} role="alert">
                                                            {t(errors.hourlySalary)}
                                                        </span>
                                                    )}
                                                </label>
                                            )}
                                            {extra === "supervisionHoursPerWeek" && (
                                                <fieldset className="mt-3 space-y-2">
                                                    <legend className={styles.extraLabel}>
                                                        {t("workplaceEvaluation.supervisionHours.title")}
                                                        {!readOnly && <RequiredMark/>}
                                                    </legend>
                                                    {["month1", "month2", "month3"].map((month) => (
                                                        <label key={month}
                                                               className="flex items-center gap-2 text-sm font-normal">
                                                            <span className="min-w-24">
                                                                {t(`workplaceEvaluation.supervisionHours.${month}`)}
                                                            </span>
                                                            <LockableInput
                                                                locked={readOnly}
                                                                type="number"
                                                                min="0"
                                                                step="0.5"
                                                                {...decimalInputProps}
                                                                value={formData.criteria.supervisionHoursPerWeek[month]}
                                                                className={`${styles.input} max-w-32`}
                                                                onChange={(event) => {
                                                                    const value = event.target.value;
                                                                    setFormData((previous) => ({
                                                                        ...previous,
                                                                        criteria: {
                                                                            ...previous.criteria,
                                                                            supervisionHoursPerWeek: {
                                                                                ...previous.criteria.supervisionHoursPerWeek,
                                                                                [month]: value,
                                                                            },
                                                                        },
                                                                    }));
                                                                    setErrors((previous) => ({
                                                                        ...previous,
                                                                        supervisionHoursPerWeek: undefined,
                                                                    }));
                                                                }}
                                                            />
                                                        </label>
                                                    ))}
                                                    {errors.supervisionHoursPerWeek && (
                                                        <span className={styles.fieldError} role="alert">
                                                            {t(errors.supervisionHoursPerWeek)}
                                                        </span>
                                                    )}
                                                </fieldset>
                                            )}
                                        </th>
                                        {EVALUATION_RATINGS.map((rating) => (
                                            <td key={rating}
                                                className={`px-2 py-3 text-center ${extra ? "align-top" : "align-middle"}`}>
                                                <input
                                                    type="checkbox"
                                                    name={`criterion-${key}`}
                                                    checked={formData.criteria[key] === rating}
                                                    aria-labelledby={`evaluation-criterion-${key} evaluation-rating-${rating}`}
                                                    aria-invalid={Boolean(errors[`criteria.${key}`])}
                                                    onChange={() =>
                                                        updateCriterion(
                                                            key,
                                                            formData.criteria[key] === rating ? null : rating
                                                        )
                                                    }
                                                    className={choiceClasses.checkbox}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="space-y-2">
                    <label htmlFor="evaluation-comments" className={styles.label}>
                        {t("workplaceEvaluation.comments.label")}
                        {!readOnly && commentRequired && <RequiredMark/>}
                    </label>
                    {commentRequired && (
                        <p className={styles.hint}>
                            {t("workplaceEvaluation.comments.requiredHint")}
                        </p>
                    )}
                    <LockableInput
                        as={AutoResizeTextarea}
                        locked={readOnly}
                        id="evaluation-comments"
                        rows={3}
                        value={formData.comments}
                        required={commentRequired}
                        aria-invalid={Boolean(errors.comments)}
                        placeholder={t("workplaceEvaluation.comments.placeholder")}
                        className={styles.input}
                        onChange={(event) => {
                            const value = event.target.value;
                            setFormData((previous) => ({...previous, comments: value}));
                            setErrors((previous) => ({...previous, comments: undefined}));
                        }}
                    />
                    {errors.comments && (
                        <p className="text-sm text-red-500" role="alert">{t(errors.comments)}</p>
                    )}
                </section>

                <section className="space-y-5">
                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="preferredForStage"
                        label={t("workplaceEvaluation.observations.preferredStage.label")}
                        value={formData.generalObservations.preferredForStage}
                        error={errors.preferredForStage}
                        onChange={(value) => updateObservation("preferredForStage", value)}
                        options={PREFERRED_STAGE_OPTIONS.map((value) => ({
                            value,
                            label: t(`workplaceEvaluation.observations.preferredStage.${value}`),
                        }))}
                    />
                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="openToInternCount"
                        label={t("workplaceEvaluation.observations.internCapacity.label")}
                        value={formData.generalObservations.openToInternCount}
                        error={errors.openToInternCount}
                        onChange={(value) => updateObservation("openToInternCount", value)}
                        options={INTERN_CAPACITY_OPTIONS.map((value) => ({
                            value,
                            label: t(`workplaceEvaluation.observations.internCapacity.${value}`),
                        }))}
                    />
                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="wouldWelcomeSameInternAgain"
                        label={t("workplaceEvaluation.observations.welcomeAgain.label")}
                        value={formData.generalObservations.wouldWelcomeSameInternAgain}
                        error={errors.wouldWelcomeSameInternAgain}
                        onChange={(value) => updateObservation("wouldWelcomeSameInternAgain", value)}
                        options={[
                            {value: true, label: t("workplaceEvaluation.observations.welcomeAgain.yes")},
                            {value: false, label: t("workplaceEvaluation.observations.welcomeAgain.no")},
                        ]}
                    />
                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="variableShifts"
                        label={t("workplaceEvaluation.observations.variableShifts.label")}
                        value={formData.generalObservations.variableShifts}
                        error={errors.variableShifts}
                        onChange={handleVariableShiftsChange}
                        options={[
                            {value: true, label: t("workplaceEvaluation.observations.variableShifts.yes")},
                            {value: false, label: t("workplaceEvaluation.observations.variableShifts.no")},
                        ]}
                    />
                    {formData.generalObservations.variableShifts === true && (
                        <div className="space-y-3 rounded-lg border border-slate-700/40 p-3 text-base">
                            {formData.generalObservations.shiftRanges.map((range, index) => (
                                <div key={index} className="flex flex-wrap items-center gap-2">
                                    <label className="flex items-center gap-2">
                                        <span>{t("workplaceEvaluation.observations.variableShifts.from")}</span>
                                        <input
                                            type="time"
                                            value={range.from}
                                            className={styles.timeInput}
                                            onChange={(event) => updateShiftRange(index, "from", event.target.value)}
                                        />
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <span>{t("workplaceEvaluation.observations.variableShifts.to")}</span>
                                        <input
                                            type="time"
                                            value={range.to}
                                            className={styles.timeInput}
                                            onChange={(event) => updateShiftRange(index, "to", event.target.value)}
                                        />
                                    </label>
                                    {formData.generalObservations.shiftRanges.length > 1 && (
                                        <Button
                                            type="button"
                                            tone="neutral"
                                            dark={dark}
                                            onClick={() => setFormData((previous) => ({
                                                ...previous,
                                                generalObservations: {
                                                    ...previous.generalObservations,
                                                    shiftRanges: previous.generalObservations.shiftRanges
                                                        .filter((_, rangeIndex) => rangeIndex !== index),
                                                },
                                            }))}
                                        >
                                            {t("workplaceEvaluation.observations.variableShifts.removeRange")}
                                        </Button>
                                    )}
                                </div>
                            ))}
                            {errors.shiftRanges && (
                                <p className="text-sm text-red-500" role="alert">{t(errors.shiftRanges)}</p>
                            )}
                            <Button
                                type="button"
                                tone="neutral"
                                dark={dark}
                                onClick={() => setFormData((previous) => ({
                                    ...previous,
                                    generalObservations: {
                                        ...previous.generalObservations,
                                        shiftRanges: [
                                            ...previous.generalObservations.shiftRanges,
                                            createEmptyShiftRange(),
                                        ],
                                    },
                                }))}
                            >
                                {t("workplaceEvaluation.observations.variableShifts.addRange")}
                            </Button>
                        </div>
                    )}
                </section>
            </fieldset>

            {!readOnly && (
                <div className="flex flex-wrap justify-end gap-2">
                    {onCancel && (
                        <Button
                            type="button"
                            tone="neutral"
                            dark={dark}
                            icon="close"
                            disabled={submitting}
                            onClick={onCancel}
                        >
                            {t("workplaceEvaluation.cancel")}
                        </Button>
                    )}
                    <Button type="submit" tone="success" dark={dark} icon="check" disabled={submitting || !isDirty}>
                        {submitting ? t("workplaceEvaluation.saving") : t("workplaceEvaluation.saveChanges")}
                    </Button>
                    {!isDirty && extraActions}
                </div>
            )}
        </form>
    );
}

export default EvaluationForm;
