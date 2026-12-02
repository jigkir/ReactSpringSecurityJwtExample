const HTTP_BAD_REQUEST = 400;
const HTTP_CONFLICT = 409;

// What the user changed: the login page then shows the matching message
export const PROFILE_UPDATE = {EMAIL: "email", PASSWORD: "password"};

export const PROFILE_UPDATED_MESSAGE_KEYS = {
    [PROFILE_UPDATE.EMAIL]: "profile.emailUpdated",
    [PROFILE_UPDATE.PASSWORD]: "profile.passwordUpdated",
};

// The forms are checked before sending, so a 400 means the current password is wrong
export function getProfileError(err, update) {
    if (err.status === HTTP_BAD_REQUEST) {
        return {key: "profile.incorrectCurrentPassword"};
    }

    if (update === PROFILE_UPDATE.EMAIL && err.status === HTTP_CONFLICT) {
        return {key: "profile.emailAlreadyUsed"};
    }

    return err.i18n || {key: "profile.updateFailed"};
}