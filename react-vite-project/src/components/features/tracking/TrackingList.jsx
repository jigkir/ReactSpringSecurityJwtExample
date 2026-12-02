import {useState} from "react";
import {useTranslation} from "react-i18next";
import {getInternshipTrackings, getAssignableTeachers, assignTeacher} from "../../shared/core/api/Api.jsx";
import {useOutletContext} from "react-router-dom";
import {getPostInternshipClasses} from "../../../styles/theme/AppStyles.jsx";
import {COLOR, matchesColor} from "../../../utils/status/StatusColor.js";
import {compareId, reverse, StatusColorSelect, useColorFilter} from "../../../utils/sorting/Sort.jsx";
import {getTrackingRole} from "../../../utils/roles/TrackingRole.js";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";
import UserCard from "../users/UserCard.jsx";
import Button from "../../../styles/ui/Button.jsx";
import Icon from "../../../styles/ui/Icon.jsx";

const newestFirst = reverse(compareId);

const TRACKING_COLORS = ["ALL", COLOR.YELLOW, COLOR.GREEN];
const trackingColor = (internship) => (internship.teacher ? COLOR.GREEN : COLOR.YELLOW);

const initialsOf = (person) =>
    `${person.firstName?.[0] ?? ""}${person.lastName?.[0] ?? ""}`.toUpperCase();

const fetchTrackings = async () => {
    const data = await getInternshipTrackings();
    if (!Array.isArray(data)) throw new Error("Invalid internship response");
    return data;
};

