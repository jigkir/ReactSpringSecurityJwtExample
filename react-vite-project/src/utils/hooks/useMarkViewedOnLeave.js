import {useEffect, useRef} from "react";
import {markInternshipsAsViewed} from "../../components/shared/core/api/Api.jsx";

/** Marks `ids` as viewed when the page is left (the "New" badges stay while the student is on it). */
export function useMarkViewedOnLeave(ids) {
    const latestIds = useRef(ids);

    useEffect(() => {
        latestIds.current = ids;
    });

    useEffect(() => () => {
        if (latestIds.current.length > 0) {
            Promise.resolve(markInternshipsAsViewed(latestIds.current)).catch(() => {
            });
        }
    }, []);
}