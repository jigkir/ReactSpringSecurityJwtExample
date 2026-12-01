import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";

function InternEvaluationActions({dark, role, isSigned, isCompleted, onSign}) {
    const {t} = useTranslation();
    if (role.actionsKey !== "employer") return null;
    if (!(isCompleted && !isSigned && role.can.sign && onSign)) return null;

    return (
        <Button dark={dark} lockTone icon="edit" tone="success" onClick={onSign}>
            {t("internEvaluation.card.sign")}
        </Button>
    );
}

export default InternEvaluationActions;