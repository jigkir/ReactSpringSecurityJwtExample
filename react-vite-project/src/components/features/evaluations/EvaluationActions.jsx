import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";

function EvaluationActions({dark, role, isSigned, isCompleted, onSign}) {
    const {t} = useTranslation();
    if (role.actionsKey !== "teacher") return null;
    if (!(isCompleted && !isSigned && role.can.sign && onSign)) return null;

    return (
        <Button dark={dark} lockTone icon="edit" tone="success" onClick={onSign}>
            {t("workplaceEvaluation.card.sign")}
        </Button>
    );
}

export default EvaluationActions;