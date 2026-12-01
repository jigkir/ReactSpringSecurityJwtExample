import {useMemo} from "react";
import {useOutletContext, useParams} from "react-router-dom";
import {TARGET_TYPE, useCloseShownNotifications} from "../../shared/notification/NotificationsProvider.jsx";
import {getInternEvaluationRole} from "../../../utils/roles/InternEvaluationRole.js";
import PdfFilePage from "../../shared/documents/PdfFilePage.jsx";

// PDF page of one intern evaluation (employer or manager)
function InternEvaluationFile() {
    const {dark, user} = useOutletContext();
    const {id} = useParams();
    const {filePath, fetchFile} = getInternEvaluationRole(user);
    const evaluationId = Number(id);

    // Opening the evaluation closes its notification (must be memoized)
    const shownIds = useMemo(() => [evaluationId], [evaluationId]);
    useCloseShownNotifications(TARGET_TYPE.INTERN_EVALUATION, shownIds);

    return (
        <PdfFilePage
            dark={dark}
            id={evaluationId}
            backTo={filePath.replace(/\/:id$/, "")}
            titleKey="internEvaluation.title"
            subtitleKey="internEvaluation.file.subtitle"
            backKey="internEvaluation.file.back"
            docType="internEvaluation"
            fetchFile={fetchFile}
        />
    );
}

export default InternEvaluationFile;