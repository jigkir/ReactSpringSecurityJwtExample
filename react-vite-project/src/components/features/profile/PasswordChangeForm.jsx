import {useState} from "react";
import {useTranslation} from "react-i18next";
import {updatePassword} from "../../shared/core/api/Api.jsx";
import {
    ConfirmPasswordField,
    CurrentPasswordField,
    PasswordField,
    SubmitButton,
    translateWarning,
    validateField,
} from "../../../utils/forms/CommonFields.jsx";
import {getProfileError, PROFILE_UPDATE} from "./profileUpdate.js";
import Icon from "../../../styles/ui/Icon.jsx";

const EMPTY_FORM = {currentPassword: "", newPassword: "", confirmPassword: ""};

function PasswordChangeForm({classes, onUpdated}) {
    const {t} = useTranslation();
    const {
        cardClass, titleClass, fieldClass, labelClass, errorClass, eyeClass,
        submitClass, serverErrorClass, passwordHintClass,
    } = classes;

    const [form, setForm] = useState(EMPTY_FORM);
    const [warnings, setWarnings] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const updateField = (field, value) => {
        setForm((prev) => ({...prev, [field]: value}));
        setWarnings((prev) => ({
            ...prev,
            [field]: "",
            ...(field === "newPassword" ? {confirmPassword: ""} : {}),
        }));
        setError("");
    };

    const validate = () => {
        const newWarnings = {
            currentPassword: form.currentPassword ? "" : {key: "commonFields.requiredPassword"},
            newPassword: validateField("password", form.newPassword),
            confirmPassword: validateField("confirmPassword", form.confirmPassword, {password: form.newPassword}),
        };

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
            await updatePassword(form.currentPassword, form.newPassword);
            onUpdated(PROFILE_UPDATE.PASSWORD);
        } catch (err) {
            setError(getProfileError(err, PROFILE_UPDATE.PASSWORD));
        } finally {
            setSubmitting(false);
        }
    };

    const fieldProps = {labelClass, fieldClass, errorClass, eyeClass};

    return (
        <section className={`${cardClass} mx-auto flex flex-col`}>
            <h2 className={titleClass}>
                <Icon name="lock" size={22} className={classes.titleIcon}/>
                {t("profile.changePassword")}
            </h2>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1">
                <fieldset disabled={submitting} className="flex flex-col flex-1 gap-4">
                    {error && (
                        <div className={serverErrorClass} role="alert">
                            {translateWarning(t, error)}
                        </div>
                    )}

                    <CurrentPasswordField
                        id="passwordCurrentPassword"
                        classes={classes}
                        value={form.currentPassword}
                        onChange={(e) => updateField("currentPassword", e.target.value)}
                        warning={translateWarning(t, warnings.currentPassword)}
                    />

                    <PasswordField
                        {...fieldProps}
                        value={form.newPassword}
                        onChange={(e) => updateField("newPassword", e.target.value)}
                        warning={translateWarning(t, warnings.newPassword)}
                        show={showPassword}
                        onToggleShow={() => setShowPassword((prev) => !prev)}
                        hint={t("profile.passwordRequirements")}
                        passwordHintClass={passwordHintClass}
                    />

                    <ConfirmPasswordField
                        {...fieldProps}
                        value={form.confirmPassword}
                        onChange={(e) => updateField("confirmPassword", e.target.value)}
                        warning={translateWarning(t, warnings.confirmPassword)}
                        show={showConfirmation}
                        onToggleShow={() => setShowConfirmation((prev) => !prev)}
                    />

                    <div className="mt-auto">
                        <SubmitButton
                            disabled={!form.currentPassword || !form.newPassword || !form.confirmPassword || submitting}
                            loading={submitting}
                            loadingLabel={t("profile.saving")}
                            label={t("profile.updatePassword")}
                            icon="check"
                            submitClass={submitClass}
                        />
                    </div>
                </fieldset>
            </form>
        </section>
    );
}

export default PasswordChangeForm;