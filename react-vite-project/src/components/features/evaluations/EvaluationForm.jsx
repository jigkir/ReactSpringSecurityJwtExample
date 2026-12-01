import {useState} from "react";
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
import {getInternshipFormClasses} from "../../../styles/theme/AppStyles.jsx";
import AutoResizeTextarea from "../../../styles/ui/AutoResizeTextarea.jsx";
import Button from "../../../styles/ui/Button.jsx";
import RadioGroup from "../../../styles/ui/RadioGroup.jsx";

function EvaluationForm({dark, initialData, onSubmit, onCancel}) {
    const {t} = useTranslation();
    const styles = getInternshipFormClasses(dark);
    const [formData, setFormData] = useState(() => createInitialEvaluation(initialData));
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const commentRequired = hasDisagreement(formData.criteria);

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
        if (submitting) return;

        const validationErrors = validateEvaluation(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setSubmitting(true);
        setSubmitError(null);
        try {
            const result = await onSubmit(buildEvaluationPayload(formData));
            if (!result?.success) {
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

            <section className="space-y-4">
                <div className="overflow-x-auto">
                    <table
                        aria-label={t("workplaceEvaluation.criteriaLabel")}
                        className="w-full min-w-[760px] table-fixed border-collapse"
                    >
                        <colgroup>
                            <col style={{width: "34%"}} />
                            {EVALUATION_RATINGS.map((rating) => (
                                <col key={rating} style={{width: "13.2%"}} />
                            ))}
                        </colgroup>
                        <thead>
                            <tr className="border-b border-slate-700/60">
                                <th scope="col" className="px-3 py-3 text-left" />
                                {EVALUATION_RATINGS.map((rating) => (
                                    <th
                                        key={rating}
                                        scope="col"
                                        id={`evaluation-rating-${rating}`}
                                        className="px-2 py-3 text-center text-xs font-semibold leading-tight"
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
                                        <th
                                            scope="row"
                                            className="px-3 py-3 text-left align-middle text-sm font-semibold leading-5"
                                        >
                                            <span id={`evaluation-criterion-${key}`}>{criterionLabel}</span>
                                            {errors[`criteria.${key}`] && (
                                                <span className="mt-1 block text-xs font-normal text-red-500" role="alert">
                                                    {t(errors[`criteria.${key}`])}
                                                </span>
                                            )}
                                            {extra === "hourlySalary" && (
                                                <label className="mt-3 block max-w-48 text-xs font-medium">
                                                    <span className="mb-1 block">
                                                        {t("workplaceEvaluation.hourlySalary.label")}
                                                        {formData.criteria.salaryInteresting !== "CANNOT_SAY" && " *"}
                                                    </span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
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
                                                        <span className="mt-1 block text-xs font-normal text-red-500" role="alert">
                                                            {t(errors.hourlySalary)}
                                                        </span>
                                                    )}
                                                </label>
                                            )}
                                            {extra === "supervisionHoursPerWeek" && (
                                                <fieldset className="mt-3 space-y-2">
                                                    <legend className="text-xs font-medium">
                                                        {t("workplaceEvaluation.supervisionHours.title")}
                                                    </legend>
                                                    {["month1", "month2", "month3"].map((month) => (
                                                        <label key={month} className="flex items-center gap-2 text-xs font-normal">
                                                            <span className="min-w-20">
                                                                {t(`workplaceEvaluation.supervisionHours.${month}`)}
                                                            </span>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.5"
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
                                                        <span className="block text-xs font-normal text-red-500" role="alert">
                                                            {t(errors.supervisionHoursPerWeek)}
                                                        </span>
                                                    )}
                                                </fieldset>
                                            )}
                                        </th>
                                        {EVALUATION_RATINGS.map((rating) => (
                                            <td key={rating} className="px-2 py-3 text-center align-middle">
                                                <input
                                                    type="radio"
                                                    name={`criterion-${key}`}
                                                    value={rating}
                                                    checked={formData.criteria[key] === rating}
                                                    aria-labelledby={`evaluation-criterion-${key} evaluation-rating-${rating}`}
                                                    aria-invalid={Boolean(errors[`criteria.${key}`])}
                                                    onChange={() => updateCriterion(key, rating)}
                                                    className="h-4 w-4 cursor-pointer appearance-none rounded-sm border border-slate-400 bg-white checked:border-indigo-500 checked:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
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
                    {commentRequired && <span className="ml-1 text-red-500">*</span>}
                </label>
                {commentRequired && (
                    <p className={styles.hint}>
                        {t("workplaceEvaluation.comments.requiredHint")}
                    </p>
                )}
                <AutoResizeTextarea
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
                    name="variableShifts"
                    label={t("workplaceEvaluation.observations.variableShifts.label")}
                    value={formData.generalObservations.variableShifts}
                    error={errors.variableShifts}
                    onChange={(value) => updateObservation("variableShifts", value)}
                    options={[
                        {value: true, label: t("workplaceEvaluation.observations.variableShifts.yes")},
                        {value: false, label: t("workplaceEvaluation.observations.variableShifts.no")},
                    ]}
                />
                {formData.generalObservations.variableShifts === true && (
                    <div className="space-y-3 rounded-lg border border-slate-700/40 p-3">
                        {formData.generalObservations.shiftRanges.map((range, index) => (
                            <div key={index} className="flex flex-wrap items-center gap-2">
                                <label className="space-x-2">
                                    <span>{t("workplaceEvaluation.observations.variableShifts.from")}</span>
                                    <input
                                        type="time"
                                        value={range.from}
                                        onChange={(event) => updateShiftRange(index, "from", event.target.value)}
                                    />
                                </label>
                                <label className="space-x-2">
                                    <span>{t("workplaceEvaluation.observations.variableShifts.to")}</span>
                                    <input
                                        type="time"
                                        value={range.to}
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
                <Button type="submit" tone="success" dark={dark} icon="check" disabled={submitting}>
                    {submitting ? t("workplaceEvaluation.submitting") : t("workplaceEvaluation.submit")}
                </Button>
            </div>
        </form>
    );
}

export default EvaluationForm;
