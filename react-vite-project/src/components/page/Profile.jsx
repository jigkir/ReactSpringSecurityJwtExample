import {useEffect, useState} from "react";
import {useNavigate, useOutletContext} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {getProfileClasses} from "../../styles/theme/AppStyles.jsx";
import Icon from "../../styles/ui/Icon.jsx";
import {getProfile} from "../shared/core/api/Api.jsx";
import {PATHS} from "../../routes/AppRoutes.jsx";
import ProfileInfoCard from "../features/profile/ProfileInfoCard.jsx";
import ProfileHeader from "../features/profile/ProfileHeader.jsx";
import EmailChangeForm from "../features/profile/EmailChangeForm.jsx";
import PasswordChangeForm from "../features/profile/PasswordChangeForm.jsx";

// Profile of every role: the sign-up information, then the email and password changes
function Profile({setUser}) {
    const navigate = useNavigate();
    const {dark} = useOutletContext();
    const {t} = useTranslation();
    const classes = getProfileClasses(dark);

    const [profile, setProfile] = useState(null);
    const [loadError, setLoadError] = useState(false);

    useEffect(() => {
        let active = true;

        getProfile()
            .then((data) => {
                if (active) setProfile(data);
            })
            .catch(() => {
                if (active) setLoadError(true);
            });

        return () => {
            active = false;
        };
    }, []);

    // Updating credentials invalidates the existing JWT
    const finishUpdate = (update) => {
        localStorage.removeItem("token");
        setUser({});

        navigate(PATHS.LOGIN, {
            replace: true,
            state: {profileUpdated: update},
        });
    };

    return (
        <div className={classes.pageClass}>
            <div className={classes.container}>
                {loadError && (
                    <p className={classes.serverErrorClass} role="alert">{t("profile.loadError")}</p>
                )}

                {profile && (
                    <>
                        <ProfileHeader profile={profile} classes={classes}/>
                        <ProfileInfoCard profile={profile} classes={classes}/>
                    </>
                )}

                <section aria-labelledby="profile-security" className="flex flex-col gap-4">
                    <div>
                        <h2 id="profile-security" className={classes.sectionTitle}>
                            <Icon name="security" size={24} className={classes.titleIcon}/>
                            {t("profile.securityTitle")}
                        </h2>
                        <p className={classes.sectionHint}>{t("profile.reloginNotice")}</p>
                    </div>

                    <div className={classes.forms}>
                        <EmailChangeForm currentEmail={profile?.email ?? ""} classes={classes}
                                         onUpdated={finishUpdate}/>
                        <PasswordChangeForm classes={classes} onUpdated={finishUpdate}/>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Profile;