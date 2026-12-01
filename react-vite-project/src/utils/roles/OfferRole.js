import {acceptOffer, denyOffer, getStudentOffers} from "../../components/shared/core/api/Api.jsx";

export const OFFER_ROLES = {
    STUDENT: {
        fetchList: getStudentOffers,
        accept: acceptOffer,
        deny: denyOffer,
    },
};

export const getOfferRole = () => OFFER_ROLES.STUDENT;
