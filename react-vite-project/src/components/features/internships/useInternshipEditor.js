import {useState} from "react";
import {
    createInternship,
    deleteInternship,
    getApplicationCount,
    getInternshipIdsWithApplications,
    getInternshipIdsWithContract,
} from "../../shared/core/api/Api.jsx";
import {useLoadedList} from "../../../utils/hooks/useLoadedList.js";

const HTTP_CONFLICT = 409;

const fetchNothing = async () => null;

// What locks an offer: applications (students applied to its current content) and a contract
// (the contract refers to it)
const fetchLocks = async () => {
    const [applicationCounts, withApplications, withContract] = await Promise.all([
        getApplicationCount(), getInternshipIdsWithApplications(), getInternshipIdsWithContract()]);
    return {
        applicationCounts,
        withApplications: new Set(withApplications),
        withContract: new Set(withContract),
    };
};

/** {locks, failed}: `locks` is null while loading, or when `enabled` is false. */
export function useInternshipLocks(enabled) {
    const {items: locks, failed} = useLoadedList(enabled ? fetchLocks : fetchNothing);
    return {locks, locksFailed: failed && locks === null};
}

/**
 * Inline create / edit form and the delete action of the employer and manager pages.
 * `form` is null when closed, {internship: null} when creating, {internship} when editing.
 * `setInternships` patches the loaded list after a save or a delete.
 * `update` is the edit call of the role: (id, payload) => updated internship.
 */
export function useInternshipEditor(setInternships, update) {
    const [form, setForm] = useState(null);
    const [actionError, setActionError] = useState(""); // translation key

    // Create or update depending on what the form is editing. Returns {success, message?} for the form.
    const save = async (payload) => {
        const editing = form?.internship;
        try {
            if (editing) {
                const updated = await update(editing.id, payload);
                setInternships((prev) => prev.map((i) => (i.id === editing.id ? {...i, ...updated} : i)));
            } else {
                const saved = await createInternship(payload);
                setInternships((prev) => [saved, ...(prev ?? [])]);
            }
            return {success: true};
        } catch (err) {
            const message = editing && err.status === HTTP_CONFLICT
                ? {key: "postInternship.editLockedError"}
                : err.i18n ?? {key: "postInternship.createGenericError"};
            return {success: false, message};
        }
    };

    const remove = async (id) => {
        setActionError("");
        try {
            await deleteInternship(id);
            setInternships((prev) => prev.filter((i) => i.id !== id));
            if (form?.internship?.id === id) setForm(null);
        } catch {
            setActionError("postInternship.deleteGenericError");
        }
    };

    return {
        form,
        actionError,
        openCreate: () => setForm({internship: null}),
        openEdit: (internship) => setForm({internship}),
        closeForm: () => setForm(null),
        save,
        remove,
    };
}