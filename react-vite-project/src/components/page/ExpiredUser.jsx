import {Link, Navigate, useOutletContext} from "react-router-dom";
import {useTranslation} from "react-i18next";
import Icon from "../../styles/ui/Icon.jsx";
import {ACCOUNT_STATUS} from "../../utils/status/AccountStatus.js";
import {PATHS} from "../../routes/AppRoutes.jsx";
import {getNavbarClasses} from "../../styles/theme/AppStyles.jsx";

function ExpiredUser({user}) {
    const {t} = useTranslation();

    const {dark, accountStatus} = useOutletContext();
    const theme = getNavbarClasses(dark);

    if (!localStorage.getItem("token")) return <Navigate to={PATHS.LOGIN} replace/>;
    if (accountStatus === null) return <div aria-busy="true"/>;
    if (accountStatus === ACCOUNT_STATUS.APPROVED) return <Navigate to={PATHS.HOME} replace/>;

    const isPending = accountStatus === ACCOUNT_STATUS.PENDING;

    const userRole = (user?.role ?? "").toString().replace(/^ROLE_/, "").toLowerCase();
    const isTeacher = userRole === "teacher";


    const roleLabel = userRole
        ? t(`navbar.${userRole}`, {defaultValue: userRole.charAt(0).toUpperCase() + userRole.slice(1)})
        : t("expiredUser.unknownRole");

    const title = isPending
        ? t("expiredUser.pendingTitle", {role: roleLabel})
        : t("expiredUser.rejectedTitle");

    let description;
    if (isPending) {
        description = t(isTeacher ? "expiredUser.pendingTeacher" : "expiredUser.pendingStudent");
    } else {
        description = t(isTeacher ? "expiredUser.rejectedTeacher" : "expiredUser.rejectedStudent");
    }

    return (
        <div className="flex-1 flex items-center justify-center p-4">
            <div
                className={`max-w-md w-full border ${dark ? "bg-slate-900/60 border-slate-800" : "bg-indigo-500 border-indigo-400"} rounded-2xl p-8 text-center shadow-xl backdrop-blur-sm`}>


                <div className="inline-flex items-center justify-center mb-6">
                    <div className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full border transition-colors ${
                        isPending
                            ? 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                            : dark
                                ? 'bg-red-500/15 border-red-400/40 text-red-200'
                                : 'bg-red-100 border-red-200 text-red-800'
                    }`}>
                        <span className="relative flex items-center justify-center">
                            <Icon name={isPending ? "alarm" : "error"} size={20}/>
                        </span>
                        <span className="text-sm font-semibold tracking-wide">
                            {isPending ? t("expiredUser.pendingBadge") : t("expiredUser.rejectedBadge")}
                        </span>
                    </div>
                </div>


                <h1 className="text-2xl font-bold text-slate-100 mb-2">{title}</h1>


                <p className={`${dark ? "text-slate-400" : "text-slate-100"} text-sm mb-8 leading-relaxed`}>
                    {description}
                </p>


                <div className="flex justify-center">
                    <Link to={PATHS.LOGOUT}
                          className={`${theme.toggleBase} ${theme.toggleBtn} gap-2 text-base px-5 py-2.5 ${dark ? "text-red-400!" : "border border-red-200! bg-red-50! hover:bg-red-100! text-red-700!"}`}
                          aria-label={t("navbar.disconnect")}
                          title={t("navbar.disconnect")}>
                        <Icon name="logout" size={18}/>
                        <span>{t("navbar.disconnect")}</span>
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default ExpiredUser;
