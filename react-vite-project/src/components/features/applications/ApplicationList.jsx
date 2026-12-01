import {useCallback, useEffect, useMemo, useState} from "react";
import {useOutletContext, useSearchParams} from "react-router-dom";
import {useTranslation} from "react-i18next";
import ApplicationCard from "./ApplicationCard.jsx";
import Icon from "../../../styles/ui/Icon.jsx";
import Button from "../../../styles/ui/Button.jsx";
import {getMutedText, getPostInternshipClasses, getSecondaryMutedText} from "../../../styles/theme/AppStyles.jsx";
import {
    getApplicationCv,
    getApplications,
    getEmployerInternships,
    offerInternshipsToStudents
} from "../../shared/core/api/Api.jsx";
import {base64ToBlobUrl} from "../../../utils/documents/Documents.js";
import {matchesSearch, StatusColorSelect, toNum, useColorFilter} from "../../../utils/sorting/Sort.jsx";
import {translateWarning} from "../../../utils/forms/CommonFields.jsx";
import {ALL, colorOf, matchesColor} from "../../../utils/status/StatusColor.js";
import {
    TARGET_TYPE,
    useCloseShownNotifications,
    useNotifications
} from "../../shared/notification/NotificationsProvider.jsx";
import {usePolling} from "../../../utils/hooks/usePolling.js";
import {useDelayedReorder} from "../../../utils/hooks/useDelayedReorder.js";
import {useSession} from "../../../utils/session/useSession.js";
import {useNewApplications} from "../../../utils/hooks/useNewApplications.js";


const compareApplications = (isNew) => (a, b) =>
    Number(isNew(b)) - Number(isNew(a)) || (toNum(b.id) ?? 0) - (toNum(a.id) ?? 0);

const canHireApplication = (application) =>
    application.employerDecision !== "INTERNSHIP_OFFERED" && application.employerDecision !== "REJECTED";

function DelayedCards({items, source, resetKey, renderCard}) {
    const [displayed, listRef] = useDelayedReorder(items, {source, resetKey});
    return <div ref={listRef} className="space-y-3">{displayed.map(renderCard)}</div>;
}

