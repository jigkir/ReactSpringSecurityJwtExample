import {useCallback} from "react";
import {useOutletContext, useSearchParams} from "react-router-dom";
import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import UserList from "../../features/users/UserList.jsx";
import TrackingList from "../../features/tracking/TrackingList.jsx";
import StudentStatusesList from "../../features/student-statuses/StudentStatuses.jsx";

// Values are the ones used in the URL (?tab=users|tracking|statuses), see HomeSections.js
export const STUDENT_TAB = {
    USERS: "users",
    TRACKING: "tracking",
    STATUSES: "statuses",
};

const TAB_PARAM = "tab";
const TAB_VALUES = Object.values(STUDENT_TAB);

const TABS = [
    {value: STUDENT_TAB.USERS, id: "manager-students-users-tab", labelKey: "navbar.users"},
    {value: STUDENT_TAB.TRACKING, id: "manager-students-tracking-tab", labelKey: "navbar.tracking"},
    {value: STUDENT_TAB.STATUSES, id: "manager-students-statuses-tab", labelKey: "navbar.studentStatuses"},
];

function Students() {
    const {dark, user} = useOutletContext();
    const {t} = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();

    const raw = (searchParams.get(TAB_PARAM) ?? "").toLowerCase();
    const activeTab = TAB_VALUES.includes(raw) ? raw : STUDENT_TAB.USERS;

    // Replace (not push) so Back does not step through every tab click; other params are kept
    const selectTab = useCallback((tab) => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.set(TAB_PARAM, tab);
            return next;
        }, {replace: true});
    }, [setSearchParams]);

    const activeTabId = TABS.find((tab) => tab.value === activeTab).id;

    return (
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={t("navbar.students")}>
                {TABS.map(({value, id, labelKey}) => (
                    <Button
                        key={value}
                        type="button"
                        role="tab"
                        id={id}
                        aria-controls="manager-students-panel"
                        aria-selected={activeTab === value}
                        tone={activeTab === value ? "accent" : "neutral"}
                        dark={dark}
                        onClick={() => selectTab(value)}
                    >
                        {t(labelKey)}
                    </Button>
                ))}
            </div>

            <section
                id="manager-students-panel"
                role="tabpanel"
                aria-labelledby={activeTabId}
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
