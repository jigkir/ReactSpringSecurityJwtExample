import {useState} from "react";
import {useOutletContext} from "react-router-dom";
import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import UserList from "../../features/users/UserList.jsx";
import TrackingList from "../../features/tracking/TrackingList.jsx";
import StudentStatusesList from "../../features/student-statuses/StudentStatuses.jsx";

const STUDENT_TAB = {
    USERS: "USERS",
    TRACKING: "TRACKING",
    STATUSES: "STATUSES",
};

function Students() {
    const {dark, user} = useOutletContext();
    const {t} = useTranslation();
    const [activeTab, setActiveTab] = useState(STUDENT_TAB.USERS);

    return (
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={t("navbar.students")}>
                <Button
                    type="button"
                    role="tab"
                    id="manager-students-users-tab"
                    aria-controls="manager-students-panel"
                    aria-selected={activeTab === STUDENT_TAB.USERS}
                    tone={activeTab === STUDENT_TAB.USERS ? "accent" : "neutral"}
                    dark={dark}
                    onClick={() => setActiveTab(STUDENT_TAB.USERS)}
                >
                    {t("navbar.users")}
                </Button>
                <Button
                    type="button"
                    role="tab"
                    id="manager-students-tracking-tab"
                    aria-controls="manager-students-panel"
                    aria-selected={activeTab === STUDENT_TAB.TRACKING}
                    tone={activeTab === STUDENT_TAB.TRACKING ? "accent" : "neutral"}
                    dark={dark}
                    onClick={() => setActiveTab(STUDENT_TAB.TRACKING)}
                >
                    {t("navbar.tracking")}
                </Button>
                <Button
                    type="button"
                    role="tab"
                    id="manager-students-statuses-tab"
                    aria-controls="manager-students-panel"
                    aria-selected={activeTab === STUDENT_TAB.STATUSES}
                    tone={activeTab === STUDENT_TAB.STATUSES ? "accent" : "neutral"}
                    dark={dark}
                    onClick={() => setActiveTab(STUDENT_TAB.STATUSES)}
                >
                    {t("navbar.studentStatuses")}
                </Button>
            </div>

            <section
                id="manager-students-panel"
                role="tabpanel"
                aria-labelledby={
                    activeTab === STUDENT_TAB.USERS
                        ? "manager-students-users-tab"
                        : activeTab === STUDENT_TAB.TRACKING
                            ? "manager-students-tracking-tab"
                            : "manager-students-statuses-tab"
                }
                className="min-w-0"
            >
                {activeTab === STUDENT_TAB.USERS && (
                    <UserList user={user} statusParam="usersStatus" compact/>
                )}
                {activeTab === STUDENT_TAB.TRACKING && (
                    <TrackingList statusParam="trackingStatus" compact/>
                )}
                {activeTab === STUDENT_TAB.STATUSES && (
                    <StudentStatusesList dark={dark} statusParam="progressStatus" compact/>
                )}
            </section>
        </div>
    );
}

export default Students;