import {useOutletContext} from "react-router-dom";
import InternEvaluationList from "../../features/evaluations/InternEvaluationList.jsx";

function InternEvaluations() {
    const {dark, user} = useOutletContext();
    return <InternEvaluationList dark={dark} user={user}/>;
}

export default InternEvaluations;