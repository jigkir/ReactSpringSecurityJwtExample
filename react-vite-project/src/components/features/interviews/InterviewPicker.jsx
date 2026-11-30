import {getInternshipFormClasses} from "../../../styles/theme/AppStyles.jsx";
import Button from "../../../styles/ui/Button.jsx";
import Icon from "../../../styles/ui/Icon.jsx";
import {useTranslation} from "react-i18next";
import {useOutletContext} from "react-router-dom";
import {Field, PHONE_REGEX, PhoneNumberField, translateWarning} from "../../../utils/forms/CommonFields.jsx";
import {useState} from "react";
import AutoResizeTextarea from "../../../styles/ui/AutoResizeTextarea.jsx";

const digitsOnly = (value) => String(value ?? "").replace(/\D/g, "");

const formatPhone = (digits) => `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;

const INITIAL_FORM = {
    interviewDate: "",
    message: "",
    phoneNumber: "",
    meetingType: "",
    meetingDetails: "",
};

const toForm = (i) => i ? {
    interviewDate: i.interviewDate ?? "",
    message: i.message ?? "",
    phoneNumber: digitsOnly(i.interviewPhoneNumber),
    meetingType: i.meetingType ?? "",
    meetingDetails: i.meetingDetails ?? "",
} : INITIAL_FORM;

const MEETINGTYPE = ["ONLINE", "PHONE", "IN_PERSON"];

const MESSAGE_MIN = 2;
const MESSAGE_MAX = 500;
const DETAILS_MAX = 255;

const pad = (n) => String(n).padStart(2, "0");

// Local time in the format <input type="datetime-local"> expects: YYYY-MM-DDTHH:mm
const getNow = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function buildPayload(formData, interview, needsPhoneChoice) {
    const now = getNow();
    const isPastDate = (value, original) => value < now && value !== original;

    const message = formData.message.trim();
    const meetingDetails = formData.meetingDetails.trim();

    if (isPastDate(formData.interviewDate, interview?.interviewDate)) {
        return {error: {key: "interview.errorDate"}};
    }

    if (!MEETINGTYPE.includes(formData.meetingType)) {
        return {error: {key: "interview.errorMeetingType"}};
    }

    const isPhone = formData.meetingType === "PHONE";
    if (isPhone && needsPhoneChoice) {
        return {error: {key: "interview.errorPhoneChoice"}};
    }
    if (isPhone && !PHONE_REGEX.test(formData.phoneNumber)) {
        return {error: {key: "interview.errorInvalidPhoneNumber"}};
    }

    if (message.length < MESSAGE_MIN || meetingDetails.length < 1) {
        return {error: {key: "interview.errorTooShort"}};
    }

    if (message.length > MESSAGE_MAX || meetingDetails.length > DETAILS_MAX) {
        return {error: {key: "interview.errorTooLong"}};
    }


    return {
        payload: {
            message,
            interviewDate: formData.interviewDate,
            meetingType: formData.meetingType,
            meetingDetails,
            ...(isPhone && {interviewPhoneNumber: formData.phoneNumber}),
        },
    };
}


function InterviewPicker({dark, onClose, onSendOffer, interview}) {
    const s = getInternshipFormClasses(dark);
    const {t} = useTranslation();
    const {user} = useOutletContext();
    const [error, setError] = useState(null);
    const minDate = getNow();
    const [formData, setFormData] = useState(() => toForm(interview));
    const isEdit = Boolean(interview);

    // Phone number saved on the employer's account (from sign up), only offered if it is valid
    const profilePhone = digitsOnly(user?.phoneNumber);
    const hasProfilePhone = PHONE_REGEX.test(profilePhone);

    // null = not answered yet, true = use the account number, false = enter another number
    const [useProfilePhone, setUseProfilePhone] = useState(() => {
        if (!interview?.interviewPhoneNumber) return null;
        return digitsOnly(interview.interviewPhoneNumber) === profilePhone;
    });

    const isPhone = formData.meetingType === "PHONE";
    const needsPhoneChoice = isPhone && hasProfilePhone && useProfilePhone === null;
    const showPhoneField = isPhone && (!hasProfilePhone || useProfilePhone === false);

    const chooseProfilePhone = (yes) => {
        setUseProfilePhone(yes);
        setError(null);
        setFormData((prev) => ({...prev, phoneNumber: yes ? profilePhone : ""}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        const {error: validationError, payload} = buildPayload(formData, interview, needsPhoneChoice);
        if (validationError) return setError(validationError);

        const result = await onSendOffer(payload);

        // Failure: keep everything the user typed so nothing is lost
        if (!result?.success) return setError(result?.message || {key: "postInternship.createGenericError"});

        // Success: close (the parent unmounts the form, which resets it)
        onClose();
    };

    const handleChange = (e) => {
        const {name, value} = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "meetingType" ? {phoneNumber: ""} : {}),
        }));
        if (name === "meetingType") {
            setUseProfilePhone(null);
            setError(null);
        }
    };

    const phoneWarning = error?.key === "interview.errorInvalidPhoneNumber" ? translateWarning(t, error) : "";

    return (
        <section className={s.wrapper}>
            <div className={s.header}>
                <h2 className={s.title}>{isEdit ? t("interview.editTitle") : t("interview.title")}</h2>
            </div>

            <form onSubmit={handleSubmit} className={s.form}>
                {error && (
                    <div className={s.errorBanner} role="alert">
                        <span>{translateWarning(t, error)}</span>
                    </div>
                )}

                {/* Message: grows with its content */}
                <Field id="message" label={t("interview.messageLabel")} labelClass={s.label}>
                    <AutoResizeTextarea
                        id="message" name="message" rows={3} value={formData.message}
                        onChange={handleChange}
                        className={s.textarea} required
                    />
                </Field>

                <div className={s.grid2}>
                    <Field id="interviewDate" label={t("interview.meetingTimeLabel")} labelClass={s.label}>
                        <input
                            id="interviewDate" type="datetime-local" name="interviewDate" value={formData.interviewDate}
                            min={minDate} onChange={handleChange}
                            className={s.input} required
                        />
                    </Field>
                </div>

                {/* Meeting Type */}
                <Field id="meetingType" label={t("interview.meetingTypeLabel")} labelClass={s.label}>
                    <select
                        id="meetingType" name="meetingType" value={formData.meetingType}
                        onChange={handleChange} className={s.input} required
                    >
                        <option value="" disabled>{t("interview.selectPlaceholder")}</option>
                        {MEETINGTYPE.map((value) => (
                            <option key={value} value={value}>{t(`interview.meetingTypes.${value}`)}</option>
                        ))}
                    </select>
                </Field>

                {isPhone && hasProfilePhone && (
                    <div className={s.phoneCard}>
                        <p className={s.phoneQuestion}>
                            {t("interview.usePhoneQuestionStart")}{" "}
                            <span className={s.phoneNumber}>
                                <Icon name="call" size={16} className="mr-1 align-text-bottom"/>
                                {formatPhone(profilePhone)}
                            </span>{" "}
                            {t("interview.usePhoneQuestionEnd")}
                        </p>
                        <div className={s.phoneChoices}>
                            <Button type="button" dark={dark} tone="success" lockTone icon="check"
                                    className={useProfilePhone === true ? s.phoneYesSelected : ""}
                                    aria-pressed={useProfilePhone === true}
                                    onClick={() => chooseProfilePhone(true)}>
                                {t("interview.usePhoneYes")}
                            </Button>
                            <Button type="button" dark={dark} tone="danger" lockTone icon="close"
                                    className={useProfilePhone === false ? s.phoneNoSelected : ""}
                                    aria-pressed={useProfilePhone === false}
                                    onClick={() => chooseProfilePhone(false)}>
                                {t("interview.usePhoneNo")}
                            </Button>
                        </div>
                    </div>
                )}

                {showPhoneField && (
                    <PhoneNumberField
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        warning={phoneWarning}
                        labelClass={s.label}
                        fieldClass={s.input}
                        errorClass={s.fieldError}
                    />
                )}
                {/* Meeting Details: grows with its content */}
                <Field id="meetingDetails" label={t("interview.meetingDetailsLabel")} labelClass={s.label}>
                    <AutoResizeTextarea
                        id="meetingDetails" name="meetingDetails" rows={3} value={formData.meetingDetails}
                        onChange={handleChange}
                        className={s.textarea} required
                    />
                </Field>

                {/* Footer */}
                <div className={s.footer}>
                    <Button type="button" icon="close" tone="neutral" dark={dark} onClick={onClose}
                            className={s.footerBtn}>
                        {t("interview.cancelBtn")}
                    </Button>
                    <Button type="submit" icon="send" tone="primary" dark={dark} className={s.footerBtn}>
                        {isEdit ? t("interview.saveChanges") : t("interview.submitBtn")}
                    </Button>
                </div>
            </form>
        </section>
    );
}

export default InterviewPicker;