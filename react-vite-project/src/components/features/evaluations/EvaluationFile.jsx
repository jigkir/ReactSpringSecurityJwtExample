import {useMemo} from "react";
import {useOutletContext, useParams} from "react-router-dom";
import {TARGET_TYPE, useCloseShownNotifications} from "../../shared/notification/NotificationsProvider.jsx";
import {getEvaluationRole} from "../../../utils/roles/EvaluationRole.js";
import PdfFilePage from "../../shared/documents/PdfFilePage.jsx";

// PDF page of one workplace evaluation (teacher or manager)
function EvaluationFile() {
    const {dark, user} = useOutletContext();
    const {id} = useParams();
    const {filePath, fetchFile} = getEvaluationRole(user);
    const evaluationId = Number(id);

    // Opening the evaluation closes its notification (must be memoized)
    const shownIds = useMemo(() => [evaluationId], [evaluationId]);
    useCloseShownNotifications(TARGET_TYPE.WORKPLACE_EVALUATION, shownIds);

    return (
        <PdfFilePage
            dark={dark} id={evaluationId} backTo={filePath.replace(/\/:id$/, "")}
            titleKey="workplaceEvaluation.title" subtitleKey="workplaceEvaluation.file.subtitle"
            backKey="workplaceEvaluation.file.back" docType="evaluation"
            fetchFile={fetchFile}
        />
    );
}

export default EvaluationFile;