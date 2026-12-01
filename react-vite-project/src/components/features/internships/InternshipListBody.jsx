import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";

/**
 * Loading / error / empty / "no match" states of an internship list; renders `children`
 * (the cards) once there is something to show.
 *
 *   items         null while loading (or never loaded), then the full list
 *   failed        the last load failed
 *   visibleCount  how many items survive the filters
 *   keys          {loading, loadError, empty, retry?} translation keys of the page
 *   onRetry       used by the retry button, shown only when keys.retry exists
 */
function InternshipListBody({s, dark, items, failed, visibleCount, keys, onRetry, children}) {
    const {t} = useTranslation();

    if (items === null) {
        if (!failed) return <p className={s.loadingText} aria-busy="true">{t(keys.loading)}</p>;
        return (
            <div className={s.errorText} role="alert">
                <p>{t(keys.loadError)}</p>
                {keys.retry && (
                    <Button tone="neutral" dark={dark} onClick={() => void onRetry()} className="mt-3">
                        {t(keys.retry)}
                    </Button>
                )}
            </div>
        );
    }
    if (items.length === 0) return <p className={s.emptyText}>{t(keys.empty)}</p>;
    if (visibleCount === 0) return <p className={s.emptyText}>{t("internshipFilters.noMatch")}</p>;

    return children;
}

export default InternshipListBody;