import {useTranslation} from "react-i18next";
import Icon from "./Icon.jsx";

// Red asterisk placed after the label of a mandatory field (screen readers hear "required")
function RequiredMark({className = ""}) {
    const {t} = useTranslation();
    return (
        <>
            <span aria-hidden="true" className={`ml-1 font-bold text-red-500 ${className}`}>*</span>
            <span className="sr-only">{t("evaluationForm.required")}</span>
        </>
    );
}

// Banner at the top of an evaluation form: how many required fields are left
export function RequiredNote({dark, missing, dirty = false}) {
    const {t} = useTranslation();
    const complete = missing === 0;

    const tone = complete
        ? dark ? "border-green-500/40 bg-green-500/10 text-green-200" : "border-green-300 bg-green-50 text-green-800"
        : dark ? "border-amber-400/40 bg-amber-500/10 text-amber-100" : "border-amber-300 bg-amber-50 text-amber-900";

    const title = complete
        ? t(dirty ? "evaluationForm.allFilledSave" : "evaluationForm.allFilled")
        : t("evaluationForm.missing", {count: missing});

    return (
        <div className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${tone}`}>
            <Icon name={complete ? "check_circle" : "info"} size={20} className="mt-0.5 shrink-0"/>
            <div>
                <p className="font-semibold">{title}</p>
                {!complete && <p>{t("evaluationForm.requiredNote")}</p>}
            </div>
        </div>
    );
}

export default RequiredMark;