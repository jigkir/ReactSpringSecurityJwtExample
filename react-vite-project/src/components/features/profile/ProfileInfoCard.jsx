import {useTranslation} from "react-i18next";
import Icon from "../../../styles/ui/Icon.jsx";

// Sign-up details under the banner, in display order. The backend only sends the fields of the user's role.
const PROFILE_FIELDS = [
    {name: "studentId", labelKey: "profile.fields.studentId", icon: "badge"},
    {name: "teacherId", labelKey: "profile.fields.teacherId", icon: "badge"},
    {name: "companyName", labelKey: "profile.fields.companyName", icon: "apartment"},
    {
        name: "discipline",
        labelKey: "commonFields.discipline",
        icon: "school",
        valueKey: (discipline) => `disciplines.${discipline.toLowerCase()}`
    },
    {name: "phoneNumber", labelKey: "profile.fields.phoneNumber", icon: "call"},
    {name: "accessSession", labelKey: "profile.fields.accessSession", icon: "calendar_month"},
];

function ProfileInfoCard({profile, classes}) {
    const {t} = useTranslation();
    const fields = PROFILE_FIELDS.filter(({name}) => profile[name] != null);

    return (
        <section className={classes.cardClass}>
            <h2 className={classes.titleClass}>
                <Icon name="info" size={22} className={classes.titleIcon}/>
                {t("profile.infoTitle")}
            </h2>

            <dl className={classes.infoGrid}>
                {fields.map(({name, labelKey, icon, valueKey}) => (
                    <div key={name} className={classes.infoItem}>
                        <dt className={classes.infoLabel}>
                            <Icon name={icon} size={16} className={classes.titleIcon}/>
                            {t(labelKey)}
                        </dt>
                        <dd className={classes.infoValue}>
                            {valueKey ? t(valueKey(profile[name])) : profile[name]}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export default ProfileInfoCard;