import {useTranslation} from "react-i18next";

const toLocalDate = (isoDate) => new Date(`${isoDate}T00:00`);

export function useInternshipPeriod({internshipStartDate, internshipEndDate}) {
    const {t, i18n} = useTranslation();
    const locale = i18n.resolvedLanguage?.startsWith("fr") ? "fr-CA" : "en-CA";
    const formatDate = (isoDate) => new Intl.DateTimeFormat(locale, {dateStyle: "long"}).format(toLocalDate(isoDate));

    const period = internshipStartDate && internshipEndDate
        ? t("evaluationCard.periodValue", {start: formatDate(internshipStartDate), end: formatDate(internshipEndDate)})
        : t("evaluationCard.pendingPeriod");
    return t("evaluationCard.periodLabel", {period});
}