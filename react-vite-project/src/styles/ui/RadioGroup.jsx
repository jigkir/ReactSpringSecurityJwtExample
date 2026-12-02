import {useTranslation} from "react-i18next";
import {getChoiceClasses} from "../theme/AppStyles.jsx";
import Icon from "./Icon.jsx";
import RequiredMark from "./RequiredMark.jsx";

function RadioGroup({
                        label,
                        name,
                        options,
                        value,
                        error,
                        onChange,
                        clearValue = null,
                        required = false,
                        dark,
                    }) {
    const {t} = useTranslation();
    const textClass = dark ? "text-slate-200" : "text-gray-800";
    const hasSelection = value !== null && value !== undefined && value !== "";

    const clearClass = `inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-sm font-medium transition-colors disabled:hidden ${
        dark
            ? "border-red-400/50 bg-red-500/10 text-red-300 hover:bg-red-500/20"
            : "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
    }`;

    return (
        <fieldset className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className={`text-base font-semibold ${textClass}`}>
                    {label}
                    {required && <RequiredMark/>}
                </legend>
                {hasSelection && (
                    <button
                        type="button"
                        onClick={() => onChange(clearValue)}
                        className={clearClass}
                    >
                        <Icon name="close" size={14}/>
                        {t("workplaceEvaluation.clearSelection")}
                    </button>
                )}
            </div>
            <div className="flex flex-wrap gap-4">
                {options.map((opt) => (
                    <label
                        key={String(opt.value)}
                        className={`flex cursor-pointer items-center gap-2 text-base ${textClass}`}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={String(opt.value)}
                            checked={value === opt.value}
                            onChange={() => onChange(opt.value)}
                            className={getChoiceClasses(dark).radio}
                        />
                        <span>{opt.label}</span>
                    </label>
                ))}
            </div>
            {error && (
                <p className="text-sm text-red-500" role="alert">
                    {t(error)}
                </p>
            )}
        </fieldset>
    );
}

export default RadioGroup;