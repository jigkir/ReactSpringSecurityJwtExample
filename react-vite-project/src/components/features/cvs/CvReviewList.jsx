import {useCallback, useMemo, useState} from "react";
import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import AutoResizeTextarea from "../../../styles/ui/AutoResizeTextarea.jsx";
import {getSelectClass, SearchInput} from "../../../styles/ui/FormControls.jsx";
import DocumentListShell from "../../shared/documents/DocumentListShell.jsx";
import DocumentRow, {getRowListClass, ROW_BTN} from "../../shared/documents/DocumentRow.jsx";
import {approveCv, getManagerCvFile, getPublicCvs, rejectCv} from "../../shared/core/api/Api.jsx";
import {getCvDocumentsClasses} from "../../../styles/theme/AppStyles.jsx";
import {
    TARGET_TYPE,
    useCloseShownNotifications,
    useNotifications
} from "../../shared/notification/NotificationsProvider.jsx";
import {blobUrlFromFile, formatDate} from "../../../utils/documents/Documents.js";
import {CV_SORT_OPTIONS, StatusColorSelect, useCvFilters} from "../../../utils/sorting/Sort.jsx";
import {ALL} from "../../../utils/status/StatusColor.js";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";
import {useToggleSet} from "../../../utils/hooks/useToggleSet.js";
import {useSession} from "../../../utils/session/useSession.js";


// Fetches the CV file for a given id and turns it into a blob URL
// that the row's preview (e.g. an iframe/PDF viewer) can display.
const getUrl = async (id) => blobUrlFromFile(await getManagerCvFile(id));

// Documents that have never been reviewed have no status from the API,
// so we treat them as PENDING by default.
const statusOf = (doc) => doc.status ?? "PENDING";

/**
 * Manager-facing page listing every CV uploaded for the selected session.
 * The manager can preview a CV, approve it, or refuse it with a comment.
 *
 * @param {boolean} dark - whether the dark theme is active
 */
