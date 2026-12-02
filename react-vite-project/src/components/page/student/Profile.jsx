import {useEffect, useState} from "react";
import {useNavigate, useOutletContext} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {getAuthClasses} from "../../../styles/theme/AppStyles.jsx";
import {
    getCurrentUser,
    updateStudentEmail,
    updateStudentPassword,
} from "../../shared/core/api/Api.jsx";
import {
    Field,
    EyeIcon,
    EmailField,
    PasswordField,
    ConfirmPasswordField,
    SubmitButton,
    validateField,
    translateWarning,
} from "../../../utils/forms/CommonFields.jsx";
import {PATHS} from "../../../routes/AppRoutes.jsx";

const CurrentPasswordField = ({
                                  id, value, onChange, warning, classes,
                              }) => {
    const {t} = useTranslation();
    const [show, setShow] = useState(false);

    return (
        <Field
            id={id}
            label={t("profile.currentPassword")}
            warning={warning}
            labelClass={classes.labelClass}
            errorClass={classes.errorClass}
        >
            <div className="flex gap-2">
                <input
                    id={id}
                    name={id}
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    value={value}
                    onChange={onChange}
                    required
                    className={classes.fieldClass}
                />

                <button
                    type="button"
                    onClick={() => setShow((prev) => !prev)}
                    aria-label={t(show
                        ? "commonFields.hidePassword"
                        : "commonFields.showPassword")}
                    className={classes.eyeClass}
                >
                    <EyeIcon open={show}/>
                </button>
            </div>
        </Field>
    );
};

