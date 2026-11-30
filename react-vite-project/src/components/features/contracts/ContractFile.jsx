/**
 * ContractFile.jsx — Page that shows one contract as a PDF (manager, employer or student).
 *
 * Location: components/contracts/ContractFile.jsx
 * Routes: /manager/contracts/:id, /employer/contracts/:id and /student/contracts/:id
 *         (opened by the "Download the contract" button of ContractCard)
 *
 * The PDF page itself (FR / EN switch, "Download this PDF", "Download both", file naming,
 * preview) lives in the shared PdfFilePage (components/shared/documents/PdfFilePage.jsx).
 * This component only supplies what is specific to contracts: the contract id, the back route,
 * the translation keys, the document type and the fetch function.
 *
 * Opening this page closes the "contract to sign" notification of this contract
 * (and only this one: session-scoped, see NotificationsProvider).
 *
 * Access control is handled by <RequireRole/> in App.jsx, and enforced again by the backend
 * (a contract of another party is not found).
 */

import {useMemo} from "react";
import {useOutletContext, useParams} from "react-router-dom";
import {getContractFile} from "../../shared/core/api/Api.jsx";
import {TARGET_TYPE, useCloseShownNotifications} from "../../shared/notification/NotificationsProvider.jsx";
import {getContractRole} from "../../../utils/roles/ContractRole.js";
import PdfFilePage from "../../shared/documents/PdfFilePage.jsx";

const ContractFile = () => {
    const {dark, user} = useOutletContext();
    const {id} = useParams();
    const {filePath} = getContractRole(user);
    const contractId = Number(id);

    // Opening the contract closes its notification (must be memoized)
    const shownIds = useMemo(() => [contractId], [contractId]);
    useCloseShownNotifications(TARGET_TYPE.CONTRACT, shownIds);

    return (
        <PdfFilePage
            dark={dark} id={contractId} backTo={filePath.replace(/\/:id$/, "")}
            titleKey="managerContracts.file.title" subtitleKey="managerContracts.file.subtitle"
            backKey="managerContracts.file.back" docType="contract"
            fetchFile={getContractFile}
        />
    );
};

export default ContractFile;