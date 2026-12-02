/**
 * InternshipList.jsx — Internship offers of the connected role (student, employer or manager).
 *
 * Used by the Internships.jsx page of each role:
 * the offers of the session chosen in the navbar, filterable and searchable.
 *
 * The role (utils/roles/InternshipRole.js) decides what differs:
 *   student   approved offers only, apply controls on each card, offers regrouped NEW → OLD → APPLIED,
 *             "New" offers marked as viewed when the page is left
 *   employer  create / edit / delete with an inline form, offers locked by applications or a contract
 *   manager   every offer, discipline filter, approve / reject with a reason, edit with the inline form
 *
 * Props: audience "STUDENT" | "EMPLOYER" | "MANAGER"
 */

import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useOutletContext} from "react-router-dom";
import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import Icon from "../../../styles/ui/Icon.jsx";
import {getPostInternshipClasses} from "../../../styles/theme/AppStyles.jsx";
import PageHeader from "../../shared/layout/PageHeader.jsx";
import {TARGET_TYPE, useNotifications} from "../../shared/notification/NotificationsProvider.jsx";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";
import {useDelayedReorder} from "../../../utils/hooks/useDelayedReorder.js";
import {useCloseNotificationsOfItems} from "../../../utils/hooks/useCloseNotificationsOfItems.js";
import {useMarkViewedOnLeave} from "../../../utils/hooks/useMarkViewedOnLeave.js";
import {useSession} from "../../../utils/session/useSession.js";
import {INTERNSHIP_ROLES} from "../../../utils/roles/InternshipRole.js";
import {ALL, borderStatusOf} from "../../../utils/status/StatusColor.js";
import ApplyControls from "./ApplyControls.jsx";
import InternshipCard from "./InternshipCard.jsx";
import InternshipFilters, {useInternshipFilters} from "./InternshipFilters.jsx";
import InternshipForm from "./InternshipForm.jsx";
import InternshipListBody from "./InternshipListBody.jsx";
import ManagerReviewControls from "./ManagerReviewControls.jsx";
import {orderByApplication, useStudentApplications} from "./useStudentApplications.js";
import {useInternshipEditor, useInternshipLocks} from "./useInternshipEditor.js";

const NONE = [];

