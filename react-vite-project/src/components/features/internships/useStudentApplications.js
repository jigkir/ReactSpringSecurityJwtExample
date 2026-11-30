import {useCallback, useMemo} from "react";
import {
    getDocuments,
    getStudentAppliedInternships,
    getStudentCvs
} from "../../shared/core/api/Api.jsx";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";

const ACCEPTED_OFFER = "ACCEPTED";

// Display order: offers never seen, then seen ones, then the ones the student applied to
const GROUP = {NEW: 0, OLD: 1, APPLIED: 2};

const groupOf = (internship, appliedIds) => {
    if (appliedIds.has(internship.id)) return GROUP.APPLIED;
    return internship.viewed ? GROUP.OLD : GROUP.NEW;
};

export const orderByApplication = (list, appliedIds) =>
    [...list].sort((a, b) => groupOf(a, appliedIds) - groupOf(b, appliedIds));

// Module level = stable references for useLoadedList
const fetchNothing = async () => null;

const fetchUsableCvs = async () =>
    (await getStudentCvs()).filter((cv) => cv.visibility === "VISIBLE" && cv.status === "APPROVED");

const documentFetcher = (type) => async () => {
    const list = await getDocuments(type);
    return Array.isArray(list) ? list : [];
};
const fetchLetters = documentFetcher("COVER_LETTER");
const fetchTranscripts = documentFetcher("TRANSCRIPT");

/**
 * Everything a student needs next to the offers: applications of the session, usable CVs,
 * letters and transcripts. `enabled` is false for the other roles: nothing is requested.
 */
export function useStudentApplications(enabled, selectedSession) {
    const fetchApplications = useCallback(
        async () => (enabled && selectedSession ? getStudentAppliedInternships(selectedSession.id) : null),
        [enabled, selectedSession]);

    const {items: applications, reload: reloadApplications} = useLoadedList(fetchApplications);
    const {items: loadedCvs, failed: cvsFailed} = useLoadedList(enabled ? fetchUsableCvs : fetchNothing);
    const {items: letters, reload: reloadLetters} = useLoadedList(enabled ? fetchLetters : fetchNothing);
    const {items: transcripts, reload: reloadTranscripts} = useLoadedList(enabled ? fetchTranscripts : fetchNothing);

    const applicationByInternship = useMemo(
        () => new Map((applications ?? []).map((application) => [application.internshipId, application])),
        [applications]);
    const appliedIds = useMemo(() => new Set(applicationByInternship.keys()), [applicationByInternship]);

    return {
        applicationByInternship,
        appliedIds,
        hired: (applications ?? []).some((application) => application.studentInternshipConsent === ACCEPTED_OFFER),
        // null hides the apply controls while loading; a failed load shows "no approved CV" instead
        cvs: loadedCvs ?? (cvsFailed ? [] : null),
        letters: letters ?? [],
        transcripts: transcripts ?? [],
        reloadApplications,
        reloadLetters,
        reloadTranscripts,
    };
}