function Applications({user}) {
    const {dark} = useOutletContext();
    const {t, i18n} = useTranslation();
    const {refresh} = useNotifications();
    const [searchParams] = useSearchParams();
    const s = getPostInternshipClasses(dark);
    const isLoggedIn = Boolean(user?.isLoggedIn);

    const {selectedSession} = useSession();
    const {register, isNew: isNewApp, clear: clearNew, markAsSeen, version: newVersion} = useNewApplications();

    const [applications, setApplications] = useState(null);
    const [internships, setInternships] = useState([]);
    const [loadFailed, setLoadFailed] = useState(false);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useColorFilter("status");
    const [internshipFilter, setInternshipFilter] = useState(() => searchParams.get("internship") ?? ALL);
    const [openPreviewIds, setOpenPreviewIds] = useState([]);

    const [hireGroupId, setHireGroupId] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);
    const [hiring, setHiring] = useState(false);
    const [hireSuccess, setHireSuccess] = useState(null);
    const [hireError, setHireError] = useState(null);

    const shownApplicationIds = useMemo(
        () => (applications ? applications.map((application) => application.id) : null),
        [applications]);
    useCloseShownNotifications(TARGET_TYPE.INTERNSHIP_APPLICATION, shownApplicationIds);

    const controlClass = `rounded-lg border px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
        dark ? "bg-slate-700 border-slate-600 text-white placeholder-slate-400" : "bg-white border-gray-300 text-gray-900"
    }`;

    const lang = i18n.resolvedLanguage ?? i18n.language;

    const load = useCallback(async () => {
        if (!selectedSession) return;
        const sessionId = selectedSession.id;
        try {
            const [apps, offers] = await Promise.all([getApplications(sessionId), getEmployerInternships(sessionId)]);
            setApplications(Array.isArray(apps) ? apps : []);
            setInternships(Array.isArray(offers) ? offers : []);
            setLoadFailed(false);
        } catch {
            setLoadFailed(true);
        }
    }, [selectedSession, lang]);

    useEffect(() => {
        if (isLoggedIn) void load();
    }, [isLoggedIn, load]);

    usePolling(load, isLoggedIn && !hiring);

    useEffect(() => {
        if (!applications) return;
        setSelectedIds((prev) => {
            const next = prev.filter((id) =>
                applications.some((application) => application.id === id && canHireApplication(application)));
            return next.length === prev.length ? prev : next;
        });
    }, [applications]);


    const titleById = useMemo(
        () => new Map(internships.map((i) => [i.id, i.title])),
        [internships],
    );
    const titleOf = useCallback(
        (app) => app.internshipTitle ?? titleById.get(app.internshipId) ?? t("applicationsPage.unknownInternship"),
        [titleById, t],
    );

    const sessionApps = useMemo(() => {
        if (!applications) return [];


        register(applications);
        return applications;
    }, [applications, register]);


    const groups = useMemo(() => {
        if (!sessionApps) return [];
        const byInternship = new Map();
        for (const app of sessionApps) {
            if (!byInternship.has(app.internshipId)) byInternship.set(app.internshipId, []);
            byInternship.get(app.internshipId).push(app);
        }
        return [...byInternship.entries()]
            .map(([id, apps]) => ({
                id,
                title: titleOf(apps[0]),
                total: apps.length,
                unread: apps.filter(isNewApp).length,
                apps,
            }))
            .sort((a, b) => Number(b.unread > 0) - Number(a.unread > 0) || a.title.localeCompare(b.title));
    }, [sessionApps, titleOf, isNewApp, newVersion]);


    const visibleGroups = useMemo(() => groups
            .filter((g) => internshipFilter === ALL || String(g.id) === internshipFilter)
            .map((g) => ({
                ...g,
                apps: g.apps
                    .filter((a) => matchesColor(colorOf(a.employerDecision), status))
                    .filter((a) => matchesSearch(
                        [a.student?.firstName, a.student?.lastName, a.student?.email, a.cvFileName],
                        search,
                    ))
                    .sort(compareApplications(isNewApp)),
            }))
            .filter((g) => g.apps.length > 0),
        [groups, internshipFilter, status, search, isNewApp, newVersion]);

    const togglePreview = (id) =>
        setOpenPreviewIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);


    const getUrl = useCallback(async (appId) => {
        const cv = await getApplicationCv(appId);
        if (!cv?.content) throw new Error("missing content");

        markAsSeen(appId);
        void refresh();

        return base64ToBlobUrl(cv.content);
    }, [markAsSeen, refresh]);


    const handleApplicationSeen = useCallback((appId) => {
        clearNew(appId);
        void refresh();
    }, [clearNew, refresh]);

    const eligibleIdsOf = (group) => group.apps.filter(canHireApplication).map((application) => application.id);

    const startHiring = (group) => {
        if (hiring || eligibleIdsOf(group).length === 0) return;
        setHireGroupId(group.id);
        setSelectedIds([]);
        setHireSuccess(null);
        setHireError(null);
    };

    const cancelHiring = () => {
        if (hiring) return;
        setHireGroupId(null);
        setSelectedIds([]);
        setHireError(null);
    };

    const toggleSelection = (applicationId) => {
        if (hireGroupId === null || hiring) return;
        setSelectedIds((prev) => prev.includes(applicationId)
            ? prev.filter((id) => id !== applicationId)
            : [...prev, applicationId]);
        setHireSuccess(null);
        setHireError(null);
    };

    const toggleSelectAll = (group) => {
        if (hireGroupId !== group.id || hiring) return;
        const eligibleIds = eligibleIdsOf(group);
        const allSelected = eligibleIds.length > 0 && eligibleIds.every((id) => selectedIds.includes(id));
        setSelectedIds(allSelected ? [] : eligibleIds);
        setHireSuccess(null);
        setHireError(null);
    };

    const handleHire = async (group) => {
        if (hireGroupId !== group.id || hiring) return;

        const eligibleIds = eligibleIdsOf(group);
        const ids = selectedIds.filter((id) => eligibleIds.includes(id));
        if (ids.length === 0) return;

        setHiring(true);
        setHireSuccess(null);
        setHireError(null);

        try {
            await offerInternshipsToStudents(ids);

            setApplications((prev) => (prev ?? []).map((application) => ids.includes(application.id)
                ? {...application, employerDecision: "INTERNSHIP_OFFERED"}
                : application));

            setSelectedIds([]);
            setHireGroupId(null);
            setHireSuccess({groupId: group.id, count: ids.length});
        } catch (err) {
            setHireError({groupId: group.id, error: err.i18n ?? {key: "error.server"}});
        } finally {
            setHiring(false);
        }

        void load();
    };


    const headerText = dark ? "text-white" : "text-gray-900";
    const muted = getMutedText(dark);

    const renderHireToolbar = (group) => {
        const eligibleIds = eligibleIdsOf(group);
        const allSelected = eligibleIds.length > 0 && eligibleIds.every((id) => selectedIds.includes(id));

        return (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <label
                        className={`flex items-center gap-2 cursor-pointer ${getSecondaryMutedText(dark)}`}>
                        <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={() => toggleSelectAll(group)}
                            disabled={hiring || eligibleIds.length === 0}
                            className="h-5 w-5 accent-blue-600 disabled:cursor-not-allowed"
                        />
                        {t("viewApplication.selectAll")}
                    </label>
                    <span className={`text-sm ${muted}`}>
                        {t("viewApplication.selectedCount", {count: selectedIds.length})}
                    </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <Button tone="danger" dark={dark} disabled={hiring} onClick={cancelHiring}
                            className="w-full sm:w-auto">
                        {t("viewApplication.cancelHire")}
                    </Button>
                    <Button tone="primary" dark={dark} disabled={selectedIds.length === 0 || hiring}
                            onClick={() => handleHire(group)} className="w-full sm:w-auto">
                        {hiring ? t("viewApplication.hiring") : t("viewApplication.confirmHire")}
                    </Button>
                </div>
            </div>
        );
    };

    let body;
    if (loadFailed) {
        body = <p className={s.errorText} role="alert">{t("applicationsPage.loadError")}</p>;
    } else if (applications === null) {
        body = <p className={s.loadingText} aria-busy="true">{t("applicationsPage.loading")}</p>;
    } else if (applications.length === 0) {
        body = <p className={s.emptyText}>{t("applicationsPage.empty")}</p>;
    } else if (visibleGroups.length === 0) {
        body = <p className={s.emptyText}>{t("applicationsPage.noMatch")}</p>;
    } else {
        body = visibleGroups.map((group) => {
            const inHireMode = hireGroupId === group.id;
            const canStartHiring = !hiring && eligibleIdsOf(group).length > 0;

            return (
                <section key={group.id} className="space-y-3" aria-label={group.title}>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="min-w-48 flex-1">
                            <p className={`text-xs font-bold uppercase tracking-wide ${muted}`}>
                                {t("applicationsPage.fromInternship")}
                            </p>
                            <h2 className={`text-xl font-bold wrap-break-word ${headerText}`}>{group.title}</h2>
                        </div>
                        <span
                            className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-sm font-semibold border ${
                                dark ? "bg-sky-500/10 text-sky-200 border-sky-500/30" : "bg-sky-50 text-sky-800 border-sky-300"}`}>
                            <Icon name="send" size={18}/>
                            <span>{t("internshipCard.applicationCount")}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                dark ? "bg-sky-400 text-slate-900" : "bg-sky-600 text-white"}`}>
                                {group.total}
                            </span>
                        </span>
                        {!inHireMode && (
                            <Button tone="primary" dark={dark} disabled={!canStartHiring}
                                    onClick={() => startHiring(group)}>
                                {t("viewApplication.hire")}
                            </Button>
                        )}
                    </div>

                    {inHireMode && renderHireToolbar(group)}

                    {hireSuccess?.groupId === group.id && (
                        <p role="status" className={`font-bold ${dark ? "text-green-400" : "text-green-700"}`}>
                            {t("viewApplication.hireSuccess", {count: hireSuccess.count})}
                        </p>
                    )}

                    {hireError?.groupId === group.id && (
                        <p role="alert" className="text-red-500">
                            {translateWarning(t, hireError.error)}
                        </p>
                    )}

                    <DelayedCards items={group.apps}
                                  source={sessionApps.filter((a) => a.internshipId === group.id)}
                                  resetKey={JSON.stringify([search, status])}
                                  renderCard={(application) => (
                                      <ApplicationCard
                                          key={application.id}
                                          application={application}
                                          isNew={isNewApp(application)}
                                          dark={dark}
                                          filterColor={status}
                                          isPreviewOpen={openPreviewIds.includes(application.id)}
                                          onTogglePreview={() => togglePreview(application.id)}
                                          getUrl={getUrl}
                                          onInterviewSent={handleApplicationSeen}
                                          onDocumentOpened={handleApplicationSeen}
                                          onInterviewPickerOpened={handleApplicationSeen}
                                          showCvFileName={false}
                                          selectionMode={inHireMode}
                                          selected={selectedIds.includes(application.id)}
                                          onSelect={inHireMode ? toggleSelection : undefined}
                                          hiring={hiring}
                                      />
                                  )}/>
                </section>
            );
        });
    }

    return (
        <div className={s.page}>
            <div className={s.headerSection}>
                <div>
                    <h1 className={s.title}>{t("applicationsPage.title")}</h1>
                    <p className={s.subtitle}>{t("applicationsPage.subtitle")}</p>
                </div>
            </div>

            <div className={s.listSection}>
                {applications && applications.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mb-4">

                        <select
                            value={internshipFilter}
                            onChange={(e) => setInternshipFilter(e.target.value)}
                            className={`${controlClass} max-w-full md:max-w-xs`}
                            aria-label={t("applicationsPage.internshipAria")}
                        >
                            <option value={ALL}>{t("applicationsPage.allInternships")}</option>
                            {groups.map((g) => (
                                <option key={g.id} value={String(g.id)}>
                                    {g.title} ({g.total})
                                </option>
                            ))}
                        </select>

                        <StatusColorSelect dark={dark} value={status} onChange={setStatus} page="employerApplications"
                                           ariaLabel={t("applicationsPage.statusAria")}/>

                        <div className="relative w-full md:w-64">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t("applicationsPage.searchPlaceholder")}
                                aria-label={t("applicationsPage.searchAria")}
                                className={`${controlClass} w-full pr-8 [&::-webkit-search-cancel-button]:appearance-none`}
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    aria-label={t("applicationsPage.clearSearchAria")}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 flex text-red-500 hover:text-red-600"
                                >
                                    <Icon name="close" size={18}/>
                                </button>
                            )}
                        </div>
                    </div>
                )}
                <div className={`${s.scrollArea} space-y-8`}>{body}</div>
            </div>
        </div>
    );
}

export default Applications;
