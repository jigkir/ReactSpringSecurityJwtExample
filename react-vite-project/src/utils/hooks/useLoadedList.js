import {useCallback, useEffect, useRef, useState} from "react";
import {usePolling} from "./usePolling.js";

/**
 * Loads a list with `fetchList`, then keeps it fresh on the polling clock.
 * `fetchList` must be stable (a module-level function or a useCallback).
 *
 * Returns
 *   items     null while loading (or if this `fetchList` never succeeded), then the list
 *   setItems  lets a caller patch one row after an action instead of reloading
 *   failed    true when the last load failed
 *   reload    manual reload (retry button, after a mutation)
 */
export function useLoadedList(fetchList) {
    const [items, setItems] = useState(null);
    const [failed, setFailed] = useState(false);
    const issued = useRef(0); // number of the last request sent
    const oldestAccepted = useRef(0); // answers to older requests are ignored
    const loadedBy = useRef(null); // the fetchList that produced `items`

    const reload = useCallback(async () => {
        const id = ++issued.current;
        try {
            const data = await fetchList();
            if (id < oldestAccepted.current) return;
            oldestAccepted.current = id;
            loadedBy.current = fetchList;
            setItems(data);
            setFailed(false);
        } catch {
            if (id < oldestAccepted.current) return;
            oldestAccepted.current = id;
            // Rows from a previous fetchList (e.g. another session) must not stay on screen
            if (loadedBy.current !== fetchList) setItems(null);
            setFailed(true);
        }
    }, [fetchList]);

    useEffect(() => {
        // A new fetchList makes every request already in flight obsolete
        oldestAccepted.current = issued.current + 1;
        void reload();
    }, [reload]);

    usePolling(reload);

    return {items, setItems, failed, reload};
}
