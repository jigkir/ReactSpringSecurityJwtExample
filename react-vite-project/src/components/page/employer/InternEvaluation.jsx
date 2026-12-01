import {useOutletContext} from "react-router-dom";
import InternEvaluationList from "../../features/evaluations/InternEvaluationList.jsx";

function Internevaluations() {
    const {dark, user} = useOutletContext();
    return <InternEvaluationList dark={dark} user={user}/>;
}

export default Internevaluations;
