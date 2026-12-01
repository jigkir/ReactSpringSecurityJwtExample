import {useCallback, useEffect, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {getInternshipCardClasses} from "../../../styles/theme/AppStyles.jsx";
import {createInitialEvaluation} from "../../../utils/evaluations/WorkplaceEvaluation.js";
import EvaluationForm from "./EvaluationForm.jsx";
import SignForm from "../../shared/documents/SignForm.jsx";
import EvaluationActions from "./EvaluationActions.jsx";
import SignedEvaluationFooter from "./SignedEvaluationFooter.jsx";
import Button from "../../../styles/ui/Button.jsx";
import Icon from "../../../styles/ui/Icon.jsx";
import {ALL, borderStatusOf} from "../../../utils/status/StatusColor.js";
import {evaluationColor, isEvaluationComplete} from "../../../utils/roles/EvaluationRole.js";
import {evaluationFilePath} from "../../../routes/AppRoutes.jsx";

function EvaluationCard({
                            evaluation = {},
                            onSave,
                            onSign,
                            dark = false,
                            devMode = false,
                            filterColor = ALL,
                            role,
                        }) {
    const {t, i18n} = useTranslation();
    const [isSigning, setIsSigning] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [savedForm, setSavedForm] = useState(null);

    const source = evaluation ?? {};

    useEffect(() => {
        setSavedForm(null);
    }, [source.form, source.updatedAt, source.complete]);

    const effectiveForm = savedForm ?? source.form ?? {};
    const normalizedEvaluation = useMemo(
        () => createInitialEvaluation(effectiveForm),
        [effectiveForm]
    );

    const isSigned = Boolean(source.signedAt);
    const isCompleted = Boolean(source.complete) || isEvaluationComplete(effectiveForm);
    const hasSavedDraft = Boolean(source.updatedAt || savedForm);
    const statusKey = isSigned || isCompleted ? "APPROVED" : "PENDING";
    const readOnly = isSigned || !role?.can.fill;

    const cardClasses = getInternshipCardClasses(dark, borderStatusOf(filterColor));
    const badgeClasses = getInternshipCardClasses(
        dark,
        evaluationColor(source) === "GREEN" ? "APPROVED" : "PENDING"
    );

    const workplaceLabel = source.companyName || t("workplaceEvaluation.card.defaultTitle");
    const studentLabel = source.studentName || t("workplaceEvaluation.card.unassignedIntern");
    const employerLabel = source.supervisorName || t("workplaceEvaluation.card.unassignedEmployer");

    const locale = i18n.resolvedLanguage?.startsWith("fr") ? "fr-CA" : "en-CA";
    const formatDate = (isoDate) =>
        new Intl.DateTimeFormat(locale, {dateStyle: "long"}).format(new Date(`${isoDate}T00:00`));
    const periodLabel = source.internshipStartDate && source.internshipEndDate
        ? t("workplaceEvaluation.card.periodValue", {
            start: formatDate(source.internshipStartDate),
            end: formatDate(source.internshipEndDate),
        })
        : t("workplaceEvaluation.card.pendingPeriod");

    const handleDirtyChange = useCallback((dirty) => {
        setIsDirty(dirty);
        if (dirty) {
            setIsSigning(false);
        }
    }, []);

    const handleSave = async (payload) => {
        const result = await onSave?.({
            ...payload,
            id: source.id ?? payload.id,
        });
        if (result?.success) {
            setSavedForm(payload);
            setIsSigning(false);
        }
        return result ?? {success: false};
    };

    const handleSignSubmit = async ({termsAccepted, password}) => {
        if (!onSign) return {success: false};

        return onSign(
            source.id ?? normalizedEvaluation.id,
            {
                ...source,
                complete: isCompleted,
                form: effectiveForm,
            },
            {termsAccepted, password}
        );
    };

    return (
        <article className={`${cardClasses.card} space-y-5!`}>
            <div className={cardClasses.topRow}>
                <div className="min-w-0 flex-1">
                    <h3 className={cardClasses.title}>{workplaceLabel}</h3>
                    <p className={cardClasses.description}>
                        {t("workplaceEvaluation.card.studentLabel", {student: studentLabel})}
                    </p>
                    <p className={cardClasses.description}>
                        {t("workplaceEvaluation.card.periodLabel", {period: periodLabel})}
                    </p>
                    <p className={cardClasses.description}>
                        {t("workplaceEvaluation.card.employerLabel", {employer: employerLabel})}
                    </p>
                </div>

                <span className={badgeClasses.statusBadge(statusKey)}>
                    {isSigned && <Icon name="lock" size={18}/>}
                    {isSigned
                        ? t("workplaceEvaluation.status.signed")
                        : isCompleted
                            ? t("workplaceEvaluation.status.completed")
                            : hasSavedDraft
                                ? t("workplaceEvaluation.status.saved")
                                : t("workplaceEvaluation.status.toFill")}
                </span>
            </div>

            <EvaluationForm
                initialData={normalizedEvaluation}
                dark={dark}
                isCompleted={isCompleted}
                readOnly={readOnly}
                onSubmit={handleSave}
                onDirtyChange={handleDirtyChange}
                extraActions={!isSigning && !isDirty && (
                    <EvaluationActions
                        dark={dark}
                        role={role}
                        isSigned={isSigned}
                        isCompleted={isCompleted}
                        onSign={() => setIsSigning(true)}
                    />
                )}
            />

            {isSigning && !isSigned && isCompleted && !isDirty && (
                <SignForm
                    dark={dark}
                    devMode={devMode}
                    onSubmit={handleSignSubmit}
                    onClose={() => setIsSigning(false)}
                    i18nPrefix="workplaceEvaluation"
                    fallbackErrorKey="workplaceEvaluation.sign.errorFailed"
                />
            )}

            {isSigned && (
                <SignedEvaluationFooter dark={dark} signedAt={source.signedAt}>
                    {role?.can.openFile && source.id != null && (
                        <Button
                            as={Link}
                            to={evaluationFilePath(role.filePath, source.id)}
                            state={{studentName: studentLabel}}
                            tone="accent"
                            lockTone
                            dark={dark}
                            icon="download"
                        >
                            {t("workplaceEvaluation.file.open")}
                        </Button>
                    )}
                </SignedEvaluationFooter>
            )}
        </article>
    );
}

export default EvaluationCard;