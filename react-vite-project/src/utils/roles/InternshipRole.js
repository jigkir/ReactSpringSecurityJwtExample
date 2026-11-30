import {
    getEmployerInternships,
    getManagerInternships,
    getStudentInternships,
    updateInternship,
    updateManagerInternship,
} from "../../components/shared/core/api/Api.jsx";
import {EMPLOYER_INTERNSHIP_STATUS_RANK} from "../sorting/Sort.jsx";

// API calls are wrapped in arrows so nothing is read from Api.jsx while this module loads.
export const INTERNSHIP_ROLES = {
    STUDENT: {
        can: {apply: true, create: false, edit: false, delete: false, review: false},
        fetchList: (sessionId) => getStudentInternships(sessionId),
        select: (list) => list.filter((internship) => internship.status === "APPROVED"),
        titleKey: "studentInternship.title",
        subtitleKey: null,
        listTitleKey: null,
        listKeys: {
            loading: "studentInternship.loading",
            loadError: "studentInternship.loadError",
            empty: "studentInternship.empty",
        },
        // GREEN = applied, RED = not applied: the status select is replaced by the applied one
        toolbar: {showStatus: false, showApplied: true},
        statusPage: undefined,
        statusRanks: undefined,
        cardDefaults: {showEmployer: true, hideStatus: true, showPreview: true},
    },
    EMPLOYER: {
        can: {apply: false, create: true, edit: true, delete: true, review: false},
        fetchList: (sessionId) => getEmployerInternships(sessionId),
        update: (id, payload) => updateInternship(id, payload),
        select: (list) => list,
        titleKey: "postInternship.pageTitle",
        subtitleKey: "postInternship.pageSubtitle",
        listTitleKey: "postInternship.listTitle",
        listKeys: {
            loading: "postInternship.loading",
            loadError: "postInternship.loadError",
            empty: "postInternship.empty",
        },
        toolbar: {showStatus: true, showApplied: false},
        statusPage: "employerInternships",
        statusRanks: EMPLOYER_INTERNSHIP_STATUS_RANK,
        cardDefaults: {},
    },
    MANAGER: {
        can: {apply: false, create: false, edit: true, delete: false, review: true},
        fetchList: (sessionId) => getManagerInternships(sessionId),
        update: (id, payload) => updateManagerInternship(id, payload),
        select: (list) => list,
        titleKey: "managerInternships.title",
        subtitleKey: "managerInternships.subtitle",
        listTitleKey: null,
        listKeys: {
            loading: "managerInternships.loading",
            loadError: "managerInternships.loadError",
            empty: "managerInternships.empty",
            retry: "managerInternships.retryBtn",
        },
        toolbar: {showStatus: true, showDiscipline: true, showApplied: false},
        statusPage: "managerInternships",
        statusRanks: undefined, // default: PENDING → APPROVED → REJECTED
        cardDefaults: {showEmployer: true, audience: "manager"},
    },
};