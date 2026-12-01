import {useCallback, useEffect, useMemo} from "react";
import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import {getPostInternshipClasses, getAuthClasses} from "../../../styles/theme/AppStyles.jsx";
import {useDevMode} from "../../shared/core/dev/DevMode.jsx";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";
import {useDelayedReorder} from "../../../utils/hooks/useDelayedReorder.js";
import {useCloseNotificationsOfItems} from "../../../utils/hooks/useCloseNotificationsOfItems.js";
import {StatusColorSelect, useColorFilter} from "../../../utils/sorting/Sort.jsx";
import {ALL, matchesColor} from "../../../utils/status/StatusColor.js";
import EvaluationCard from "./EvaluationCard.jsx";
import {useSession} from "../../../utils/session/useSession.js";
import {TARGET_TYPE, useNotifications} from "../../shared/notification/NotificationsProvider.jsx";
import {
    getEvaluationRole,
    EVALUATION_COLORS,
    evaluationColor,
    isEvaluationComplete,
    sortEvaluations,
} from "../../../utils/roles/EvaluationRole.js";

function extractBackendMessage(body) {
    if (!body || typeof body !== "object") return null;
    if (typeof body.message === "string" && body.message.trim()) {
        return body.message.trim();
    }
    if (typeof body.comments === "string" && body.comments.trim()) {
        return body.comments.trim();
    }
    const firstEntry = Object.values(body).find(
        (val) => typeof val === "string" && val.trim().length > 0
    );
    return firstEntry ? firstEntry.trim() : null;
}

const EvaluationList = ({dark, user}) => {
    const {t} = useTranslation();
    const {devMode} = useDevMode();
    const s = getPostInternshipClasses(dark);
    const {pageClass} = getAuthClasses(dark);
    const role = useMemo(() => getEvaluationRole(user), [user?.role]);
    const isManager = role.actionsKey === "manager" || String(user?.role ?? "").replace("ROLE_", "") === "MANAGER";
    const {selectedSession} = useSession();
    const {refresh: refreshNotifications} = useNotifications();


    const [status, setStatus] = useColorFilter("status", EVALUATION_COLORS);

    useEffect(() => {
        if (isManager && status !== ALL) {
            setStatus(ALL);
        }
    }, [isManager, status, setStatus]);

    const loadEvaluations = useCallback(async () => {
        if (!selectedSession?.id) return null;
        return role.fetchList(selectedSession.id);
    }, [selectedSession?.id, role]);

    const {items, failed, reload} = useLoadedList(loadEvaluations);

    const effectiveStatus = isManager ? ALL : status;
    useCloseNotificationsOfItems(TARGET_TYPE.WORKPLACE_EVALUATION, items);

    const shown = useMemo(
        () => (items
            ? sortEvaluations(items.filter((item) => matchesColor(evaluationColor(item), effectiveStatus)))
            : null),
        [items, effectiveStatus]
    );
    const [displayed, listRef] = useDelayedReorder(shown, {source: items, resetKey: status});

    const handleSave = async (id, payload) => {
        try {
            await role.save(id, payload);
            await reload();
            await refreshNotifications();
            return {success: true};
        } catch (err) {
            if (err?.status === 409 || err?.status === 404) await reload();
            const rawMessage = extractBackendMessage(err?.body);
            const message = rawMessage
                ? rawMessage.charAt(0).toUpperCase() + rawMessage.slice(1)
                : null;
            return {
                success: false,
                message: message ?? {key: "workplaceEvaluation.errors.submitFailed"},
            };
        }
    };

    const handleSign = async (id, evaluation, sign) => {
        const canSign = Boolean(evaluation?.complete) || isEvaluationComplete(evaluation?.form ?? evaluation);
        if (!canSign) return {success: false};

        try {
            await (devMode
                ? role.devSign(id, user?.email)
                : role.sign(id, sign));
            await reload();
            await refreshNotifications();
            return {success: true};
        } catch (error) {
            if (error?.status === 409 || error?.status === 404) await reload();
            const rawMessage = extractBackendMessage(error?.body);
            return {
                success: false,
                message: rawMessage ?? {key: "workplaceEvaluation.errors.signing"},
            };
        }
    };

    const cards = (displayed ?? []).map((evaluation) => (
        <EvaluationCard
            key={evaluation.id}
            evaluation={evaluation}
            dark={dark}
            devMode={devMode}
            filterColor={effectiveStatus}
            onSave={(payload) => handleSave(evaluation.id, payload)}
            onSign={handleSign}
            role={role}
        />
    ));

    let body;
    if (failed && items === null) {
        body = (
            <div className={s.errorText} role="alert">
                <p>{t("workplaceEvaluation.loadError")}</p>
                <Button
                    tone="neutral"
                    dark={dark}
                    onClick={() => void reload()}
                    className="mt-3"
                >
                    {t("workplaceEvaluation.retryBtn")}
                </Button>
            </div>
        );
    } else if (displayed === null) {
        body = (
            <p className={s.loadingText} aria-busy="true">
                {t("workplaceEvaluation.loading")}
            </p>
        );
    } else if (items.length === 0) {
        body = <p className={s.emptyText}>{t("workplaceEvaluation.empty")}</p>;
    } else if (displayed.length === 0) {
        body = <p className={s.emptyText}>{t("workplaceEvaluation.noMatch")}</p>;
    } else {
        body = cards;
    }

    return (
        <div className={`${pageClass} items-start w-full`}>
            <div className="w-full max-w-4xl min-w-0 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-4 border-slate-700/40">
                    <div className="space-y-1 min-w-0">
                        <h1 className={`text-2xl font-bold tracking-tight ${dark ? "text-white" : "text-gray-900"}`}>
                            {t("workplaceEvaluation.title")}
                        </h1>
                        <p className={`text-sm ${dark ? "text-slate-400" : "text-gray-600"}`}>{t(role.subtitleKey)}</p>
                    </div>
                </div>
                <div className="flex w-full min-w-0 flex-col gap-4">
                    {!isManager && items && items.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusColorSelect
                                dark={dark}
                                value={status}
                                onChange={setStatus}
                                colors={EVALUATION_COLORS}
                                page={role.statusPage}
                                ariaLabel={t("internshipFilters.statusAria")}
                            />
                        </div>
                    )}
                    <div ref={listRef} className="space-y-4">{body}</div>
                </div>
            </div>
        </div>
    );
};

export default EvaluationList;
