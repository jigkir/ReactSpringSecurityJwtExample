import {useOutletContext} from "react-router-dom";
import StudentStatusesList from "../../features/student-statuses/StudentStatuses.jsx";

function StudentStatuses() {
    const {dark} = useOutletContext();
    return <StudentStatusesList dark={dark}/>;
}

export default StudentStatuses;
