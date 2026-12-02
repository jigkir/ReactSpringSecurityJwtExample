import {useState} from "react";
import {useTranslation} from "react-i18next";
import Icon from "../../../styles/ui/Icon.jsx";
import {updateEmail} from "../../shared/core/api/Api.jsx";
import {
    CurrentPasswordField,
    EmailField,
    SubmitButton,
    translateWarning,
    validateField,
} from "../../../utils/forms/CommonFields.jsx";
import {getProfileError, PROFILE_UPDATE} from "./profileUpdate.js";

const EMPTY_FORM = {newEmail: "", currentPassword: ""};

function EmailChangeForm({currentEmail, classes, onUpdated}) {
    const {t} = useTranslation();
    const {cardClass, titleClass, fieldClass, labelClass, errorClass, submitClass, serverErrorClass} = classes;

    const [form, setForm] = useState(EMPTY_FORM);
    const [warnings, setWarnings] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const updateField = (field, value) => {
        setForm((prev) => ({...prev, [field]: value}));
        setWarnings((prev) => ({...prev, [field]: ""}));
        setError("");
    };

    const validate = () => {
        const newWarnings = {
            newEmail: validateField("email", form.newEmail),
            currentPassword: form.currentPassword ? "" : {key: "commonFields.requiredPassword"},
        };

        if (!newWarnings.newEmail && form.newEmail.trim().toLowerCase() === currentEmail.toLowerCase()) {
            newWarnings.newEmail = {key: "profile.sameEmail"};
        }

        setWarnings(newWarnings);
        return !Object.values(newWarnings).some(Boolean);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        setError("");
        if (!validate()) return;

        setSubmitting(true);
        try {
            await updateEmail(form.newEmail.trim().toLowerCase(), form.currentPassword);
            onUpdated(PROFILE_UPDATE.EMAIL);
        } catch (err) {
            setError(getProfileError(err, PROFILE_UPDATE.EMAIL));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className={`${cardClass} mx-auto flex flex-col`}>
            <h2 className={titleClass}>
                <Icon name="mail" size={22} className={classes.titleIcon}/>
                {t("profile.changeEmail")}
            </h2>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1">
                <fieldset disabled={submitting} className="flex flex-col flex-1 gap-4">
                    {error && (
                        <div className={serverErrorClass} role="alert">
                            {translateWarning(t, error)}
                        </div>
                    )}

                    <div className={classes.infoItem}>
                        <p className={classes.infoLabel}>{t("profile.currentEmail")}</p>
                        <p className={classes.infoValue}>{currentEmail}</p>
                    </div>

                    <EmailField
                        labelClass={labelClass}
                        fieldClass={fieldClass}
                        errorClass={errorClass}
                        value={form.newEmail}
                        onChange={(e) => updateField("newEmail", e.target.value)}
                        warning={translateWarning(t, warnings.newEmail)}
                    />

                    <CurrentPasswordField
                        id="emailCurrentPassword"
                        classes={classes}
                        value={form.currentPassword}
                        onChange={(e) => updateField("currentPassword", e.target.value)}
                        warning={translateWarning(t, warnings.currentPassword)}
                    />

                    <div className="mt-auto">
                        <SubmitButton
                            disabled={!form.newEmail || !form.currentPassword || submitting}
                            loading={submitting}
                            loadingLabel={t("profile.saving")}
                            label={t("profile.updateEmail")}
                            icon="check"
                            submitClass={submitClass}
                        />
                    </div>
                </fieldset>
            </form>
        </section>
    );
}

export default EmailChangeForm;