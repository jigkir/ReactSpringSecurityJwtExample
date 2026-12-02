import {
    ALL,
    COLOR,
    colorOf,
    studentStatusColor
} from "../../../utils/status/StatusColor.js";
import {
    getInterviewColor
} from "../../../utils/status/interviewStatus.js";
import {canSign, getContractRole} from "../../../utils/roles/ContractRole.js";
import {PATHS, ROUTES} from "../../../routes/AppRoutes.jsx";
import {NOTIFICATION_TYPE} from "../../shared/notification/NotificationsProvider.jsx";
import {
    getApplications,
    getContracts,
    getDocuments,
    getEmployerInternships,
    getEmployerInterviews,
    getInternshipTrackings,
    getManagerInternships,
    getNotifications,
    getPublicCvs,
    getStudentAppliedInternships,
    getStudentInternships,
    getStudentInterviews,
    getStudentOffers,
    getStudentStatuses,
    getUsers,
} from "../../shared/core/api/Api.jsx";
import {EVALUATION_ROLES, evaluationColor} from "../../../utils/roles/EvaluationRole.js";
import {
    INTERN_EVALUATION_ROLES,
    internEvaluationColor
} from "../../../utils/roles/InternEvaluationRole.js";


export const LOAD_FAILED = "LOAD_FAILED";


export const countColors = (colors, shown = [COLOR.RED, COLOR.YELLOW]) => {
    if (!Array.isArray(colors)) return null;

    const counted = shown.filter((color) => color !== COLOR.GREEN);
    const counts = {[ALL]: colors.filter((color) => counted.includes(color)).length};
    colors.filter(Boolean).forEach((color) => {
        counts[color] = (counts[color] ?? 0) + 1;
    });
    return counts;
};

export const countOf = (counts, color) => (counts ? (counts[color] ?? 0) : null);


export const countText = (counts, failed, color) => {
    const count = countOf(counts, color);
    if (count !== null) return String(count);
    return failed ? "–" : "…";
};


/**
 * URL a Home card opens. `section.link` (optional) overrides the page (default `section.to`),
 * `section.tab` (optional) selects a tab of that page, `color` (optional) applies the status filter.
 */
export const sectionLink = (section, color) => {
    const params = new URLSearchParams();
    if (section.tab) params.set("tab", section.tab);
    if (color && section.param) params.set(section.param, color);
    const query = params.toString();
    const base = section.link ?? section.to;
    return query ? `${base}?${query}` : base;
};

export const filteredPage = (section, color) => sectionLink(section, color);

const STATUS_COLORS = [COLOR.RED, COLOR.YELLOW, COLOR.GREEN];


const APPLIED_COLORS = [COLOR.RED, COLOR.GREEN];


const CONTRACT_COLORS = [COLOR.YELLOW, COLOR.GREEN];

const PENDING_ONLY = [COLOR.YELLOW];


const WITHOUT_REFUSED = [COLOR.YELLOW, COLOR.GREEN];

const asList = (data) => (Array.isArray(data) ? data : []);
const loadEvaluations = (role) => async ({sessionId}) =>
    asList(await role.fetchList(sessionId)).map(evaluationColor);
const loadInternEvaluations = (role) => async ({sessionId}) =>
    asList(await role.fetchList(sessionId)).map(internEvaluationColor);

const loadNewSignedEvaluations = (role, notificationType) => async ({sessionId}) => {
    const [evaluations, notifications] = await Promise.all([role.fetchList(sessionId), getNotifications()]);
    const newIds = new Set(asList(notifications)
        .filter((notification) => notification.notificationType === notificationType)
        .map((notification) => notification.targetId));

    return asList(evaluations).map((evaluation) => (newIds.has(evaluation.id) ? COLOR.YELLOW : COLOR.GREEN));
};

const isVisible = (doc) => (doc.visibility ?? "VISIBLE") === "VISIBLE";

const statusColors = (list) => asList(list).map((item) => colorOf(item.status));


const contractColor = (contract, contractRole) => {
    if (contract[contractRole.signedAtField]) return COLOR.GREEN;
    return canSign(contract, contractRole) ? COLOR.YELLOW : null;
};