function CvReviewList({dark}) {
    const {t, i18n} = useTranslation();
    // Used to refresh the notification badge after a CV has been reviewed
    const {refresh: refreshNotifications} = useNotifications();
    // Theme-aware class names for the CV documents UI
    const th = getCvDocumentsClasses(dark);

    // The session (e.g. internship term) currently selected by the manager
    const {selectedSession} = useSession();

    // Current UI language; used as a dependency so the list reloads when it changes
    const lang = i18n.resolvedLanguage ?? i18n.language;

    // Loader passed to useLoadedList. Returns null while no session is selected.
    // `lang` is a dependency so the list is refetched when the language changes.
    const loadCvs = useCallback(async () => {
        return selectedSession ? getPublicCvs(selectedSession.id) : null;
    }, [selectedSession, lang]);

    // docs: list of CVs (null while loading), failed: true if the load failed,
    // reload: re-runs the loader
    const {items: docs, setItems: setDocs, failed, reload} = useLoadedList(loadCvs);
    // Search / status / discipline / sort state and the resulting filtered list
    const filters = useCvFilters(docs);

    // IDs of the CVs currently on screen, used to mark their notifications as read/closed
    const shownCvIds = useMemo(() => (docs ? docs.map((doc) => doc.id) : null), [docs]);
    useCloseShownNotifications(TARGET_TYPE.CV, shownCvIds);

    // Set of row ids whose preview is currently expanded
    const previews = useToggleSet();
    // Id of the CV with an action in progress (disables its buttons)
    const [busyId, setBusyId] = useState(null);
    // Id of the CV whose refusal form is currently open
    const [confirmId, setConfirmId] = useState(null);
    // Text typed in the refusal comment textarea
    const [refuseComment, setRefuseComment] = useState("");
    // i18n key of the error message to show above the list ("" = no error)
    const [actionError, setActionError] = useState("");

    const selectClass = getSelectClass(dark);
    const textareaClass = `${selectClass} w-full md:w-64`;

    // Rows get a coloured border only when a specific status filter is active
    const bordered = filters.status !== ALL;

    // While docs are still loading, `shown` stays null so the shell can show a loading state
    const shown = docs === null ? null : filters.visible;


    /**
     * Approves or refuses a CV, then updates the local list with the server response.
     *
     * @param {object} doc - the CV being reviewed
     * @param {"approve"|"refuse"} action - the decision taken
     */
    const decide = async (doc, action) => {
        setBusyId(doc.id);
        setActionError("");
        try {
            // A refusal requires a (trimmed) comment explaining why
            const updated = action === "refuse"
                ? await rejectCv(doc.id, refuseComment.trim())
                : await approveCv(doc.id);
            // Merge the updated fields into the matching CV without refetching everything
            setDocs((prev) => prev.map((d) => (d.id === doc.id ? {...d, ...updated} : d)));
            void refreshNotifications();
        } catch (e) {
            if (e.status === 409) {
                // Conflict: another manager already reviewed this CV, so resync the list
                setActionError("cvDocuments.alreadyReviewed");
                await reload();
            } else {
                setActionError("cvDocuments.errorAction");
            }
        } finally {
            // Always reset the busy state and close/clear the refusal form
            setBusyId(null);
            setConfirmId(null);
            setRefuseComment("");
        }
    };


    // Opens the refusal form for a CV, pre-filling the previous comment when editing one
    const startRefuse = (doc) => {
        setConfirmId(doc.id);
        setRefuseComment(doc.rejectionComment ?? "");
    };

    // Closes the refusal form and discards the typed comment
    const cancelRefuse = () => {
        setConfirmId(null);
        setRefuseComment("");
    };

    /**
     * Builds the action buttons for one row.
     * Two modes: the refusal form (comment + confirm/cancel), or the normal buttons.
     */
    const renderActions = (doc, status, busy) => {
        const isRejected = status === "REJECTED";

        // Mode 1: the refusal form is open for this CV
        if (confirmId === doc.id) {
            return (
                <>
                    {/* Prompt text differs when editing an existing refusal comment */}
                    <span className={`${th.confirmText} @2xl:text-right`}>
                        {t(isRejected ? "cvDocuments.editRefuseAsk" : "cvDocuments.refuseAsk")}
                    </span>
                    <AutoResizeTextarea
                        value={refuseComment}
                        onChange={(e) => setRefuseComment(e.target.value)}
                        rows={2}
                        placeholder={t("cvDocuments.refuseCommentPlaceholder")}
                        aria-label={t("cvDocuments.refuseCommentPlaceholder")}
                        className={textareaClass}
                    />
                    {/* Confirm is disabled until a non-empty comment is entered */}
                    <Button tone="danger" dark={dark} icon="check_circle" autoFocus className={ROW_BTN}
                            disabled={busy || !refuseComment.trim()}
                            onClick={() => decide(doc, "refuse")}>
                        {t("cvDocuments.confirmBtn")}
                    </Button>
                    <Button tone="neutral" dark={dark} icon="close" disabled={busy} className={ROW_BTN}
                            onClick={cancelRefuse}>
                        {t("cvDocuments.cancelBtn")}
                    </Button>
                </>
            );
        }

        // Mode 2: default buttons
        return (
            <>

                {/* Approve is hidden once the CV is already approved */}
                {status !== "APPROVED" && (
                    <Button tone="success" dark={dark} icon="check_circle" disabled={busy} className={ROW_BTN}
                            onClick={() => decide(doc, "approve")}
                            aria-label={`${t("cvDocuments.approveBtn")} : ${doc.fileName}`}>
                        {t("cvDocuments.approveBtn")}
                    </Button>
                )}
                {isRejected ? (
                    // Already refused: the manager can only edit the refusal comment
                    <Button tone="neutral" dark={dark} icon="edit" disabled={busy} className={ROW_BTN}
                            onClick={() => startRefuse(doc)}
                            aria-label={`${t("cvDocuments.editCommentBtn")} : ${doc.fileName}`}>
                        {t("cvDocuments.editCommentBtn")}
                    </Button>
                ) : !doc.usedInApplication && (
                    // Refusing is not allowed once the CV is used in an application,
                    // so the button is only shown when it is not
                    <Button tone="danger" dark={dark} icon="close" disabled={busy} className={ROW_BTN}
                            onClick={() => startRefuse(doc)}
                            aria-label={`${t("cvDocuments.refuseBtn")} : ${doc.fileName}`}>
                        {t("cvDocuments.refuseBtn")}
                    </Button>
                )}
            </>
        );
    };


    // Filter bar (search, status, discipline, sort), hidden while loading or on error
    const toolbar = docs !== null && !failed && (
        <div
            className={`flex flex-wrap items-center gap-2 px-6 py-3 border-b ${dark ? "border-slate-700" : "border-gray-200"}`}>
            <SearchInput
                dark={dark}
                value={filters.search}
                onChange={filters.setSearch}
                placeholder={t("cvDocuments.searchPlaceholder")}
                ariaLabel={t("cvDocuments.searchAria")}
                clearAriaLabel={t("cvDocuments.clearSearchAria")}
            />
            <StatusColorSelect dark={dark} value={filters.status} onChange={filters.setStatus} page="managerCv"
                               ariaLabel={t("cvDocuments.statusAria")}/>
            {/* Discipline filter: options are derived from the loaded CVs */}
            <select value={filters.discipline} onChange={(e) => filters.setDiscipline(e.target.value)}
                    className={selectClass} aria-label={t("cvDocuments.disciplineAria")}>
                <option value="ALL">{t("cvDocuments.allDisciplines")}</option>
                {filters.disciplines.map((d) => (
                    <option key={d} value={d}>{t(`disciplines.${d.toLowerCase()}`, {defaultValue: d})}</option>
                ))}
            </select>
            {/* Sort order selector */}
            <select value={filters.sort} onChange={(e) => filters.setSort(e.target.value)}
                    className={selectClass} aria-label={t("cvDocuments.sortAria")}>
                {CV_SORT_OPTIONS.map(([value, key]) => (
                    <option key={value} value={value}>{t(key)}</option>
                ))}
            </select>
        </div>
    );


    // The list of CV rows; only rendered when at least one CV matches the filters
    const rows = shown?.length > 0 && (
        <ul className={getRowListClass(dark, {bordered})}>
            {shown.map((doc) => {
                const status = statusOf(doc);
                // True while an approve/refuse request is running for this row
                const busy = busyId === doc.id;
                const {student} = doc;
                return (
                    <DocumentRow
                        key={doc.id}
                        doc={{...doc, docType: "CV"}}
                        dark={dark}
                        bordered={bordered}
                        audience="manager"
                        status={status}
                        busy={busy}
                        isOpen={previews.has(doc.id)}
                        onToggle={() => previews.toggle(doc.id)}
                        getUrl={getUrl}
                        details={
                            <>
                                {/* Student identity line: name, student number, email, discipline */}
                                {student && (
                                    <p className={`${th.meta} font-medium`}>
                                        {student.firstName} {student.lastName}
                                        {" · "}{student.studentId}
                                        {" · "}{student.email}
                                        {" · "}{t(`disciplines.${(student.discipline ?? "").toLowerCase()}`, {defaultValue: student.discipline})}
                                    </p>
                                )}
                                <p className={`${th.meta} first-letter:uppercase`}>
                                    {t("cvDocuments.uploadedOn")} {formatDate(doc.uploadedAt)}
                                </p>
                            </>
                        }
                        actions={renderActions(doc, status, busy)}
                    />
                );
            })}
        </ul>
    );

    // The shell handles the title, loading / error / empty states and the action error banner;
    // the rows are rendered as its children when there is something to show
    return (
        <DocumentListShell
            dark={dark}
            title={t("cvDocuments.titleManager")}
            items={shown}
            failed={failed}
            onRetry={reload}
            emptyText={t("cvDocuments.emptyManager")}
            actionError={actionError}
            toolbar={toolbar}
        >
            {rows}
        </DocumentListShell>
    );
}

export default CvReviewList;