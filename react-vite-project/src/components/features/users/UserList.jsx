import {useCallback, useMemo} from "react";
import {useTranslation} from "react-i18next";
import UserCard from "./UserCard.jsx";
import {useOutletContext} from "react-router-dom";
import {getPostInternshipClasses} from "../../../styles/theme/AppStyles.jsx";
import {byStatusThen, StatusColorSelect, useColorFilter} from "../../../utils/sorting/Sort.jsx";
import {colorOf, matchesColor} from "../../../utils/status/StatusColor.js";
import {getUserRole} from "../../../utils/roles/UserRole.js";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";
import {useDelayedReorder} from "../../../utils/hooks/useDelayedReorder.js";

const normalizeStatus = (status) => String(status ?? "").toUpperCase();

// Display order: pending → rejected → approved (a missing / unknown status counts as pending)
const USER_STATUS_RANK = {PENDING: 0, REJECTED: 1, APPROVED: 2};
const byUserStatus = byStatusThen(() => 0, USER_STATUS_RANK);

function UserList({user, statusParam = "status", compact = false}) {
    const {t} = useTranslation();
    // Initial filter comes from the Home buttons (?status=GREEN|YELLOW|RED)
    const [status, setStatus] = useColorFilter(statusParam);
    const isLoggedIn = Boolean(user?.isLoggedIn);
    const {dark} = useOutletContext();
    const s = getPostInternshipClasses(dark);
    const role = getUserRole();

    const fetchUsers = useCallback(async () => {
        if (!isLoggedIn) return null;
        const data = await role.fetchList();
        if (!Array.isArray(data)) throw new Error("Invalid user response");
        return data;
    }, [isLoggedIn, role]);

    // Loads, then keeps the list fresh on the polling clock
    const {items, setItems, failed, reload} = useLoadedList(fetchUsers);

    const changeStatus = async (userId, newStatus, request, errorLabel) => {
        // Optimistic UI update
        setItems((prev) =>
            (prev ?? []).map((u) => (u.studentId === userId || u.id === userId ? {...u, status: newStatus} : u))
        );
        try {
            await request(userId);
        } catch (err) {
            console.error(errorLabel, err);
            void reload(); // Revert on failure
        }
    };

    const handleReactivate = (id) => changeStatus(id, "APPROVED", role.reactivate, "Failed to reactivate user:");
    const handleDeny = (id) => changeStatus(id, "REJECTED", role.deny, "Failed to deny user:");

    const sortedUsers = useMemo(() => (items ?? [])
        .map((u) => ({...u, status: normalizeStatus(u.status) || undefined}))
        .filter((u) => matchesColor(colorOf(u.status), status))
        .sort(byUserStatus), [items, status]);
    const [displayed, listRef] = useDelayedReorder(items === null ? null : sortedUsers, {
        source: items?.map((u) => ({...u, status: normalizeStatus(u.status) || undefined})),
        resetKey: status
    });

    let body;
    if (failed && items === null) {
        body = <p className={s.errorText} role="alert">{t("error.unknown")}</p>;
    } else if (items === null) {
        body = <p className={s.loadingText}>{t("commonFields.loading")}</p>;
    } else {
        body = displayed.map((u) => (
            <UserCard
                key={u.id}
                firstname={u.firstName}
                lastname={u.lastName}
                studentid={u.studentId}
                status={u.status}
                dark={dark}
                filterColor={status}
                onReactivate={() => handleReactivate(u.id)}
                onDeny={() => handleDeny(u.id)}
            />
        ));
    }

    return (
        <div className={compact ? "w-full min-w-0" : s.page}>
            <div ref={listRef} className={`${compact ? "w-full min-w-0" : s.listSection} space-y-3`}>
                <div className="flex justify-start">
                    <StatusColorSelect
                        dark={dark}
                        page="managerUsers"
                        value={status}
                        onChange={setStatus}
                        ariaLabel={t("internshipFilters.allStatuses")}
                    />
                </div>
                {body}
            </div>
        </div>
    );
}

export default UserList;