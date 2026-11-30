import {useMemo} from "react";
import {useCloseShownNotifications} from "../../components/shared/notification/NotificationsProvider.jsx";

/**
 * Closes the session-scoped notifications of the items a page lists.
 * `items` is the loaded list, or null while loading. Handles the memoization
 * useCloseShownNotifications requires.
 */
export function useCloseNotificationsOfItems(targetType, items) {
    const ids = useMemo(() => (items ? items.map((item) => item.id) : null), [items]);
    useCloseShownNotifications(targetType, ids);
}