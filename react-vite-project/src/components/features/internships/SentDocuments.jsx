/**
 * SentDocuments.jsx — The documents a student sent with an application (CV, cover letter,
 * transcript), each one previewable inline (all at the same time if wanted).
 * Always visible once the student has applied. The preview button is RED while its preview is open.
 *
 * Props
 *   application  {cv, coverLetter, academicTranscript}  each {id, fileName?}
 *   dark         boolean
 */

import {useTranslation} from "react-i18next";
import Button from "../../../styles/ui/Button.jsx";
import Icon from "../../../styles/ui/Icon.jsx";
import PdfPreview from "../../shared/documents/PdfPreview.jsx";
import {getDocumentFile} from "../../shared/core/api/Api.jsx";
import {blobUrlFromFile} from "../../../utils/documents/Documents.js";
import {DOC_TYPES} from "../../../utils/documents/DocumentTypes.js";
import {useToggleSet} from "../../../utils/hooks/useToggleSet.js";
import {getMutedText} from "../../../styles/theme/AppStyles.jsx";

// One stable function per type, so an open preview is never reloaded by a re-render

const urlGetters = {};
const getUrlFor = (type) =>
    (urlGetters[type] ??= async (id) => blobUrlFromFile(await getDocumentFile(type, id)));

function SentDocuments({application, dark}) {
    const {t} = useTranslation();
    const previews = useToggleSet();

    const docs = [
        {type: "CV", doc: application?.cv},
        {type: "COVER_LETTER", doc: application?.coverLetter},
        {type: "TRANSCRIPT", doc: application?.academicTranscript},
    ].filter(({doc}) => doc?.id != null);

    if (docs.length === 0) return null;

    const muted = getMutedText(dark);

    return (
        <section className="flex w-full flex-col gap-3 text-left">
            <ul className="flex flex-col gap-3">
                {docs.map(({type, doc}) => {
                    const key = `${type}-${doc.id}`;
                    const isOpen = previews.has(key);
                    const label = t(`portfolio.actions.preview.${type}`);
                    return (
                        <li key={key} className="flex flex-col gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <Icon name="picture_as_pdf" size={20}/>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold">{t(DOC_TYPES[type].labelKey)}</p>
                                    {doc.fileName && (
                                        <p className={`truncate text-xs ${muted}`} title={doc.fileName}>
                                            {doc.fileName}
                                        </p>
                                    )}
                                </div>
                                <Button tone={isOpen ? "danger" : "accent"} lockTone dark={dark}
                                        icon={isOpen ? "visibility_off" : "visibility"}
                                        aria-expanded={isOpen}
                                        aria-label={doc.fileName ? `${label} : ${doc.fileName}` : label}
                                        onClick={() => previews.toggle(key)}>
                                    {isOpen ? t("cvPreview.closeBtn") : label}
                                </Button>
                            </div>
                            {isOpen && <PdfPreview doc={doc} dark={dark} getUrl={getUrlFor(type)}/>}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export default SentDocuments;