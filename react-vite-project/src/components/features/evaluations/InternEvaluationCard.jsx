import {useState} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {getInternshipCardClasses} from "../../../styles/theme/AppStyles.jsx";
import {
    createInitialInternEvaluation,
    INTERN_EVALUATION_CRITERIA,
} from "../../../utils/evaluations/InternEvaluation.js";
import InternEvaluationForm from "./InternEvaluationForm.jsx";
import InternEvaluationActions from "./InternEvaluationActions.jsx";
import SignForm from "../../shared/documents/SignForm.jsx";
import Button from "../../../styles/ui/Button.jsx";
import {ALL, borderStatusOf} from "../../../utils/status/StatusColor.js";
import {internEvaluationColor} from "../../../utils/roles/InternEvaluationRole.js";
import {evaluationFilePath} from "../../../routes/AppRoutes.jsx";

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
    const [isEditing, setIsEditing] = useState(false);
    const [isSigning, setIsSigning] = useState(false);

    const source = evaluation ?? {};
    const normalizedEvaluation = createInitialInternEvaluation(source.form ?? {});

    const isSigned = Boolean(source.signedAt);
    const isCompleted = Boolean(source.complete);
    const statusKey = isSigned || isCompleted ? "APPROVED" : "PENDING";

    const cardClasses = getInternshipCardClasses(dark, borderStatusOf(filterColor));
    const badgeClasses = getInternshipCardClasses(
        dark,
        internEvaluationColor(source) === "GREEN" ? "APPROVED" : "PENDING"
    );

    const answeredCriteriaCount = INTERN_EVALUATION_CRITERIA.filter(({key}) =>
        Boolean(normalizedEvaluation.ratings?.[key])
    ).length;

    const studentLabel =
        source.studentName ||
        source.internName ||
        t("internEvaluation.card.unassignedIntern");

    const datesLabel =
        source.internshipStartDate && source.internshipEndDate
            ? `${source.internshipStartDate} – ${source.internshipEndDate}`
            : source.internshipTitle || t("internEvaluation.card.pendingPeriod");

    const handleSave = async (payload) => {
        const result = await onSave?.({
            ...payload,
            id: source.id ?? payload.id,
        });
        if (result?.success) setIsEditing(false);
        return result ?? {success: false};
    };

    const handleSignSubmit = async ({termsAccepted, password}) => {
        if (!onSign) return {success: false};

        return onSign(
            source.id,
            evaluation,
            {termsAccepted, password}
        );
    };

    if (isEditing && !isSigned) {
        return (
            <div className={cardClasses.card}>
                <InternEvaluationForm
                    initialData={normalizedEvaluation}
                    dark={dark}
                    onSubmit={handleSave}
                    onCancel={() => setIsEditing(false)}
                />
            </div>
        );
    }

    if (isSigning && !isSigned && isCompleted) {
        return (
            <div className={cardClasses.card}>
                <SignForm
                    dark={dark}
                    devMode={devMode}
                    onSubmit={handleSignSubmit}
                    onClose={() => setIsSigning(false)}
                    i18nPrefix="internEvaluation"
                    fallbackErrorKey="internEvaluation.sign.errorFailed"
                />
            </div>
        );
    }

    return (
        <article className={cardClasses.card}>
            <div className={cardClasses.topRow}>
                <div className="min-w-0 flex-1">
                    <h3 className={cardClasses.title}>{studentLabel}</h3>
                    <p className={cardClasses.description}>
                        {source.internshipTitle ? `${source.internshipTitle} • ` : ""}
                        {datesLabel}
                    </p>
                    <p className={cardClasses.description}>
                        {isSigned
                            ? t("internEvaluation.card.signedAt", {date: source.signedAt})
                            : source.updatedAt
                                ? t("internEvaluation.card.savedAt", {date: source.updatedAt})
                                : t("internEvaluation.card.toFill")}
                    </p>
                </div>

                <span className={badgeClasses.statusBadge(statusKey)}>
                    {isSigned
                        ? t("internEvaluation.status.signed")
                        : isCompleted
                            ? t("internEvaluation.status.completed")
                            : source.updatedAt
                                ? t("internEvaluation.status.saved")
                                : t("internEvaluation.status.toFill")}
                </span>
            </div>

            <p className={cardClasses.description}>
                {normalizedEvaluation.appreciationDetails ||
                    t("internEvaluation.card.noCommentsYet")}
            </p>

            <div className={cardClasses.detailsRow}>
                <span className={cardClasses.detailBadge}>
                    {t("internEvaluation.card.criteriaProgress", {
                        answered: answeredCriteriaCount,
                        total: INTERN_EVALUATION_CRITERIA.length,
                    })}
                </span>

                <span className={cardClasses.detailBadge}>
                    {normalizedEvaluation.supervisionHoursPerWeek !== ""
                        ? t("internEvaluation.card.supervisionHours", {
                            hours: normalizedEvaluation.supervisionHoursPerWeek,
                        })
                        : t("internEvaluation.card.supervisionHoursMissing")}
                </span>
            </div>

            <div className={`${cardClasses.detailsRow} justify-end`}>
                <InternEvaluationActions
                    dark={dark}
                    role={role}
                    isSigned={isSigned}
                    isCompleted={isCompleted}
                    hasProgress={Boolean(source.updatedAt)}
                    onEdit={() => {
                        setIsSigning(false);
                        setIsEditing(true);
                    }}
                    onSign={() => {
                        setIsEditing(false);
                        setIsSigning(true);
                    }}
                />
                {isSigned && role?.can.openFile && (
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
            </div>
        </article>
    );
}

export default InternEvaluationCard;