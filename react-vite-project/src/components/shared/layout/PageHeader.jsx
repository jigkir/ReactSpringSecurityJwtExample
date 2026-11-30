import {getPostInternshipClasses} from "../../../styles/theme/AppStyles.jsx";

/**
 * Title block shared by the list pages. `children` is an optional action on the right
 * (e.g. the "Post an offer" button).
 */
function PageHeader({dark, title, subtitle, children}) {
    const s = getPostInternshipClasses(dark);

    return (
        <div className={s.headerSection}>
            <div>
                <h1 className={s.title}>{title}</h1>
                {subtitle && <p className={s.subtitle}>{subtitle}</p>}
            </div>
            {children}
        </div>
    );
}

export default PageHeader;