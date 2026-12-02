import {useTranslation} from "react-i18next";

// Banner of the profile page: initials, name, email and role
function ProfileHeader({profile, classes}) {
    const {t} = useTranslation();
    const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

    return (
        <section className={classes.banner}>
            <span className={classes.avatar} aria-hidden="true">{initials}</span>

            <div className="min-w-0">
                <p className={classes.overline}>{t("profile.title")}</p>
                <h1 className={classes.name}>{profile.firstName} {profile.lastName}</h1>
                <p className={classes.email}>{profile.email}</p>
                <span className={classes.roleChip}>{t(`navbar.${profile.role.toLowerCase()}`)}</span>
            </div>
        </section>
    );
}

export default ProfileHeader;