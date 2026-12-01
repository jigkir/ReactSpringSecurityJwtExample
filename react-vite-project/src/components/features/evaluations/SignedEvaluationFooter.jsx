import {useTranslation} from "react-i18next";
import Icon from "../../../styles/ui/Icon.jsx";
import {getInternshipCardClasses} from "../../../styles/theme/AppStyles.jsx";

function SignedEvaluationFooter({dark, signedAt, children}) {
    const {t, i18n} = useTranslation();
    const cardClasses = getInternshipCardClasses(dark);
    const locale = i18n.resolvedLanguage?.startsWith("fr") ? "fr-CA" : "en-CA";
    const date = new Intl.DateTimeFormat(locale, {dateStyle: "long", timeStyle: "short"}).format(new Date(signedAt));

    return (
        <div className={`${cardClasses.detailsRow} items-center justify-between`}>
            <p className={`flex items-center gap-2 ${dark ? "text-red-400" : "text-red-600"}`}>
                <Icon name="lock" size={20}/>
                {t("signedEvaluation.lockedOn", {date})}
            </p>
            {children}
        </div>
    );
}

export default SignedEvaluationFooter;