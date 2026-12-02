import {useEffect, useMemo, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {
    buildInternEvaluationPayload,
    createInitialInternEvaluation,
    getMissingInternEvaluationFields,
    INTERN_EVALUATION_RATINGS,
    INTERN_EVALUATION_SECTIONS,
    NEXT_INTERNSHIP_INTEREST_OPTIONS,
    OVERALL_APPRECIATION_OPTIONS,
} from "../../../utils/evaluations/InternEvaluation.js";
import {getChoiceClasses, getEvaluationFormClasses} from "../../../styles/theme/AppStyles.jsx";
import AutoResizeTextarea from "../../../styles/ui/AutoResizeTextarea.jsx";
import Button from "../../../styles/ui/Button.jsx";
import RadioGroup from "../../../styles/ui/RadioGroup.jsx";
import RequiredMark, {RequiredNote} from "../../../styles/ui/RequiredMark.jsx";
import {decimalInputProps, LockableInput} from "../../../styles/ui/FormControls.jsx";

function InternEvaluationForm({
                                  dark,
                                  initialData,
                                  onSubmit,
                                  onCancel,
                                  onDirtyChange,
                                  isCompleted = false,
                                  readOnly = false,
                                  extraActions = null,
                              }) {
    const {t} = useTranslation();
    const styles = getEvaluationFormClasses(dark);
    const choiceClasses = getChoiceClasses(dark);

    const baseline = useMemo(() => createInitialInternEvaluation(initialData), [initialData]);
    const baselineKey = useMemo(() => JSON.stringify(baseline), [baseline]);
    const [formData, setFormData] = useState(baseline);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    const isDirty = useMemo(
        () => JSON.stringify(formData) !== baselineKey,
        [formData, baselineKey]
    );

    // Number of mandatory fields still empty
    const missingCount = useMemo(
        () => getMissingInternEvaluationFields(formData).length,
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

    const updateRating = (criterionKey, value) => {
        setFormData((previous) => ({
            ...previous,
            ratings: {...previous.ratings, [criterionKey]: value},
        }));
        setErrors((previous) => ({...previous, [`ratings.${criterionKey}`]: undefined}));
    };

    const updateSectionComment = (sectionId, value) => {
        setFormData((previous) => ({
            ...previous,
            sectionComments: {...previous.sectionComments, [sectionId]: value},
        }));
        setErrors((previous) => ({...previous, [`sectionComments.${sectionId}`]: undefined}));
    };

    const updateField = (key, value) => {
        setFormData((previous) => ({...previous, [key]: value}));
        setErrors((previous) => ({...previous, [key]: undefined}));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (readOnly || submitting) return;

        setSubmitting(true);
        setSubmitError(null);
        setErrors({});
        try {
            const payload = buildInternEvaluationPayload(formData);
            const result = await onSubmit(payload);
            if (!result?.success) {
                if (result?.fieldErrors && typeof result.fieldErrors === "object") {
                    setErrors(result.fieldErrors);
                }
                const message = result?.message;
                setSubmitError(
                    typeof message === "string"
                        ? message
                        : message?.key ?? "internEvaluation.errors.submitFailed"
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="space-y-8">
            {submitError && (
                <div className={styles.errorBanner} role="alert">
                    {t(submitError)}
                </div>
            )}

            {!readOnly && <RequiredNote dark={dark} missing={missingCount} dirty={isDirty}/>}

            <fieldset disabled={readOnly} className="m-0 min-w-0 space-y-8 border-0 p-0">
                {INTERN_EVALUATION_SECTIONS.map((section) => (
                    <section key={section.id} className="space-y-3">
                        <div>
                            <h4 className={styles.sectionTitle}>
                                {t(`internEvaluation.sections.${section.id}.title`)}
                            </h4>
                            <p className={styles.sectionHint}>
                                {t(`internEvaluation.sections.${section.id}.description`)}
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table
                                aria-label={t(`internEvaluation.sections.${section.id}.title`)}
                                className={`w-full ${styles.tableMinWidth} table-fixed border-collapse`}
                            >
                                <colgroup>
                                    <col style={{width: "34%"}}/>
                                    {INTERN_EVALUATION_RATINGS.map((rating) => (
                                        <col key={rating} style={{width: "13.2%"}}/>
                                    ))}
                                </colgroup>
                                <thead>
                                <tr className="border-b border-slate-700/60">
                                    <th scope="col" className="px-3 py-3 text-left"/>
                                    {INTERN_EVALUATION_RATINGS.map((rating) => (
                                        <th
                                            key={rating}
                                            scope="col"
                                            id={`intern-rating-${section.id}-${rating}`}
                                            className={styles.ratingHeader}
                                        >
                                            {t(`internEvaluation.ratings.${rating}`)}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody>
                                {section.criteria.map((criterionKey) => (
                                    <tr key={criterionKey} className="border-b border-slate-700/30">
                                        <th scope="row" className={styles.criterion}>
                                            <span id={`intern-criterion-${criterionKey}`}>
                                                {t(`internEvaluation.criteria.${criterionKey}`)}
                                            </span>
                                            {!readOnly && <RequiredMark/>}
                                            {errors[`ratings.${criterionKey}`] && (
                                                <span className={styles.fieldError} role="alert">
                                                    {t(errors[`ratings.${criterionKey}`])}
                                                </span>
                                            )}
                                        </th>
                                        {INTERN_EVALUATION_RATINGS.map((rating) => (
                                            <td key={rating} className="px-2 py-3 text-center align-middle">
                                                <input
                                                    type="checkbox"
                                                    name={`criterion-${criterionKey}`}
                                                    checked={formData.ratings[criterionKey] === rating}
                                                    aria-labelledby={`intern-criterion-${criterionKey} intern-rating-${section.id}-${rating}`}
                                                    aria-invalid={Boolean(errors[`ratings.${criterionKey}`])}
                                                    onChange={() =>
                                                        updateRating(
                                                            criterionKey,
                                                            formData.ratings[criterionKey] === rating ? null : rating
                                                        )
                                                    }
                                                    className={choiceClasses.checkbox}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="space-y-1">
                            <label
                                htmlFor={`intern-section-comment-${section.id}`}
                                className={styles.label}
                            >
                                {t("internEvaluation.sectionComments.label")}
                            </label>
                            <LockableInput
                                as={AutoResizeTextarea}
                                locked={readOnly}
                                id={`intern-section-comment-${section.id}`}
                                rows={2}
                                value={formData.sectionComments[section.id] ?? ""}
                                placeholder={t("internEvaluation.sectionComments.placeholder")}
                                className={styles.input}
                                onChange={(event) => updateSectionComment(section.id, event.target.value)}
                            />
                            {errors[`sectionComments.${section.id}`] && (
                                <p className="text-sm text-red-500" role="alert">
                                    {t(errors[`sectionComments.${section.id}`])}
                                </p>
                            )}
                        </div>
                    </section>
                ))}

                <section className="space-y-5 border-t border-slate-700/40 pt-6">
                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="overallAppreciation"
                        label={t("internEvaluation.overallAppreciation.label")}
                        value={formData.overallAppreciation}
                        error={errors.overallAppreciation}
                        onChange={(value) => updateField("overallAppreciation", value)}
                        options={OVERALL_APPRECIATION_OPTIONS.map((value) => ({
                            value,
                            label: t(`internEvaluation.overallAppreciation.${value}`),
                        }))}
                    />

                    <div className="space-y-2">
                        <label htmlFor="intern-appreciation-details" className={styles.label}>
                            {t("internEvaluation.appreciationDetails.label")}
                            {!readOnly && <RequiredMark/>}
                        </label>
                        <LockableInput
                            as={AutoResizeTextarea}
                            locked={readOnly}
                            id="intern-appreciation-details"
                            rows={4}
                            value={formData.appreciationDetails}
                            aria-invalid={Boolean(errors.appreciationDetails)}
                            placeholder={t("internEvaluation.appreciationDetails.placeholder")}
                            className={styles.input}
                            onChange={(event) => updateField("appreciationDetails", event.target.value)}
                        />
                        {errors.appreciationDetails && (
                            <p className="text-sm text-red-500" role="alert">
                                {t(errors.appreciationDetails)}
                            </p>
                        )}
                    </div>

                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="discussedWithIntern"
                        label={t("internEvaluation.discussedWithIntern.label")}
                        value={formData.discussedWithIntern}
                        error={errors.discussedWithIntern}
                        onChange={(value) => updateField("discussedWithIntern", value)}
                        options={[
                            {value: true, label: t("internEvaluation.common.yes")},
                            {value: false, label: t("internEvaluation.common.no")},
                        ]}
                    />

                    <div className="space-y-1">
                        <label htmlFor="intern-supervision-hours" className={styles.label}>
                            {t("internEvaluation.supervisionHoursPerWeek.label")}
                            {!readOnly && <RequiredMark/>}
                        </label>
                        <LockableInput
                            locked={readOnly}
                            id="intern-supervision-hours"
                            type="number"
                            min="0"
                            step="0.5"
                            {...decimalInputProps}
                            value={formData.supervisionHoursPerWeek}
                            aria-invalid={Boolean(errors.supervisionHoursPerWeek)}
                            className={`${styles.input} max-w-48`}
                            onChange={(event) => updateField("supervisionHoursPerWeek", event.target.value)}
                        />
                        {errors.supervisionHoursPerWeek && (
                            <p className="text-sm text-red-500" role="alert">
                                {t(errors.supervisionHoursPerWeek)}
                            </p>
                        )}
                    </div>

                    <RadioGroup
                        dark={dark}
                        required={!readOnly}
                        name="nextInternshipInterest"
                        label={t("internEvaluation.nextInternshipInterest.label")}
                        value={formData.nextInternshipInterest}
                        error={errors.nextInternshipInterest}
                        onChange={(value) => updateField("nextInternshipInterest", value)}
                        options={NEXT_INTERNSHIP_INTEREST_OPTIONS.map((value) => ({
                            value,
                            label: t(`internEvaluation.nextInternshipInterest.${value}`),
                        }))}
                    />

                    <div className="space-y-1">
                        <label htmlFor="intern-technical-training" className={styles.label}>
                            {t("internEvaluation.technicalTrainingComments.label")}
                            {!readOnly && <RequiredMark/>}
                        </label>
                        <LockableInput
                            as={AutoResizeTextarea}
                            locked={readOnly}
                            id="intern-technical-training"
                            rows={3}
                            value={formData.technicalTrainingComments}
                            aria-invalid={Boolean(errors.technicalTrainingComments)}
                            placeholder={t("internEvaluation.technicalTrainingComments.placeholder")}
                            className={styles.input}
                            onChange={(event) => updateField("technicalTrainingComments", event.target.value)}
                        />
                        {errors.technicalTrainingComments && (
                            <p className="text-sm text-red-500" role="alert">
                                {t(errors.technicalTrainingComments)}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1">
                        <label htmlFor="intern-supervisor-job-title" className={styles.label}>
                            {t("internEvaluation.supervisorJobTitle.label")}
                            {!readOnly && <RequiredMark/>}
                        </label>
                        <LockableInput
                            locked={readOnly}
                            id="intern-supervisor-job-title"
                            type="text"
                            maxLength={100}
                            value={formData.supervisorJobTitle}
                            aria-invalid={Boolean(errors.supervisorJobTitle)}
                            placeholder={t("internEvaluation.supervisorJobTitle.placeholder")}
                            className={`${styles.input} max-w-md`}
                            onChange={(event) => updateField("supervisorJobTitle", event.target.value)}
                        />
                        {errors.supervisorJobTitle && (
                            <p className="text-sm text-red-500" role="alert">
                                {t(errors.supervisorJobTitle)}
                            </p>
                        )}
                    </div>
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
                            {t("internEvaluation.cancel")}
                        </Button>
                    )}
                    {(isDirty || !isCompleted) && (
                        <Button type="submit" tone="success" dark={dark} icon="check" disabled={submitting}>
                            {submitting ? t("internEvaluation.saving") : t("internEvaluation.save")}
                        </Button>
                    )}
                    {!isDirty && extraActions}
                </div>
            )}
        </form>
    );
}

export default InternEvaluationForm;