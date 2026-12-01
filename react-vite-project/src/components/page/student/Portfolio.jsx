import {useOutletContext} from "react-router-dom";
import PortfolioPanel from "../../features/portfolio/Portfolio.jsx";

function Portfolio() {
    const {dark} = useOutletContext();
    return <PortfolioPanel dark={dark}/>;
}

export default Portfolio;