function InternshipList({audience}) {
    const {dark} = useOutletContext();
    const {t, i18n} = useTranslation();
    const {refresh: refreshNotifications} = useNotifications();
    const {selectedSession} = useSession();
    const s = getPostInternshipClasses(dark);
    const role = INTERNSHIP_ROLES[audience];
    const lang = i18n.resolvedLanguage ?? i18n.language;
    const formRef = useRef(null);
    const [reviewError, setReviewError] = useState(""); // translation key

    // ── Data ──────────────────────────────────────────────────────────────────
    // null from the loader = sessions still loading. The language is a dependency
    // because the backend answers in the current language.
    const fetchInternships = useCallback(async () => {
        if (!selectedSession) return null;
        return role.select(await role.fetchList(selectedSession.id));
    }, [role, selectedSession, lang]);

    const {items: internships, setItems: setInternships, failed, reload} = useLoadedList(fetchInternships);
    const applications = useStudentApplications(role.can.apply, selectedSession);
    // Locks come from employer endpoints: only the role that can delete needs them
    const {locks, locksFailed} = useInternshipLocks(role.can.delete);
    const editor = useInternshipEditor(setInternships, role.update);

    useCloseNotificationsOfItems(TARGET_TYPE.INTERNSHIP_OFFER, internships);

    // ── Filters and order ─────────────────────────────────────────────────────
    const filters = useInternshipFilters(
        internships, role.can.apply ? applications.appliedIds : null, role.statusRanks);
    const visible = filters.visible ?? NONE;
    const shown = useMemo(
        () => (role.can.apply ? orderByApplication(visible, applications.appliedIds) : visible),
        [role, visible, applications.appliedIds]);
    const [displayed, listRef] = useDelayedReorder(internships === null ? null : shown, {
        source: internships,
        resetKey: JSON.stringify([filters.search, filters.status, filters.discipline, filters.sort,
            filters.applied, applications.cvs !== null])
    });

    useMarkViewedOnLeave(role.can.apply ? shown.filter((i) => !i.viewed).map((i) => i.id) : NONE);

    // Bring the inline form into view when it opens
    useEffect(() => {
        if (editor.form) formRef.current?.scrollIntoView({behavior: "smooth", block: "start"});
    }, [editor.form]);

    // ── Permissions ───────────────────────────────────────────────────────────
    // Offers of past sessions are archives; until the locks are known nothing is editable or deletable
    const isTargetSession = Boolean(selectedSession?.target);
    const canEdit = (i) => role.can.edit && isTargetSession && locks && !locks.withApplications.has(i.id);
    const canDelete = (i) => role.can.delete && locks && !locks.withContract.has(i.id);

    // ── Render ────────────────────────────────────────────────────────────────
    const handleApplicationChanged = async () => {
        await applications.reloadApplications();
        void refreshNotifications();
    };

    const handleReviewed = (updated) => {
        setInternships((prev) => prev.map((i) => (i.id === updated.id ? {...i, ...updated} : i)));
        void refreshNotifications();
    };

    const handleReviewError = (key, mustReload) => {
        setReviewError(key);
        if (mustReload) void reload();
    };

    const studentCardProps = (internship) => {
        const application = applications.applicationByInternship.get(internship.id);
        return {
            borderStatus: borderStatusOf(filters.applied),
            viewed: internship.viewed,
            application,
            bottomFooter: applications.cvs !== null && (
                <ApplyControls
                    dark={dark}
                    cvs={applications.cvs}
                    letters={applications.letters}
                    transcripts={applications.transcripts}
                    internshipId={internship.id}
                    application={application}
                    onChanged={handleApplicationChanged}
                    onLettersChanged={applications.reloadLetters}
                    onTranscriptsChanged={applications.reloadTranscripts}
                    hired={applications.hired}
                />
            ),
        };
    };

    const employerCardProps = (internship) => ({
        OnEdit: canEdit(internship) ? editor.openEdit : undefined,
        OnDelete: canDelete(internship) ? editor.remove : undefined,
        showStatusBorder: filters.status !== ALL,
        applicationCount: locks?.applicationCounts[internship.id],
    });

    const managerCardProps = (internship) => ({
        showStatusBorder: filters.status !== ALL,
        bottomFooter: (
            <ManagerReviewControls
                internship={internship}
                dark={dark}
                onEdit={isTargetSession ? editor.openEdit : undefined}
                onReviewed={handleReviewed}
                onError={handleReviewError}
            />
        ),
    });

    const cardPropsOf = (internship) => {
        if (role.can.apply) return studentCardProps(internship);
        if (role.can.review) return managerCardProps(internship);
        return employerCardProps(internship);
    };

    const renderCard = (internship) => (
        <InternshipCard
            key={internship.id}
            internship={internship}
            dark={dark}
            {...role.cardDefaults}
            {...cardPropsOf(internship)}
        />
    );

    return (
        // No fixed height and no inner scroll: the page scroll bar is the only one
        <div className={s.page}>
            <PageHeader dark={dark} title={t(role.titleKey)} subtitle={role.subtitleKey && t(role.subtitleKey)}>
                {role.can.create && isTargetSession && !editor.form && (
                    <Button tone="primary" size="lg" dark={dark} onClick={editor.openCreate} className="shrink-0">
                        {t("postInternship.addBtn")}
                    </Button>
                )}
            </PageHeader>

            {editor.form && (
                <div ref={formRef} className="scroll-mt-20">
                    <InternshipForm
                        key={editor.form.internship?.id ?? "new"}
                        onClose={editor.closeForm}
                        onSubmitInternship={editor.save}
                        internship={editor.form.internship}
                        dark={dark}
                    />
                </div>
            )}

            <div className={s.listSection}>
                {role.listTitleKey && <h2 className={s.listHeading}>{t(role.listTitleKey)}</h2>}

                {role.can.apply && isTargetSession && applications.hired && (
                    <p className={s.infoBanner} role="note">
                        <Icon name="check_circle" size={20}/>
                        {t("studentInternship.hiredNote")}
                    </p>
                )}

                {internships?.length > 0 && (
                    <InternshipFilters dark={dark} filters={filters} statusPage={role.statusPage} {...role.toolbar}/>
                )}

                <div ref={listRef} className={s.scrollArea}>
                    {locksFailed && <p className={s.errorText}>{t("postInternship.countError")}</p>}
                    {editor.actionError && <p className={s.errorText} role="alert">{t(editor.actionError)}</p>}
                    {reviewError && <p className={s.errorText} role="alert">{t(reviewError)}</p>}
                    <InternshipListBody s={s} dark={dark} items={internships} failed={failed}
                                        visibleCount={displayed?.length ?? 0} keys={role.listKeys} onRetry={reload}>
                        {(displayed ?? []).map(renderCard)}
                    </InternshipListBody>
                </div>
            </div>
        </div>
    );
}

export default InternshipList;