const Profile = ({user, setUser}) => {
    const navigate = useNavigate();
    const {dark} = useOutletContext();
    const {t} = useTranslation();

    const classes = getAuthClasses(dark);

    const {
        pageClass,
        cardClass,
        titleClass,
        fieldClass,
        labelClass,
        errorClass,
        eyeClass,
        submitClass,
        serverErrorClass,
        passwordHintClass,
    } = classes;

    const [fetchedEmail, setFetchedEmail] = useState("");
    const [emailFetchError, setEmailFetchError] = useState("");

    const currentEmail = user?.email || fetchedEmail;

    const [emailForm, setEmailForm] = useState({
        newEmail: "",
        currentPassword: "",
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [emailWarnings, setEmailWarnings] = useState({});
    const [passwordWarnings, setPasswordWarnings] = useState({});

    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const [submitting, setSubmitting] = useState("");

    useEffect(() => {
        if (user?.email) return;

        let active = true;

        getCurrentUser()
            .then((data) => {
                if (active) setFetchedEmail(data.email);
            })
            .catch(() => {
                if (active) {
                    setEmailFetchError({
                        key: "profile.couldNotLoadEmail",
                    });
                }
            });

        return () => {
            active = false;
        };
    }, [user?.email]);

    const updateEmailField = (field, value) => {
        setEmailForm((prev) => ({...prev, [field]: value}));
        setEmailWarnings((prev) => ({...prev, [field]: ""}));
        setEmailError("");
    };

    const updatePasswordField = (field, value) => {
        setPasswordForm((prev) => ({...prev, [field]: value}));
        setPasswordWarnings((prev) => ({
            ...prev,
            [field]: "",
            ...(field === "newPassword"
                ? {confirmPassword: ""}
                : {}),
        }));
        setPasswordError("");
    };

    const validateEmailForm = () => {
        const warnings = {
            newEmail: validateField("email", emailForm.newEmail),
            currentPassword: emailForm.currentPassword
                ? ""
                : {key: "commonFields.requiredPassword"},
        };

        if (!warnings.newEmail &&
            emailForm.newEmail.trim().toLowerCase() ===
            currentEmail.toLowerCase()) {
            warnings.newEmail = {key: "profile.sameEmail"};
        }

        setEmailWarnings(warnings);

        return !Object.values(warnings).some(Boolean);
    };

    const validatePasswordForm = () => {
        const warnings = {
            currentPassword: passwordForm.currentPassword
                ? ""
                : {key: "commonFields.requiredPassword"},

            newPassword: validateField(
                "password",
                passwordForm.newPassword
            ),

            confirmPassword: validateField(
                "confirmPassword",
                passwordForm.confirmPassword,
                {password: passwordForm.newPassword}
            ),
        };

        setPasswordWarnings(warnings);

        return !Object.values(warnings).some(Boolean);
    };

    const getProfileError = (err, type) => {
        if (err.status === 400 &&
            err.body?.message === "Incorrect current password") {
            return {key: "profile.incorrectCurrentPassword"};
        }

        if (type === "email" && err.status === 409) {
            return {key: "profile.emailAlreadyUsed"};
        }

        return err.i18n || {key: "profile.updateFailed"};
    };

    // Updating credentials invalidates the existing JWT.
    const finishUpdate = (type) => {
        localStorage.removeItem("token");
        setUser({});

        navigate(PATHS.LOGIN, {
            replace: true,
            state: {profileUpdated: type},
        });
    };

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        setEmailError("");

        if (!validateEmailForm()) return;

        setSubmitting("email");

        try {
            await updateStudentEmail(
                emailForm.newEmail.trim().toLowerCase(),
                emailForm.currentPassword
            );

            finishUpdate("email");
        } catch (err) {
            setEmailError(getProfileError(err, "email"));
        } finally {
            setSubmitting("");
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        setPasswordError("");

        if (!validatePasswordForm()) return;

        setSubmitting("password");

        try {
            await updateStudentPassword(
                passwordForm.currentPassword,
                passwordForm.newPassword
            );

            finishUpdate("password");
        } catch (err) {
            setPasswordError(getProfileError(err, "password"));
        } finally {
            setSubmitting("");
        }
    };

    const fieldProps = {
        labelClass,
        fieldClass,
        errorClass,
    };

    return (
        <div className={pageClass}>
            <div className="w-full max-w-4xl">

                <h1 className={titleClass}>
                    {t("profile.title")}
                </h1>

                <p className={`${classes.subtextClass} mb-6`}>
                    {t("profile.subtitle")}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

                    {/* Change email */}
                    <section className={`${cardClass} mx-auto flex flex-col`}>
                        <h2 className={titleClass}>
                            {t("profile.changeEmail")}
                        </h2>

                        <form onSubmit={handleEmailSubmit} noValidate className="flex flex-col flex-1">
                            <fieldset
                                disabled={!!submitting}
                                className="flex flex-col flex-1 gap-4"
                            >
                                {emailError && (
                                    <div className={serverErrorClass} role="alert">
                                        {translateWarning(t, emailError)}
                                    </div>
                                )}

                                <Field
                                    id="currentEmail"
                                    label={t("profile.currentEmail")}
                                    labelClass={labelClass}
                                    errorClass={errorClass}
                                    warning={translateWarning(t, emailFetchError)}
                                >
                                    <input
                                        id="currentEmail"
                                        type="email"
                                        value={currentEmail}
                                        readOnly
                                        className={`${fieldClass} opacity-70`}
                                    />
                                </Field>

                                <EmailField
                                    {...fieldProps}
                                    value={emailForm.newEmail}
                                    onChange={(e) =>
                                        updateEmailField("newEmail", e.target.value)}
                                    warning={translateWarning(
                                        t, emailWarnings.newEmail)}
                                />

                                <CurrentPasswordField
                                    id="emailCurrentPassword"
                                    classes={classes}
                                    value={emailForm.currentPassword}
                                    onChange={(e) =>
                                        updateEmailField("currentPassword", e.target.value)}
                                    warning={translateWarning(
                                        t, emailWarnings.currentPassword)}
                                />

                                <div className="mt-auto">
                                    <SubmitButton
                                        disabled={
                                            !emailForm.newEmail ||
                                            !emailForm.currentPassword ||
                                            !!submitting
                                        }
                                        loading={submitting === "email"}
                                        loadingLabel={t("profile.saving")}
                                        label={t("profile.updateEmail")}
                                        icon="check"
                                        submitClass={submitClass}
                                    />
                                </div>
                            </fieldset>
                        </form>
                    </section>

                    {/* Change password */}
                    <section className={`${cardClass} mx-auto flex flex-col`}>
                        <h2 className={titleClass}>
                            {t("profile.changePassword")}
                        </h2>

                        <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-col flex-1">
                            <fieldset
                                disabled={!!submitting}
                                className="flex flex-col flex-1 gap-4"
                            >
                                {passwordError && (
                                    <div className={serverErrorClass} role="alert">
                                        {translateWarning(t, passwordError)}
                                    </div>
                                )}

                                <CurrentPasswordField
                                    id="passwordCurrentPassword"
                                    classes={classes}
                                    value={passwordForm.currentPassword}
                                    onChange={(e) =>
                                        updatePasswordField("currentPassword", e.target.value)}
                                    warning={translateWarning(
                                        t, passwordWarnings.currentPassword)}
                                />

                                <PasswordField
                                    {...fieldProps}
                                    eyeClass={eyeClass}
                                    value={passwordForm.newPassword}
                                    onChange={(e) =>
                                        updatePasswordField("newPassword", e.target.value)}
                                    warning={translateWarning(
                                        t, passwordWarnings.newPassword)}
                                    show={showPassword}
                                    onToggleShow={() =>
                                        setShowPassword((prev) => !prev)}
                                    hint={t("profile.passwordRequirements")}
                                    passwordHintClass={passwordHintClass}
                                />

                                <ConfirmPasswordField
                                    {...fieldProps}
                                    eyeClass={eyeClass}
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) =>
                                        updatePasswordField("confirmPassword", e.target.value)}
                                    warning={translateWarning(
                                        t, passwordWarnings.confirmPassword)}
                                    show={showConfirmation}
                                    onToggleShow={() =>
                                        setShowConfirmation((prev) => !prev)}
                                />

                                <div className="mt-auto">
                                    <SubmitButton
                                        disabled={
                                            !passwordForm.currentPassword ||
                                            !passwordForm.newPassword ||
                                            !passwordForm.confirmPassword ||
                                            !!submitting
                                        }
                                        loading={submitting === "password"}
                                        loadingLabel={t("profile.saving")}
                                        label={t("profile.updatePassword")}
                                        icon="check"
                                        submitClass={submitClass}
                                    />
                                </div>
                            </fieldset>
                        </form>
                    </section>
                </div>

                <p className={`${passwordHintClass} text-center mt-6`}>
                    {t("profile.reloginNotice")}
                </p>
            </div>
        </div>
    );
};

export default Profile;