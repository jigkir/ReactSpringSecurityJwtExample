import {useState} from "react";
import {useTranslation} from "react-i18next";
import {useOutletContext} from "react-router-dom";
import EvaluationList from "../../features/evaluations/EvaluationList.jsx";
import InternEvaluationList from "../../features/evaluations/InternEvaluationList.jsx";
import Button from "../../../styles/ui/Button.jsx";
import {getAuthClasses} from "../../../styles/theme/AppStyles.jsx";

const EVALUATION_TAB = {
    WORKPLACE: "WORKPLACE",
    INTERN: "INTERN",
};

function Evaluations() {
    const {t} = useTranslation();
    const {dark, user} = useOutletContext();
    const {pageClass} = getAuthClasses(dark);
    const [activeTab, setActiveTab] = useState(EVALUATION_TAB.WORKPLACE);

    return (
        <div className={`${pageClass} items-start w-full`}>
            <div className="w-full max-w-4xl min-w-0 space-y-4 pt-6 px-4 sm:px-6">
                <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("evaluations.switchLabel")}>
                    <Button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === EVALUATION_TAB.WORKPLACE}
                        tone={activeTab === EVALUATION_TAB.WORKPLACE ? "accent" : "neutral"}
                        dark={dark}
                        onClick={() => setActiveTab(EVALUATION_TAB.WORKPLACE)}
                    >
                        {t("workplaceEvaluation.title")}
                    </Button>
                    <Button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === EVALUATION_TAB.INTERN}
                        tone={activeTab === EVALUATION_TAB.INTERN ? "accent" : "neutral"}
                        dark={dark}
                        onClick={() => setActiveTab(EVALUATION_TAB.INTERN)}
                    >
                        {t("internEvaluation.title")}
                    </Button>
                </div>

                {activeTab === EVALUATION_TAB.WORKPLACE ? (
                    <EvaluationList dark={dark} user={user}/>
                ) : (
                    <InternEvaluationList dark={dark} user={user}/>
                )}
            </div>
        </div>
    );
}

export default Evaluations;