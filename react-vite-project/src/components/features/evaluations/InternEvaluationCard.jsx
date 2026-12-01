import {useCallback, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {getInternshipCardClasses} from "../../../styles/theme/AppStyles.jsx";
import {createInitialInternEvaluation} from "../../../utils/evaluations/InternEvaluation.js";
import InternEvaluationForm from "./InternEvaluationForm.jsx";
import InternEvaluationActions from "./InternEvaluationActions.jsx";
import SignForm from "../../shared/documents/SignForm.jsx";
import Button from "../../../styles/ui/Button.jsx";
import {ALL, borderStatusOf} from "../../../utils/status/StatusColor.js";
import {internEvaluationColor} from "../../../utils/roles/InternEvaluationRole.js";
import {evaluationFilePath} from "../../../routes/AppRoutes.jsx";
import SignedEvaluationFooter from "./SignedEvaluationFooter.jsx";
import Icon from "../../../styles/ui/Icon.jsx";

function InternEvaluationCard({
                                  evaluation = {},
                                  onSave,
                                  onSign,
                                  dark = false,
                                  devMode = false,
                                  filterColor = ALL,
                                  role,
                              }) {
    const {t} = useTranslation();
    const [isSigning, setIsSigning] = useState(false);
    const [isDirty, setIsDirty] = useState(false);

    const source = evaluation ?? {};
    const normalizedEvaluation = useMemo(
        () => createInitialInternEvaluation(source.form ?? {}),
        [source.form]
    );

    const isSigned = Boolean(source.signedAt);
    const isCompleted = Boolean(source.complete);
    const statusKey = isSigned || isCompleted ? "APPROVED" : "PENDING";
    const readOnly = isSigned || !role?.can.fill;

    const cardClasses = getInternshipCardClasses(dark, borderStatusOf(filterColor));
    const badgeClasses = getInternshipCardClasses(
        dark,
        internEvaluationColor(source) === "GREEN" ? "APPROVED" : "PENDING"
    );

    const studentLabel =
        source.studentName ||
        source.internName ||
        t("internEvaluation.card.unassignedIntern");

    const datesLabel =
        source.internshipStartDate && source.internshipEndDate
            ? `${source.internshipStartDate} – ${source.internshipEndDate}`
            : source.internshipTitle || t("internEvaluation.card.pendingPeriod");

    const handleDirtyChange = useCallback((dirty) => {
        setIsDirty(dirty);
        if (dirty) {
            setIsSigning(false);
        }
    }, []);

    const handleSave = async (payload) => {
        const result = await onSave?.({...payload, id: source.id ?? payload.id});
        if (result?.success) {
            setIsSigning(false);
        }
        return result ?? {success: false};
    };

    const handleSignSubmit = async ({termsAccepted, password}) => {
        if (!onSign) return {success: false};
        return onSign(source.id, evaluation, {termsAccepted, password});
    };

    return (
        <article className={`${cardClasses.card} space-y-5!`}>
            {/* Header */}
            <div className={cardClasses.topRow}>
                <div className="min-w-0 flex-1">
                    <h3 className={cardClasses.title}>{studentLabel}</h3>
                    <p className={cardClasses.description}>
                        {source.internshipTitle ? `${source.internshipTitle} • ` : ""}
                        {datesLabel}
                    </p>
                    {!isSigned && (
                        <p className={cardClasses.description}>
                            {source.updatedAt
                                ? t("internEvaluation.card.savedAt", {date: source.updatedAt})
                                : t("internEvaluation.card.toFill")}
                        </p>
                    )}
                </div>

                <span className={badgeClasses.statusBadge(statusKey)}>
                    {isSigned && <Icon name="lock" size={18}/>}
                    {isSigned
                        ? t("internEvaluation.status.signed")
                        : isCompleted
                            ? t("internEvaluation.status.completed")
                            : source.updatedAt
                                ? t("internEvaluation.status.saved")
                                : t("internEvaluation.status.toFill")}
                </span>
            </div>

            {/* The form is always visible (read-only once signed, or for the manager) */}
            <InternEvaluationForm
                initialData={normalizedEvaluation}
                dark={dark}
                isCompleted={isCompleted}
                readOnly={readOnly}
                onSubmit={handleSave}
                onDirtyChange={handleDirtyChange}
                extraActions={!isSigning && !isDirty && (
                    <InternEvaluationActions
                        dark={dark}
                        role={role}
                        isSigned={isSigned}
                        isCompleted={isCompleted}
                        onSign={() => setIsSigning(true)}
                    />
                )}
            />

            {/* Sign form */}
            {isSigning && !isSigned && isCompleted && !isDirty && (
                <SignForm
                    dark={dark}
                    devMode={devMode}
                    onSubmit={handleSignSubmit}
                    onClose={() => setIsSigning(false)}
                    i18nPrefix="internEvaluation"
                    fallbackErrorKey="internEvaluation.sign.errorFailed"
                />
            )}

            {isSigned && (
                <SignedEvaluationFooter dark={dark} signedAt={source.signedAt}>
                    {role?.can.openFile && (
                        <Button
                            as={Link}
                            to={evaluationFilePath(role.filePath, evaluation.id)}
                            state={{studentName: evaluation.studentName}}
                            tone="accent"
                            lockTone
                            dark={dark}
                            icon="download"
                        >
                            {t("internEvaluation.file.open")}
                        </Button>
                    )}
                </SignedEvaluationFooter>
            )}
        </article>
    );
}

export default InternEvaluationCard;