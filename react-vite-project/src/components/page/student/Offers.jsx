import {useOutletContext} from "react-router-dom";
import OfferList from "../../features/offers/OfferList.jsx";

function Offers() {
    const {dark} = useOutletContext();
    return <OfferList dark={dark}/>;
}

export default Offers;
