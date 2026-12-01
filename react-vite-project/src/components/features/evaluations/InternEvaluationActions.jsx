import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";

function InternEvaluationActions({dark, role, isSigned, isCompleted, hasProgress, onEdit, onSign}) {
    const {t} = useTranslation();
    if (role.actionsKey !== "employer") return null;

    return (
        <div className="flex flex-wrap justify-end gap-2">
            {!isSigned && role.can.fill && (
                <Button tone="warning" icon="edit" dark={dark} onClick={onEdit}>
                    {isCompleted || hasProgress
                        ? t("internEvaluation.card.reviewOrEdit")
                        : t("internEvaluation.card.fillEvaluation")}
                </Button>
            )}
            {isCompleted && !isSigned && role.can.sign && onSign && (
                <Button dark={dark} lockTone icon="edit" tone="success" onClick={onSign}>
                    {t("internEvaluation.card.sign")}
                </Button>
            )}
        </div>
    );
}

export default InternEvaluationActions;