const loadContracts = async ({sessionId, user}) => {
    const contractRole = getContractRole(user);
    return asList(await getContracts(sessionId)).map((contract) => contractColor(contract, contractRole));
};

const loadInterviews = (getter) => async () => asList(await getter()).map(getInterviewColor);


const buildHomeCards = () => ({

    [PATHS.STUDENT_PORTFOLIO]: {
        icon: "upload_file",
        page: "studentCv",
        titleKey: "home.studentCvLink",
        param: "status",
        colors: STATUS_COLORS,
        load: async () => statusColors((await getDocuments("CV")).filter(isVisible)),
    },
    [PATHS.STUDENT_INTERVIEWS]: {
        icon: "event",
        page: "studentInterviews",
        titleKey: "home.studentInterviewsLink",
        param: "status",
        colors: STATUS_COLORS,
        load: loadInterviews(getStudentInterviews),
    },
    [PATHS.STUDENT_OFFERS]: {
        icon: "star",
        page: "studentOffers",
        titleKey: "home.studentOffersLink",
        param: "status",
        colors: STATUS_COLORS,
        load: async () => asList(await getStudentOffers()).map((offer) => colorOf(offer.studentInternshipConsent)),
    },
    [PATHS.STUDENT_INTERNSHIPS]: {
        icon: "work",
        page: "studentApplied",
        titleKey: "home.studentInternshipsLink",
        param: "applied",
        scoped: true,
        colors: APPLIED_COLORS,
        load: async ({sessionId}) => {
            const [internships, applications] = await Promise.all([
                getStudentInternships(sessionId), getStudentAppliedInternships(sessionId)]);
            const appliedIds = new Set(asList(applications).map((application) => application.internshipId));
            return asList(internships).map((i) => (appliedIds.has(i.id) ? COLOR.GREEN : COLOR.RED));
        },
    },
    [PATHS.STUDENT_CONTRACTS]: {
        icon: "edit",
        page: "contracts",
        titleKey: "home.studentContractsLink",
        param: "status",
        scoped: true,
        colors: CONTRACT_COLORS,
        load: loadContracts,
    },


    [PATHS.EMPLOYER_INTERNSHIPS]: {
        icon: "business_center",
        page: "employerInternships",
        titleKey: "home.employerInternshipsLink",
        param: "status",
        scoped: true,
        colors: STATUS_COLORS,
        load: async ({sessionId}) => statusColors(await getEmployerInternships(sessionId)),
    },
    [PATHS.EMPLOYER_APPLICATIONS]: {
        icon: "person",
        page: "employerApplications",
        titleKey: "home.employerApplicationsLink",
        param: "status",
        scoped: true,
        colors: WITHOUT_REFUSED,
        load: async ({sessionId}) =>
            asList(await getApplications(sessionId)).map((application) => colorOf(application.employerDecision)),
    },
    [PATHS.EMPLOYER_INTERVIEWS]: {
        icon: "event",
        page: "employerInterviews",
        titleKey: "home.employerInterviewsLink",
        param: "status",
        colors: STATUS_COLORS,
        load: loadInterviews(getEmployerInterviews),
    },
    [PATHS.EMPLOYER_CONTRACTS]: {
        icon: "edit",
        page: "contracts",
        titleKey: "home.employerContractsLink",
        param: "status",
        scoped: true,
        colors: CONTRACT_COLORS,
        load: loadContracts,
    },
    [PATHS.EMPLOYER_EVALUATIONS]: {
        icon: "share_reviews",
        page: "employerInternEvaluations",
        titleKey: "home.employerInternEvaluationsLink",
        param: "status",
        scoped: true,
        colors: STATUS_COLORS,
        load: loadInternEvaluations(INTERN_EVALUATION_ROLES.EMPLOYER),
    },


    [PATHS.MANAGER_CVS]: {
        icon: "picture_as_pdf",
        page: "managerCv",
        titleKey: "home.managerCvLink",
        param: "status",
        scoped: true,
        colors: PENDING_ONLY,
        load: async ({sessionId}) => statusColors(await getPublicCvs(sessionId)),
    },
    [PATHS.MANAGER_INTERNSHIPS]: {
        icon: "business_center",
        page: "managerInternships",
        titleKey: "home.managerInternshipsLink",
        param: "status",
        scoped: true,
        colors: PENDING_ONLY,
        load: async ({sessionId}) => statusColors(await getManagerInternships(sessionId)),
    },
    [PATHS.MANAGER_CONTRACTS]: {
        icon: "edit",
        page: "contracts",
        titleKey: "home.managerContractsLink",
        param: "status",
        scoped: true,
        colors: PENDING_ONLY,
        load: loadContracts,
    },

    [PATHS.MANAGER_USERS]: {
        icon: "admin_panel_settings",
        page: "managerUsers",
        titleKey: "home.managerUsersLink",
        link: PATHS.MANAGER_STUDENTS,
        tab: "users",
        param: "usersStatus",
        colors: PENDING_ONLY,
        load: async () => asList(await getUsers()).map((u) => colorOf(String(u.status ?? "").toUpperCase())),
    },

    [PATHS.MANAGER_TRACKING]: {
        icon: "co_present",
        page: "managerTracking",
        titleKey: "home.managerTrackingLink",
        link: PATHS.MANAGER_STUDENTS,
        tab: "tracking",
        param: "trackingStatus",
        colors: PENDING_ONLY,
        load: async () => asList(await getInternshipTrackings())
            .map((tracking) => (tracking.teacher ? COLOR.GREEN : COLOR.YELLOW)),
    },
    [PATHS.MANAGER_EVALUATIONS]: {
        icon: "share_reviews",
        page: "managerNewSignedEvaluations",
        titleKey: "home.managerEvaluationsLink",
        scoped: true,
        colors: PENDING_ONLY,
        load: loadNewSignedEvaluations(EVALUATION_ROLES.MANAGER, NOTIFICATION_TYPE.WORKPLACE_EVALUATION_SIGNED),
    },
    [PATHS.MANAGER_INTERN_EVALUATIONS]: {
        icon: "share_reviews",
        page: "managerNewSignedEvaluations",
        titleKey: "home.managerInternEvaluationsLink",
        scoped: true,
        colors: PENDING_ONLY,
        load: loadNewSignedEvaluations(INTERN_EVALUATION_ROLES.MANAGER, NOTIFICATION_TYPE.INTERN_EVALUATION_SIGNED),
    },

    [PATHS.MANAGER_STUDENT_STATUSES]: {
        icon: "person",
        page: "managerStudentStatuses",
        titleKey: "home.managerStudentStatusesLink",
        link: PATHS.MANAGER_STUDENTS,
        tab: "statuses",
        param: "progressStatus",
        colors: [COLOR.RED, COLOR.YELLOW],
        load: async () => asList(await getStudentStatuses()).map(studentStatusColor),
    },


    [PATHS.TEACHER_EVALUATIONS]: {
        icon: "share_reviews",
        page: "teacherEvaluations",
        titleKey: "home.teacherEvaluationsLink",
        param: "status",
        scoped: true,
        colors: STATUS_COLORS,
        load: loadEvaluations(EVALUATION_ROLES.TEACHER),
    },
});


