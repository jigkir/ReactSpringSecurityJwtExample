import {useEffect, useState} from "react";
import {Navigate, useNavigate, useOutletContext} from "react-router-dom";
import {getAuthClasses} from "../../../styles/theme/AppStyles.jsx";
import Button from "../../../styles/ui/Button.jsx";
import {RoleField, translateWarning} from "../../../utils/forms/CommonFields.jsx";
import {getRoles} from "../../shared/core/api/Api.jsx";
import Student from "./signup/Student.jsx";
import Employer from "./signup/Employer.jsx";
import Teacher from "./signup/Teacher.jsx";
import {useTranslation} from "react-i18next";
import {PATHS} from "../../../routes/AppRoutes.jsx";

// Roles that are allowed to self-register — MANAGER are login-only
const SIGNUP_ROLES = ['student', 'employer', 'teacher'];

// UPDATE THIS MAP when you add a new signup form component:
// key must match the lowercase role value returned by the backend
const ROLE_COMPONENTS = (classes) => ({
    student: <Student {...classes} />,
    employer: <Employer {...classes} />,
    teacher: <Teacher {...classes} />,
});

const Signup = () => {
    const navigate = useNavigate();
    const {dark, user} = useOutletContext();

    const [role, setRole] = useState('');
    const [roles, setRoles] = useState([]);
    const [rolesLoading, setRolesLoading] = useState(true);
    const [rolesFetchError, setRolesFetchError] = useState('');

    const classes = getAuthClasses(dark);
    const {fieldClass, labelClass, cardClass, pageClass, titleClass, subtextClass} = classes;

    const {t} = useTranslation();

    useEffect(() => {
        getRoles()
            .then((list) => {
                const mapped = list
                    .map((r) => r.toLowerCase())
                    .filter((r) => SIGNUP_ROLES.includes(r));
                setRoles(mapped);
                if (mapped.length > 0) setRole(mapped[0]);
            })
            .catch(() => setRolesFetchError({key: "signup.couldNotLoadRoles"}))
            .finally(() => setRolesLoading(false));
    }, []);

    if (user?.isLoggedIn) return <Navigate to={PATHS.HOME} replace/>;

    const roleComponents = ROLE_COMPONENTS(classes);

    return (
        <div className={pageClass}>
            <div className={cardClass}>
                <h1 className={titleClass}>{t("signup.signupInfo")}</h1>

                <div className="mb-4">
                    <RoleField
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        options={roles}
                        loading={rolesLoading}
                        fetchError={translateWarning(t, rolesFetchError)}
                        labelClass={labelClass}
                        errorClass={classes.errorClass}
                        fieldClass={fieldClass}
                        label={t("commonFields.role")}
                    />
                </div>

                {role && (roleComponents[role] ?? (
                    <p className={classes.errorClass}>
                        {t("signup.noSignup")}
                    </p>
                ))}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                    <p className={`${subtextClass} mt-0!`}>{t("signup.alreadyHaveAnAccount")}</p>
                    <Button type="button" tone="primary" lockTone dark={dark} size="sm" icon="login"
                            onClick={() => navigate(PATHS.LOGIN)}>
                        {t("signup.signupFormConfirm")}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default Signup;