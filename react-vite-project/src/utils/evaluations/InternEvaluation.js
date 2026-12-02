export const INTERN_EVALUATION_RATINGS = [
    "TOTALLY_AGREE",
    "SOMEWHAT_AGREE",
    "SOMEWHAT_DISAGREE",
    "TOTALLY_DISAGREE",
    "CANNOT_SAY",
];

export const INTERN_EVALUATION_SECTIONS = [
    {
        id: "PRODUCTIVITY",
        criteria: [
            "PLAN_AND_ORGANIZE_WORK",
            "UNDERSTAND_INSTRUCTIONS_QUICKLY",
            "KEEP_STEADY_PACE",
            "SET_PRIORITIES",
            "MEET_DEADLINES",
        ],
    },
    {
        id: "WORK_QUALITY",
        criteria: [
            "FULFILL_MANDATES",
            "PAY_ATTENTION_TO_DETAILS",
            "CHECK_OWN_WORK",
            "SEEK_IMPROVEMENT",
            "ANALYZE_PROBLEMS",
        ],
    },
    {
        id: "INTERPERSONAL_RELATIONS",
        criteria: [
            "MAKE_CONTACTS_EASILY",
            "CONTRIBUTE_TO_TEAMWORK",
            "ADAPT_TO_COMPANY_CULTURE",
            "ACCEPT_CONSTRUCTIVE_CRITICISM",
            "BE_RESPECTFUL",
            "LISTEN_ACTIVELY",
        ],
    },
    {
        id: "PERSONAL_SKILLS",
        criteria: [
            "SHOW_INTEREST_AND_MOTIVATION",
            "EXPRESS_IDEAS_CLEARLY",
            "SHOW_INITIATIVE",
            "WORK_SAFELY",
            "SHOW_RESPONSIBILITY",
            "BE_PUNCTUAL_AND_ASSIDUOUS",
        ],
    },
];

export const INTERN_EVALUATION_CRITERIA = INTERN_EVALUATION_SECTIONS.flatMap(
    (section) => section.criteria.map((key) => ({key, sectionId: section.id}))
);

export const OVERALL_APPRECIATION_OPTIONS = [
    "FAR_EXCEEDS_EXPECTATIONS",
    "EXCEEDS_EXPECTATIONS",
    "FULLY_MEETS_EXPECTATIONS",
    "PARTIALLY_MEETS_EXPECTATIONS",
    "DOES_NOT_MEET_EXPECTATIONS",
];

export const NEXT_INTERNSHIP_INTEREST_OPTIONS = ["YES", "NO", "MAYBE"];

export function createInitialInternEvaluation(raw = {}) {
    const source = raw && typeof raw === "object" ? raw : {};
    const rawRatings = source.ratings && typeof source.ratings === "object" ? source.ratings : {};
    const rawSectionComments =
        source.sectionComments && typeof source.sectionComments === "object"
            ? source.sectionComments
            : {};

    const ratings = {};
    for (const {key} of INTERN_EVALUATION_CRITERIA) {
        ratings[key] = rawRatings[key] ?? null;
    }

    const sectionComments = {};
    for (const section of INTERN_EVALUATION_SECTIONS) {
        sectionComments[section.id] = rawSectionComments[section.id] ?? "";
    }

    const hours =
        source.supervisionHoursPerWeek === null || source.supervisionHoursPerWeek === undefined
            ? ""
            : String(source.supervisionHoursPerWeek);

    return {
        ratings,
        sectionComments,
        overallAppreciation: source.overallAppreciation ?? null,
        appreciationDetails: source.appreciationDetails ?? "",
        discussedWithIntern:
            typeof source.discussedWithIntern === "boolean" ? source.discussedWithIntern : null,
        supervisionHoursPerWeek: hours,
        nextInternshipInterest: source.nextInternshipInterest ?? null,
        technicalTrainingComments: source.technicalTrainingComments ?? "",
        supervisorJobTitle: source.supervisorJobTitle ?? "",
    };
}

function parseSupervisionHours(value) {
    if (value === null || value === undefined) return null;
    const normalized = String(value).replace(",", ".").trim();
    if (normalized === "") return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
}

export function buildInternEvaluationPayload(formData) {
    const ratings = {};
    for (const {key} of INTERN_EVALUATION_CRITERIA) {
        const val = formData.ratings?.[key];
        if (val) {
            ratings[key] = val;
        }
    }

    const sectionComments = {};
    for (const section of INTERN_EVALUATION_SECTIONS) {
        const comment = formData.sectionComments?.[section.id];
        if (typeof comment === "string" && comment.trim().length > 0) {
            sectionComments[section.id] = comment.trim();
        }
    }

    const appreciationDetails = formData.appreciationDetails?.trim() || null;
    const technicalTrainingComments = formData.technicalTrainingComments?.trim() || null;
    const supervisorJobTitle = formData.supervisorJobTitle?.trim() || null;

    return {
        ratings,
        sectionComments,
        overallAppreciation: formData.overallAppreciation || null,
        appreciationDetails,
        discussedWithIntern:
            typeof formData.discussedWithIntern === "boolean" ? formData.discussedWithIntern : null,
        supervisionHoursPerWeek: parseSupervisionHours(formData.supervisionHoursPerWeek),
        nextInternshipInterest: formData.nextInternshipInterest || null,
        technicalTrainingComments,
        supervisorJobTitle,
    };
}

// Fields the employer must fill before the evaluation counts as complete.
// Section comments are the only optional ones. Keep this in sync with the backend rule behind `complete`.
export function getMissingInternEvaluationFields(form) {
    const data = createInitialInternEvaluation(form);
    const missing = [];

    for (const {key} of INTERN_EVALUATION_CRITERIA) {
        if (!data.ratings[key]) missing.push(`ratings.${key}`);
    }
    if (!data.overallAppreciation) missing.push("overallAppreciation");
    if (!data.appreciationDetails.trim()) missing.push("appreciationDetails");
    if (data.discussedWithIntern === null) missing.push("discussedWithIntern");
    if (data.supervisionHoursPerWeek.trim() === "") missing.push("supervisionHoursPerWeek");
    if (!data.nextInternshipInterest) missing.push("nextInternshipInterest");
    if (!data.technicalTrainingComments.trim()) missing.push("technicalTrainingComments");
    if (!data.supervisorJobTitle.trim()) missing.push("supervisorJobTitle");

    return missing;
}