function Tracking({statusParam = "status", compact = false}) {
    const {t} = useTranslation();
    const {dark} = useOutletContext();
    const s = getPostInternshipClasses(dark);
    const role = getTrackingRole();

    const [status, setStatus] = useColorFilter(statusParam, TRACKING_COLORS);

    // null = loading; polling is handled by the hook
    const {items: internships, failed, reload: loadInternships} = useLoadedList(fetchTrackings);

    const [teachersByTracking, setTeachersByTracking] = useState({});
    const [selectedTeachers, setSelectedTeachers] = useState({});
    const [loadingTeachersFor, setLoadingTeachersFor] = useState(null);
    const [assigningTrackingId, setAssigningTrackingId] = useState(null);

    const fetchTeachersForTracking = async (trackingId) => {
        if (teachersByTracking[trackingId]) return;

        try {
            setLoadingTeachersFor(trackingId);
            const teachers = await getAssignableTeachers(trackingId);
            setTeachersByTracking((prev) => ({
                ...prev,
                [trackingId]: Array.isArray(teachers) ? teachers : [],
            }));
        } catch (err) {
            console.error(`Failed to load teachers for tracking ${trackingId}:`, err);
        } finally {
            setLoadingTeachersFor(null);
        }
    };

    const handleTeacherChange = (trackingId, teacherId) => {
        setSelectedTeachers((prev) => ({
            ...prev,
            [trackingId]: teacherId,
        }));
    };

    const handleAssign = async (trackingId) => {
        const teacherId = selectedTeachers[trackingId];
        if (!teacherId) return;

        try {
            setAssigningTrackingId(trackingId);
            await assignTeacher(trackingId, teacherId);
            await loadInternships();
        } catch (err) {
            console.error(`Failed to assign teacher ${teacherId} to tracking ${trackingId}:`, err);
        } finally {
            setAssigningTrackingId(null);
        }
    };

    const renderAssignControls = (internship) => {
        const availableTeachers = teachersByTracking[internship.id];
        const selectedTeacherId = selectedTeachers[internship.id] || "";
        const isLoadingTeachers = loadingTeachersFor === internship.id;
        const isAssigning = assigningTrackingId === internship.id;
        const hasNoTeachers = Array.isArray(availableTeachers) && availableTeachers.length === 0;

        let defaultOptionText = t("tracking.selectDefault");
        if (isLoadingTeachers) {
            defaultOptionText = t("tracking.selectLoading");
        } else if (hasNoTeachers) {
            defaultOptionText = t("tracking.selectNull");
        }

        return (
            <>
                <select
                    value={selectedTeacherId}
                    onFocus={() => fetchTeachersForTracking(internship.id)}
                    onChange={(e) => handleTeacherChange(internship.id, e.target.value)}
                    disabled={isAssigning}
                    className={`px-3 py-1.5 text-sm rounded-lg border ${
                        dark
                            ? "bg-slate-700 border-slate-600 text-slate-200"
                            : "bg-white border-gray-300 text-gray-800"
                    }`}
                >
                    <option value="">{defaultOptionText}</option>
                    {availableTeachers?.map((teacher) => (
                        <option key={teacher.id} value={teacher.id}>
                            {teacher.firstName} {teacher.lastName} ({teacher.numberOfStudentsAssigned})
                        </option>
                    ))}
                </select>

                <Button
                    dark={dark}
                    tone="primary"
                    disabled={!selectedTeacherId || hasNoTeachers || isAssigning}
                    onClick={() => handleAssign(internship.id)}
                >
                    {isAssigning ? t("tracking.assigneLoading") : t("tracking.assigneDefault")}
                </Button>
            </>
        );
    };

    const renderAssignedTeacher = (teacher) => (
        <div
            className={`flex w-fit max-w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                dark
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : "border-emerald-200 bg-emerald-50"
            }`}
        >
            <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    dark ? "bg-emerald-400 text-emerald-950" : "bg-emerald-600 text-white"
                }`}
            >
                {initialsOf(teacher)}
            </span>

            <div className="min-w-0 text-left leading-tight">
                <span
                    className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide ${
                        dark ? "text-emerald-300" : "text-emerald-700"
                    }`}
                >
                    <Icon name="co_present" size={12}/>
                    {t("tracking.assignedTeacher")}
                </span>
                <span
                    className={`block truncate text-sm font-semibold ${
                        dark ? "text-white" : "text-gray-900"
                    }`}
                >
                    {teacher.firstName} {teacher.lastName}
                </span>
            </div>
        </div>
    );

    const renderCard = (internship) => {
        const student = internship.student;

        return (
            <UserCard
                key={internship.id}
                dark={dark}
                filterColor={status}
                studentid={student.studentId}
                firstname={student.firstName}
                lastname={student.lastName}
                status={internship.teacher ? "approved" : "pending"}
                aside={internship.teacher ? renderAssignedTeacher(internship.teacher) : undefined}
                footer={
                    internship.teacher ? undefined : (
                        <div className="flex flex-wrap items-center justify-end gap-2">
                            {role.canAssignTeacher && renderAssignControls(internship)}
                        </div>
                    )
                }
            />
        );
    };

    const visible = (internships ?? []).filter((internship) => matchesColor(trackingColor(internship), status));

    let body;
    if (failed && internships === null) {
        body = <p className={s.errorText}>{t("tracking.error")}</p>;
    } else if (internships === null) {
        body = <p className={s.loadingText}>{t("tracking.loading")}</p>;
    } else if (internships.length === 0) {
        body = <p className={s.errorText}>{t("tracking.empty")}</p>;
    } else {
        body = [...visible].sort(newestFirst).map(renderCard);
    }

    return (
        <div className={compact ? "w-full min-w-0" : s.page}>
            <div className={compact ? "w-full min-w-0" : s.listSection}>
                <div className="flex justify-start mb-3">
                    <StatusColorSelect
                        dark={dark}
                        page="managerTracking"
                        colors={TRACKING_COLORS}
                        value={status}
                        onChange={setStatus}
                        ariaLabel={t("internshipFilters.allStatuses")}
                    />
                </div>
                <div className={s.scrollArea}>{body}</div>
            </div>
        </div>
    );
}

export default Tracking;