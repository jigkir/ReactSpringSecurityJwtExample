/**
 * SignContractForm.jsx — Inline form to sign a contract (manager, employer or student).
 *
 * Thin wrapper around the shared SignForm (components/shared/documents/SignForm.jsx), which holds
 * the whole behaviour: "I accept the terms" checkbox, password confirmation (hidden in Dev mode),
 * error display and auto-close on success. Only the translation prefix and the fallback error
 * key are specific to contracts.
 *
 * Props (forwarded to SignForm)
 *   dark      boolean
 *   devMode   boolean   hides the password field
 *   onSubmit  function  async ({termsAccepted, password}) => {success, message?}
 *   onClose   function  closes the form
 */

import SignForm from "../../shared/documents/SignForm.jsx";

function SignContractForm(props) {
    return <SignForm {...props} i18nPrefix="managerContracts" fallbackErrorKey="managerContracts.actionFailed"/>;
}

export default SignContractForm;
