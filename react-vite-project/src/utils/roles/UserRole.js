import {getUsers, reactivateUser, denyUser} from "../../components/shared/core/api/Api.jsx";

export const USER_ROLES = {
    MANAGER: {
        fetchList: getUsers,
        reactivate: reactivateUser,
        deny: denyUser,
    },
};

export const getUserRole = () => USER_ROLES.MANAGER;
