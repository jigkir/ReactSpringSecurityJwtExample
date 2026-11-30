import {useOutletContext} from "react-router-dom";
import TrackingList from "../../features/tracking/TrackingList.jsx";

function Tracking() {
    const {dark} = useOutletContext();
    return <TrackingList dark={dark}/>;
}

export default Tracking;
