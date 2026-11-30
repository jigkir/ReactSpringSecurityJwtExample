// src/utils/SessionContext.jsx
import {createContext, useCallback, useEffect, useMemo, useRef, useState} from "react";
import {getSessions} from "../../components/shared/core/api/Api.jsx";
import {usePolling} from "../hooks/usePolling.js";

export const SessionContext = createContext(null);

const findTargetSession = (sessions) => sessions.find((session) => session.target) ?? null;

/**
 * Sessions of the logged-in user and the session chosen in the navbar.
 * Each login starts on the target session (the one students look for an internship for),
 * so a user never keeps the session chosen by the previous user of the browser.
 */
export function SessionProvider({userId, children}) {
    const [sessions, setSessions] = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [sessionsLoadFailed, setSessionsLoadFailed] = useState(false);
    const currentUserId = useRef(userId);

    const loadSessions = useCallback(async () => {
        const requestedFor = currentUserId.current;
        try {
            const {sessions: loadedSessions} = await getSessions();
            // Ignore the answer if the user changed while it was loading
            if (requestedFor !== currentUserId.current) return;
            setSessions(loadedSessions);
            setSessionsLoadFailed(false);
        } catch {
            if (requestedFor === currentUserId.current) setSessionsLoadFailed(true);
        }
    }, []);

    useEffect(() => {
        currentUserId.current = userId;
        setSessions([]);
        setSelectedSession(null);
        setSessionsLoadFailed(false);
        if (userId) void loadSessions();
    }, [userId, loadSessions]);

    // Keeps the selection in step with every load, including a successful retry
    useEffect(() => {
        setSelectedSession((current) => {
            const fresh = sessions.find((session) => session.id === current?.id);
            if (!fresh) return findTargetSession(sessions);
            // Same reference if nothing changed, to avoid reloading the pages on each poll
            return JSON.stringify(fresh) === JSON.stringify(current) ? current : fresh;
        });
    }, [sessions]);

    // The next target session (created once the winter is over) appears without logging in again
    usePolling(loadSessions, Boolean(userId));

    const value = useMemo(
        () => ({
            sessions,
            targetSession: findTargetSession(sessions),
            selectedSession,
            setSelectedSession,
            sessionsLoadFailed
        }),
        [sessions, selectedSession, sessionsLoadFailed],
    );

    return (
        <SessionContext.Provider value={value}>
            {children}
        </SessionContext.Provider>
    );
}