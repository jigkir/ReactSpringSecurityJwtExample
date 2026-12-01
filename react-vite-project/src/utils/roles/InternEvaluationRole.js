import {COLOR, ALL} from "../status/StatusColor.js";
import {PATHS} from "../../routes/AppRoutes.jsx";
import {
    fetchEmployerInternEvaluations,
    fetchManagerInternEvaluations,
    getEmployerInternEvaluationFile,
    getManagerInternEvaluationFile,
    saveEmployerInternEvaluation,
    signEmployerInternEvaluation,
} from "../../components/shared/core/api/Api.jsx";
import {devSignEmployerInternEvaluation} from "../../components/shared/core/api/DevApi.jsx";

export const INTERN_EVALUATION_ROLES = {
    EMPLOYER: {
        can: {fill: true, sign: true, openFile: true},
        fetchList: fetchEmployerInternEvaluations,
        fetchFile: getEmployerInternEvaluationFile,
        save: saveEmployerInternEvaluation,
        sign: signEmployerInternEvaluation,
        devSign: devSignEmployerInternEvaluation,
        i18nPrefix: "internEvaluation",
        subtitleKey: "internEvaluation.subtitleEmployer",
        statusPage: "employerInternEvaluations",
        actionsKey: "employer",
        get filePath() {
            return PATHS.EMPLOYER_EVALUATION;
        },
    },
    MANAGER: {
        can: {fill: false, sign: false, openFile: true},
        fetchList: fetchManagerInternEvaluations,
        fetchFile: getManagerInternEvaluationFile,
        save: null,
        sign: null,
        devSign: null,
        i18nPrefix: "internEvaluation",
        subtitleKey: "internEvaluation.subtitleManager",
        statusPage: "managerInternEvaluations",
        actionsKey: null,
        get filePath() {
            return PATHS.MANAGER_INTERN_EVALUATION;
        },
    },
};

export const getInternEvaluationRole = (user) => {
    const role = String(user?.role ?? "").replace("ROLE_", "");
    return INTERN_EVALUATION_ROLES[role] ?? INTERN_EVALUATION_ROLES.MANAGER;
};

export const INTERN_EVALUATION_COLORS = [ALL, COLOR.YELLOW, COLOR.GREEN, COLOR.RED];

export const internEvaluationColor = (item) => (item?.signedAt ? COLOR.GREEN : isInternEvaluationComplete(item) ? COLOR.YELLOW : COLOR.RED);

export const isInternEvaluationComplete = (evaluation) => Boolean(evaluation?.complete);

const byNewest = (a, b) =>
    new Date(b?.updatedAt ?? b?.createdAt ?? 0) - new Date(a?.updatedAt ?? a?.createdAt ?? 0);

export const sortInternEvaluations = (list) =>
    [...(list ?? [])].sort((a, b) =>
        Number(Boolean(a.signedAt)) - Number(Boolean(b.signedAt)) || byNewest(a, b));