const sectionsByRole = new Map();

const getHomeOrderByRole = () => ({
    STUDENT: [
        PATHS.STUDENT_INTERNSHIPS,
        PATHS.STUDENT_INTERVIEWS,
        PATHS.STUDENT_OFFERS,
        PATHS.STUDENT_PORTFOLIO,
        PATHS.STUDENT_CONTRACTS,
    ],
});


let homeCards = null;
const getHomeCards = () => (homeCards ??= buildHomeCards());


export const getHomeSections = (role) => {
    if (!sectionsByRole.has(role)) {
        const sections = ROUTES
            .filter((route) => route.home?.includes(role) && getHomeCards()[route.path])
            .map((route) => ({to: route.path, ...getHomeCards()[route.path]}));
        const order = getHomeOrderByRole()[role];
        if (order) {
            sections.sort((a, b) => order.indexOf(a.to) - order.indexOf(b.to));
        }
        sectionsByRole.set(role, sections);
    }
    return sectionsByRole.get(role);
};


const hasColor = (colorsByPage, page, color) =>
    Array.isArray(colorsByPage[page]) && colorsByPage[page].includes(color);

const isLoaded = (colorsByPage, pages) => pages.every((page) => Array.isArray(colorsByPage[page]));


const pagesWithToDo = (colorsByPage, toDos) => toDos
    .filter(([page, color]) => hasColor(colorsByPage, page, color))
    .map(([page]) => page);


