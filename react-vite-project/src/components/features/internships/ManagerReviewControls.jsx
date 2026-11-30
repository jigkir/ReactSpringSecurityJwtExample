import {useState} from "react";
import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import AutoResizeTextarea from "../../../styles/ui/AutoResizeTextarea.jsx";
import {getSelectClass} from "../../../styles/ui/FormControls.jsx";
import {approveInternship, rejectInternship} from "../../shared/core/api/Api.jsx";

const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT = 409;

/**
 * Manager actions of one offer: approve, reject with a reason (or edit that reason), edit the offer.
 *
 *   onEdit      undefined hides the edit button
 *   onReviewed  (updated) the backend accepted the decision
 *   onError     (translationKey, mustReload) "" clears the previous error
 */
function ManagerReviewControls({internship, dark, onEdit, onReviewed, onError}) {
    const {t} = useTranslation();
    const [rejecting, setRejecting] = useState(false);
    const [comment, setComment] = useState("");
    const [busy, setBusy] = useState(false);

    const {id, title} = internship;
    const isApproved = internship.status === "APPROVED";
    const isRejected = internship.status === "REJECTED";
    const hasApplications = internship.hasApplications === true;

    const decide = async (request) => {
        setBusy(true);
        onError("");
        try {
            onReviewed(await request());
            setRejecting(false);
        } catch (err) {
            const gone = err.status === HTTP_NOT_FOUND;
            onError(gone ? "managerInternships.notFound" : "managerInternships.actionFailed",
                gone || err.status === HTTP_CONFLICT);
        } finally {
            setBusy(false);
        }
    };

    const startRejecting = () => {
        setComment(internship.rejectionComment ?? "");
        setRejecting(true);
    };

    if (hasApplications) {
        return (
            <p className={`w-full text-sm ${dark ? "text-slate-400" : "text-slate-600"}`} role="note">
                {t("managerInternships.noActionsAvailable")}
            </p>
        );
    }

    if (rejecting) {
        return (
            <div className="flex w-full flex-col gap-2 text-left">
                <label htmlFor={`reject-${id}`} className="text-sm font-semibold">
                    {t(isRejected ? "managerInternships.editRejectAsk" : "managerInternships.rejectAsk")}
                </label>
                <AutoResizeTextarea
                    id={`reject-${id}`}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={2}
                    autoFocus
                    aria-label={t("managerInternships.rejectAria")}
                    placeholder={t("managerInternships.rejectPlaceholder")}
                    className={`${getSelectClass(dark)} w-full`}
                />
                <div className="flex flex-wrap justify-end gap-2">
                    <Button tone="neutral" dark={dark} icon="close" disabled={busy}
                            onClick={() => setRejecting(false)}>
                        {t("managerInternships.cancelBtn")}
                    </Button>
                    <Button tone="success" lockTone dark={dark} icon="check" disabled={busy || !comment.trim()}
                            onClick={() => decide(() => rejectInternship(id, comment.trim()))}>
                        {t("managerInternships.confirmBtn")}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <>
            {onEdit && !isRejected && (
                <Button tone="warning" dark={dark} icon="edit" disabled={busy}
                        aria-label={t("managerInternships.editBtnAria", {title})}
                        onClick={() => onEdit(internship)}>
                    {t("managerInternships.editBtn")}
                </Button>
            )}
            {isRejected ? (
                <Button tone="warning" dark={dark} icon="edit" disabled={busy}
                        aria-label={t("managerInternships.editReasonBtnAria", {title})}
                        onClick={startRejecting}>
                    {t("managerInternships.editReasonBtn")}
                </Button>
            ) : (
                <Button tone="danger" dark={dark} icon="close" disabled={busy}
                        aria-label={t("managerInternships.rejectBtnAria", {title})}
                        onClick={startRejecting}>
                    {t("managerInternships.rejectBtn")}
                </Button>
            )}
            {!isApproved && (
                <Button tone="success" dark={dark} icon="check_circle" disabled={busy}
                        aria-label={t("managerInternships.approveBtnAria", {title})}
                        onClick={() => decide(() => approveInternship(id))}>
                    {t("managerInternships.approveBtn")}
                </Button>
            )}
        </>
    );
}

export default ManagerReviewControls;