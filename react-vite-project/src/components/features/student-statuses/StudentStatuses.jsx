import {useState, useEffect, useCallback} from "react";
import {useTranslation} from "react-i18next";
import {getPostInternshipClasses} from "../../../styles/theme/AppStyles.jsx";
import {StatusColorSelect, useStudentStatusFilters} from "../../../utils/sorting/Sort.jsx";
import {ALL} from "../../../utils/status/StatusColor.js";
import StudentStatusCard from "./StudentStatusCard.jsx";
import {getStudentStatuses} from "../../shared/core/api/Api.jsx";
import {usePolling} from "../../../utils/hooks/usePolling.js";

const ACCOUNT_STATUSES = ["PENDING"];

const INTERNSHIP_STATUSES = [
    "NO_CV",
    "CV_PENDING",
    "CV_REJECTED",
    "NO_APPLICATION",
    "NO_INTERVIEW",
    "UPCOMING_INTERVIEW",
    "AWAITING_DECISION",
    "OFFER_PENDING",
    "CONTRACT_PENDING",
    "CONTRACT_SIGNED",
];

function StudentStatuses({dark, statusParam = "status", compact = false}) {
    const {t} = useTranslation();
    const s = getPostInternshipClasses(dark);

    const inputClass = `w-full rounded-lg border px-3 py-2 text-sm ${
        dark
            ? "bg-slate-800 border-slate-600 text-white"
            : "bg-white border-slate-300 text-slate-900"
    }`;

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const loadStudents = useCallback(async () => {
        try {
            const data = await getStudentStatuses();

            if (!Array.isArray(data)) {
                throw new Error("Invalid student statuses response");
            }

            setStudents(data);
            setError(false);
        } catch (err) {
            console.error("Failed to load student statuses:", err);
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadStudents();
    }, [loadStudents]);

    usePolling(loadStudents);

    const {
        search,
        setSearch,
        accountStatus,
        setAccountStatus,
        internshipStatus,
        setInternshipStatus,
        progress,
        setProgress,
        visible,
    } = useStudentStatusFilters(students, statusParam);

    return (
        <div className={compact ? "w-full min-w-0" : s.page}>
            <div className={compact ? "w-full min-w-0 flex flex-col" : s.listSection}>

                {/* Filters */}
                <div className={`mb-4 grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "md:grid-cols-4"}`}>
                    <div>
                        <label
                            htmlFor="student-search"
                            className="mb-1 block text-sm font-medium"
                        >
                            {t("studentStatuses.search")}
                        </label>
                        <input
                            id="student-search"
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t("studentStatuses.searchPlaceholder")}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="account-status"
                            className="mb-1 block text-sm font-medium"
                        >
                            {t("studentStatuses.account")}
                        </label>
                        <select
                            id="account-status"
                            value={accountStatus}
                            onChange={(e) => setAccountStatus(e.target.value)}
                            className={inputClass}
                        >
                            <option value={ALL}>
                                {t("internshipFilters.allStatuses")}
                            </option>

                            {ACCOUNT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {t(`studentStatuses.accountStatuses.${status}`)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="internship-status"
                            className="mb-1 block text-sm font-medium"
                        >
                            {t("studentStatuses.internship")}
                        </label>
                        <select
                            id="internship-status"
                            value={internshipStatus}
                            onChange={(e) => setInternshipStatus(e.target.value)}
                            className={inputClass}
                        >
                            <option value={ALL}>
                                {t("internshipFilters.allStatuses")}
                            </option>

                            {INTERNSHIP_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {t(`studentStatuses.internshipStatuses.${status}`)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="student-progress"
                            className="mb-1 block text-sm font-medium"
                        >
                            {t("studentStatuses.progressLabel")}
                        </label>
                        <StatusColorSelect
                            id="student-progress"
                            dark={dark}
                            value={progress}
                            onChange={setProgress}
                            page="managerStudentStatuses"
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Student count */}
                {!loading && !error && (
                    <p className={`${s.subtitle} mb-3`}>
                        {t("studentStatuses.count", {
                            count: visible.length
                        })}
                    </p>
                )}

                {/* Student list */}
                <div className={s.scrollArea}>
                    {loading && (
                        <p className={s.loadingText}>
                            {t("studentStatuses.loading")}
                        </p>
                    )}

                    {!loading && error && (
                        <p className={s.errorText} role="alert">
                            {t("studentStatuses.loadError")}
                        </p>
                    )}

                    {!loading && !error && visible.length === 0 && (
                        <p className={s.emptyText}>
                            {t("studentStatuses.empty")}
                        </p>
                    )}

                    {!loading && !error && visible.map((student) => (
                        <StudentStatusCard
                            key={student.id}
                            student={student}
                            dark={dark}
                            filterColor={progress}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default StudentStatuses;