const studentSpotlight = (colorsByPage) => {
    if (!isLoaded(colorsByPage, [PATHS.STUDENT_PORTFOLIO, PATHS.STUDENT_OFFERS, PATHS.STUDENT_CONTRACTS])) return [];
    if (hasColor(colorsByPage, PATHS.STUDENT_CONTRACTS, COLOR.YELLOW)) return [PATHS.STUDENT_CONTRACTS];
    if (hasColor(colorsByPage, PATHS.STUDENT_OFFERS, COLOR.GREEN)) return [];
    if (hasColor(colorsByPage, PATHS.STUDENT_OFFERS, COLOR.YELLOW)) return [PATHS.STUDENT_OFFERS];
    if (!hasColor(colorsByPage, PATHS.STUDENT_PORTFOLIO, COLOR.GREEN)
        && !hasColor(colorsByPage, PATHS.STUDENT_PORTFOLIO, COLOR.YELLOW)) {
        return [PATHS.STUDENT_PORTFOLIO];
    }

    return pagesWithToDo(colorsByPage, [[PATHS.STUDENT_INTERNSHIPS, COLOR.RED], [PATHS.STUDENT_INTERVIEWS, COLOR.YELLOW]]);
};


const employerSpotlight = (colorsByPage) => {
    if (!isLoaded(colorsByPage, [PATHS.EMPLOYER_INTERNSHIPS, PATHS.EMPLOYER_CONTRACTS])) return [];
    if (hasColor(colorsByPage, PATHS.EMPLOYER_CONTRACTS, COLOR.YELLOW)) return [PATHS.EMPLOYER_CONTRACTS];
    if (colorsByPage[PATHS.EMPLOYER_INTERNSHIPS].length === 0) return [PATHS.EMPLOYER_INTERNSHIPS];

    return pagesWithToDo(colorsByPage, [
        [PATHS.EMPLOYER_INTERNSHIPS, COLOR.RED],
        [PATHS.EMPLOYER_APPLICATIONS, COLOR.YELLOW],
        [PATHS.EMPLOYER_EVALUATIONS, COLOR.RED],
    ]);
};


const managerSpotlight = (colorsByPage) => {
    const tasks = [PATHS.MANAGER_USERS, PATHS.MANAGER_CVS, PATHS.MANAGER_INTERNSHIPS, PATHS.MANAGER_CONTRACTS];
    if (!isLoaded(colorsByPage, tasks)) return [];

    const toDo = pagesWithToDo(colorsByPage, tasks.map((page) => [page, COLOR.YELLOW]));
    return toDo.length > 0 ? toDo : pagesWithToDo(colorsByPage, [[PATHS.MANAGER_TRACKING, COLOR.YELLOW]]);
};


const teacherSpotlight = (colorsByPage) => pagesWithToDo(colorsByPage, [
    [PATHS.TEACHER_EVALUATIONS, COLOR.RED],
    [PATHS.TEACHER_EVALUATIONS, COLOR.YELLOW],
]).slice(0, 1);

const SPOTLIGHT_BY_ROLE = {
    STUDENT: studentSpotlight,
    EMPLOYER: employerSpotlight,
    MANAGER: managerSpotlight,
    TEACHER: teacherSpotlight,
};


export const getSpotlightPages = (role, colorsByPage) => SPOTLIGHT_BY_ROLE[role]?.(colorsByPage) ?? [];
