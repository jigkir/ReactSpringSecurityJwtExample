// region Shared tokens
const FOCUS_RING = "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent";
const FOCUS_RING_OFFSET = "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2";
const TRANSITION = "transition-colors duration-200";
const TRANSITION_150 = "transition-colors duration-150";
const ROUNDED = "rounded-lg";
const BORDER = "border";
const BRAND_BTN = "bg-indigo-600 hover:bg-indigo-700 text-white";
// endregion

// region Status border (internships and CVs): rejected = red, pending = yellow, approved = green
export function getStatusBorder(status, dark = false) {
    if (status === "APPROVED") return dark ? "border-green-400" : "border-green-500";
    if (status === "REJECTED") return dark ? "border-red-400" : "border-red-500";
    if (status === "PENDING") return dark ? "border-yellow-400" : "border-yellow-500";
    return null;
}

// endregion

// region Brand surface (hero + footer)
export function getBrandSurface(dark) {
    return dark ? "bg-blue-950" : "bg-violet-200";
}

export function getBrandFill(dark) {
    return dark ? "fill-blue-950" : "fill-violet-200";
}

// endregion

// region Reveal on scroll: a transition from a hidden state to the shown state
export const REVEAL_FROM = {
    UP: "up",
    LEFT: "left",
    RIGHT: "right",
    POP: "pop",
};

const REVEAL_TRANSITION = "transition duration-1000 ease-out motion-reduce:transition-none";

const REVEAL_HIDDEN = {
    [REVEAL_FROM.UP]: "opacity-0 translate-y-8 motion-reduce:opacity-100 motion-reduce:translate-y-0",
    [REVEAL_FROM.LEFT]: "opacity-0 -translate-x-24 motion-reduce:opacity-100 motion-reduce:translate-x-0",
    [REVEAL_FROM.RIGHT]: "opacity-0 translate-x-24 motion-reduce:opacity-100 motion-reduce:translate-x-0",
    [REVEAL_FROM.POP]: "opacity-0 scale-0 motion-reduce:opacity-100 motion-reduce:scale-100",
};

const REVEAL_SHOWN = {
    [REVEAL_FROM.UP]: "opacity-100 translate-y-0",
    [REVEAL_FROM.LEFT]: "opacity-100 translate-x-0",
    [REVEAL_FROM.RIGHT]: "opacity-100 translate-x-0",
    [REVEAL_FROM.POP]: "opacity-100 scale-100",
};

export function getRevealClasses(from, revealed) {
    return `${REVEAL_TRANSITION} ${revealed ? REVEAL_SHOWN[from] : REVEAL_HIDDEN[from]}`;
}

// endregion

// region Shared link buttons
const LINK_BTN_BASE = `inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold transition duration-200 active:scale-95 motion-reduce:active:scale-100 shadow-md hover:shadow-lg ${FOCUS_RING_OFFSET}`;

export const PRIMARY_LINK_BTN = `${LINK_BTN_BASE} ${BRAND_BTN}`;

export function getSecondaryLinkBtn(dark) {
    return `${LINK_BTN_BASE} ${dark ? "border-2 border-slate-500 text-slate-200 hover:bg-slate-700" : "bg-white text-indigo-700 hover:bg-indigo-50"}`;
}

// endregion

// region Auth / shared form classes
const field = {
    dark: "bg-slate-700 border-slate-600 text-white",
    light: "bg-white border-gray-300 text-gray-900",
};
const eye = {
    dark: "border-slate-600 text-slate-300 hover:bg-slate-600",
    light: "border-gray-300 text-gray-500 hover:bg-gray-50",
};
const serverError = {
    dark: "bg-red-900/30 border-red-700 text-red-300",
    light: "bg-red-50 border-red-300 text-red-700",
};
const card = {
    dark: "bg-slate-800 border-slate-700",
    light: "bg-white border-gray-200",
};

export function getAuthClasses(dark) {
    return {
        fieldClass: [
            "w-full px-3 py-2",
            BORDER, ROUNDED, FOCUS_RING, TRANSITION,
            dark ? field.dark : field.light,
        ].join(" "),

        labelClass: [
            "block text-sm font-medium mb-1",
            getSecondaryMutedText(dark),
        ].join(" "),

        errorClass: [
            "mt-1 text-xs",
            dark ? "text-red-400" : "text-red-600",
        ].join(" "),

        eyeClass: [
            "shrink-0 p-2",
            BORDER, ROUNDED, TRANSITION,
            "focus:outline-none focus:ring-2 focus:ring-indigo-500",
            dark ? eye.dark : eye.light,
        ].join(" "),

        serverErrorClass: [
            "px-4 py-3 text-sm",
            BORDER, ROUNDED,
            dark ? serverError.dark : serverError.light,
        ].join(" "),

        passwordHintClass: [
            "mt-1 text-xs",
            getMutedText(dark)
        ].join(" "),

        submitClass: [
            "w-full mt-2",
            BRAND_BTN,
            "font-semibold py-2.5",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            ROUNDED,
            "transition duration-200 shadow-md not-disabled:hover:shadow-lg not-disabled:active:scale-95 motion-reduce:not-disabled:active:scale-100",
            FOCUS_RING_OFFSET,
        ].join(" "),

        cardClass: [
            "w-full max-w-md p-5 sm:p-8 rounded-2xl shadow-lg",
            BORDER,
            dark ? card.dark : card.light,
        ].join(" "),

        pageClass: "flex-1 flex items-center justify-center p-4 w-full min-w-0 max-w-full",
        titleClass: [
            "text-2xl font-bold text-center mb-6",
            dark ? "text-white" : "text-gray-800",
        ].join(" "),

        subtextClass: [
            "mt-4 text-center text-lg",
            dark ? "text-slate-400" : "text-gray-600",
        ].join(" "),
    };
}

// region Profile (banner, information card and the two credential forms)
export function getProfileClasses(dark) {
    const auth = getAuthClasses(dark);
    const muted = getMutedText(dark);
    const secondary = getSecondaryMutedText(dark);
    const heading = dark ? "text-white" : "text-gray-800";
    const accent = dark ? "text-indigo-300" : "text-indigo-600";

    return {
        ...auth,
        pageClass: `flex-1 px-4 py-6 md:px-10 md:py-10 ${dark ? "text-white" : "text-gray-900"}`,
        container: "mx-auto flex w-full max-w-5xl flex-col gap-6",

        // Banner: initials, name, email and role
        banner: `flex items-center gap-4 sm:gap-6 rounded-2xl px-6 py-6 md:px-8 ${getBrandSurface(dark)}`,
        avatar: "flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-2xl font-bold text-white shadow-md",
        overline: `text-xs font-semibold uppercase tracking-wide ${secondary}`,
        name: "text-2xl font-bold md:text-3xl wrap-break-word",
        email: `wrap-break-word ${secondary}`,
        roleChip: `mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
            dark ? "bg-white/10 text-slate-100" : "bg-white/70 text-indigo-700"}`,

        // Full-width cards with a left-aligned title, instead of the centered sign-in card
        cardClass: `${auth.cardClass} max-w-none!`,
        titleClass: `flex items-center gap-2 mb-5 text-lg font-semibold ${heading}`,
        titleIcon: accent,

        // Information card: one tile per field
        infoGrid: "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
        infoItem: `min-w-0 rounded-xl px-4 py-3 ${dark ? "bg-slate-700/50" : "bg-gray-50"}`,
        infoLabel: `flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide ${muted}`,
        infoValue: "mt-1 font-semibold wrap-break-word",

        // Security section: title, log-in-again notice, then the two forms
        sectionTitle: `flex items-center gap-2 text-xl font-bold ${heading}`,
        sectionHint: `mt-1 text-sm ${muted}`,
        forms: "grid grid-cols-1 items-stretch gap-6 md:grid-cols-2",
    };
}

// endregion

// endregion

// region Navbar
export function getNavbarClasses(dark) {
    return {
        header: dark
            ? "bg-slate-800/95 backdrop-blur border-b border-slate-700 shadow-md shadow-black/20"
            : "bg-indigo-600 border-b border-indigo-700 shadow-md",
        brand: dark
            ? "text-white"
            : "text-white",
        linkActive: dark ? "bg-slate-700 text-white" : "bg-white/15 text-white",
        linkIdle: dark
            ? "text-slate-300 hover:text-white hover:bg-slate-700/60"
            : "text-indigo-100 hover:text-white hover:bg-white/10",
        authBtn: dark
            ? "bg-indigo-500 hover:bg-indigo-400 text-white"
            : "bg-white text-indigo-700 hover:bg-indigo-50",
        greeting: dark ? "text-slate-400" : "text-indigo-100",
        greetingName: dark ? "text-white" : "text-white",
        badge: dark
            ? "bg-slate-700 text-slate-200 ring-1 ring-slate-600"
            : "bg-white/15 text-white ring-1 ring-white/25",
        toggleBtn: dark
            ? "bg-slate-700 hover:bg-slate-600 text-amber-300"
            : "bg-white/15 hover:bg-white/25 text-white",
        signupBtn: dark
            ? "bg-transparent border border-indigo-400 text-indigo-300 hover:bg-indigo-500/20"
            : "bg-transparent border border-white text-white hover:bg-white/15",
        linkBase: `whitespace-nowrap text-sm font-medium px-3 py-1.5 rounded-full transition duration-200 active:scale-95 motion-reduce:active:scale-100 ${FOCUS_RING_OFFSET}`,
        toggleBase: [
            "flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-full whitespace-nowrap",
            "transition duration-200 active:scale-95 motion-reduce:active:scale-100 shadow-md hover:shadow-lg", FOCUS_RING_OFFSET,
        ].join(" "),
    };
}

// endregion

// region Notifications
export function getNotificationMenuClasses(dark) {
    const muted = getMutedText(dark);
    return {
        panel: `fixed left-4 right-4 top-14 md:absolute md:left-0 md:right-auto md:top-auto md:w-71 mt-2 z-50 rounded-xl border shadow-lg overflow-hidden ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`,
        link: `min-w-0 flex-1 wrap-break-word`,
        list: `divide-y ${dark ? "divide-slate-700" : "divide-gray-100"}`,
        item: `flex items-center gap-3 px-4 py-3 text-sm ${TRANSITION_150} ${dark ? "text-slate-200 hover:bg-slate-700/60" : "text-gray-700 hover:bg-gray-50"}`,
        empty: `px-4 py-6 text-center text-sm ${muted}`,
        redDot: `absolute -top-2 -right-2 h-4 w-4 rounded-full bg-red-500 text-xs text-white`,
        error: `px-4 py-3 text-sm ${dark ? "bg-red-900/30 text-red-300" : "bg-red-50 text-red-600"}`,
    };
}

// endregion

// region Home (welcome banner and page cards)
const HOME_FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

export function getHomeClasses(dark) {
    return {
        page: `flex-1 px-4 py-6 md:px-10 md:py-10 ${dark ? "text-white" : "text-gray-900"}`,
        container: "mx-auto flex w-full max-w-7xl flex-col gap-6",

        // Welcome banner
        banner: `flex items-center gap-5 rounded-2xl px-6 py-6 md:px-8 md:py-8 ${getBrandSurface(dark)}`,
        bannerIcon: `hidden h-14 w-14 shrink-0 items-center justify-center rounded-full sm:flex ${
            dark ? "bg-white/10 text-amber-300" : "bg-white/70 text-amber-500"}`,
        heading: "text-2xl font-bold md:text-3xl",
        subtitle: `mt-1 text-sm md:text-base ${getSecondaryMutedText(dark)}`,

        // Page cards, full width
        cards: "grid grid-cols-1 content-start gap-6 sm:grid-cols-2 xl:grid-cols-3",
        cardsLoading: "invisible",
        empty: `py-8 text-center ${getMutedText(dark)}`,
    };
}

// endregion

// region HomeSection (page card: total and one tinted row per status)
// Soft tinted row and solid count chip of each status color
const HOME_STATUS_TONES = {
    RED: {
        light: {row: "bg-red-50 text-red-800 hover:bg-red-100", chip: "bg-red-500 text-white"},
        dark: {row: "bg-red-500/10 text-red-200 hover:bg-red-500/20", chip: "bg-red-500 text-white"},
    },
    YELLOW: {
        light: {row: "bg-amber-50 text-amber-900 hover:bg-amber-100", chip: "bg-amber-400 text-amber-950"},
        dark: {row: "bg-amber-500/10 text-amber-100 hover:bg-amber-500/20", chip: "bg-amber-400 text-amber-950"},
    },
    GREEN: {
        light: {row: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100", chip: "bg-emerald-500 text-white"},
        dark: {row: "bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20", chip: "bg-emerald-500 text-white"},
    },
};

// A status with no item stays neutral
const HOME_EMPTY_STATUS_TONE = {
    light: {row: "bg-gray-50 text-gray-400", chip: "bg-gray-200 text-gray-500"},
    dark: {row: "bg-slate-700/30 text-slate-500", chip: "bg-slate-700 text-slate-400"},
};

export function getHomeSectionClasses(dark) {
    const theme = dark ? "dark" : "light";
    const tone = (color, empty) => (empty ? HOME_EMPTY_STATUS_TONE : HOME_STATUS_TONES[color])[theme];
    const divider = getDivider(dark, "-t");

    return {
        card: `flex min-w-0 flex-col rounded-2xl border shadow-sm transition-shadow hover:shadow-md ${
            dark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`,
        spotlightCard: `relative flex min-w-0 flex-col rounded-2xl border-2 border-spotlight shadow-md animate-spotlight motion-reduce:animate-none ${
            dark ? "bg-slate-800" : "bg-white"}`,
        spotlightTag: "absolute -top-3 left-5 inline-flex items-center gap-2 rounded-full bg-spotlight px-3 py-1 text-xs font-bold uppercase tracking-wide text-spotlight-text shadow",
        spotlightDot: "relative flex h-2 w-2 rounded-full bg-spotlight-text",
        spotlightPing: "absolute inline-flex h-full w-full rounded-full bg-spotlight-text opacity-60 animate-ping motion-reduce:animate-none",
        header: "flex items-start gap-3 p-5 pb-4",
        icon: `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            dark ? "bg-indigo-500/20 text-indigo-300" : "bg-indigo-100 text-indigo-700"}`,
        title: "min-w-0 flex-1 self-center text-base font-semibold leading-snug wrap-break-word",
        total: "text-3xl font-bold leading-none tabular-nums",

        statuses: `flex flex-col gap-2 px-4 py-4 ${divider}`,
        status: (color, empty) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${HOME_FOCUS} ${
            tone(color, empty).row}`,
        statusLabel: "min-w-0 flex-1 wrap-break-word",
        statusCount: (color, empty) => `flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-2 text-sm font-bold tabular-nums ${
            tone(color, empty).chip}`,
        footer: `mt-auto px-4 py-3 ${divider}`,
        seeAll: "w-full",
    };
}

// endregion

// region Footer
export function getFooterClasses(dark) {
    return {
        footer: `mt-auto w-full py-3 text-center ${getBrandSurface(dark)}`,
        copyright: `text-sm font-bold ${dark ? "text-slate-200" : "text-gray-700"}`,
    };
}

// endregion

// region About
export function getAboutClasses(dark) {
    return {
        page: `flex flex-1 justify-center px-4 py-16 md:py-24 ${dark ? "text-white" : "text-gray-900"}`,
        container: "w-full max-w-6xl flex flex-col",
        hero: "flex flex-col items-center gap-8 text-center",
        title: "text-5xl md:text-7xl font-bold tracking-tight",
        description: `max-w-3xl text-lg md:text-2xl font-semibold leading-relaxed ${dark ? "text-slate-300" : "text-gray-600"}`,
        descriptionReveal: "delay-200",
        question: "mt-20 md:mt-28 text-3xl md:text-5xl font-bold text-center",
        questionReveal: "delay-300",
        timeline: "relative mt-14 md:mt-20",
        line: `absolute inset-y-0 left-6 md:left-1/2 w-1 -translate-x-1/2 rounded-full ${dark ? "bg-indigo-500/50" : "bg-indigo-300"}`,
        list: "flex flex-col gap-14 md:gap-8",
        item: "relative pl-16 md:pl-0 md:grid md:grid-cols-2 md:gap-20",
        node: `absolute left-6 md:left-1/2 top-8 z-10 -translate-x-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg ring-8 ${dark ? "ring-[#111827]" : "ring-[#ebe9fb]"}`,
        left: "md:col-start-1",
        right: "md:col-start-2",
        card: `rounded-3xl p-8 md:p-10 text-center transition duration-300 hover:-translate-y-1 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${dark ? "border border-indigo-500/40 bg-indigo-500/10 shadow-md" : "bg-violet-300/60 shadow-[5px_10px_25px_rgba(167,139,255,0.6)]"}`,
        number: `block text-5xl md:text-6xl font-black ${dark ? "text-indigo-400/40" : "text-violet-400"}`,
        roleTitle: `mt-2 text-2xl md:text-3xl font-bold ${dark ? "text-indigo-200" : "text-indigo-950"}`,
        roleSummary: `mt-4 text-lg md:text-xl font-medium leading-relaxed ${getSecondaryMutedText(dark)}`,
        footer: "mt-20 md:mt-28 flex flex-col sm:flex-row items-center sm:justify-between gap-4 pt-4",
        version: `text-xs font-medium px-3 py-1 rounded-full ${dark ? "bg-slate-700 text-white" : "bg-gray-100 text-black"}`,
        backBtn: `${LINK_BTN_BASE} border-2 ${dark ? "bg-blue-900 border-blue-900 text-white hover:bg-blue-800" : "bg-indigo-900 border-indigo-900 text-white hover:bg-indigo-800"}`,
    };
}

// endregion

// region MainContainer
export function getMainContainerClasses(dark) {
    return {
        page: `flex flex-1 flex-col items-center text-center ${dark ? "text-white" : "text-gray-900"}`,
        hero: `w-full flex flex-col items-center gap-8 px-4 pt-20 pb-10 md:pt-28 ${getBrandSurface(dark)}`,
        title: "max-w-5xl text-5xl md:text-7xl font-bold tracking-tight",
        subtitle: `max-w-3xl text-lg md:text-2xl font-semibold leading-relaxed ${dark ? "text-slate-300" : "text-gray-600"}`,
        subtitleReveal: "delay-200",
        authActions: "delay-300 flex flex-wrap justify-center gap-4",
        wave: `block h-12 w-full md:h-20 ${getBrandFill(dark)}`,
        learnMore: "flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 md:py-24",
        question: `text-3xl md:text-5xl font-bold ${dark ? "text-slate-100" : "text-gray-800"}`,
        primaryBtn: PRIMARY_LINK_BTN,
        secondaryBtn: getSecondaryLinkBtn(dark),
    };
}

// endregion

// region PostInternship
export function getPostInternshipClasses(dark) {
    const muted = getMutedText(dark);
    return {
        page: `p-4 md:p-10 flex flex-col flex-1 w-full min-w-0`,
        headerSection: `max-w-5xl w-full mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b pb-6 shrink-0 ${dark ? "border-slate-700" : "border-gray-400"}`,
        title: `text-3xl font-bold ${dark ? "text-white" : "text-gray-900"}`,
        subtitle: `mt-1 ${dark ? "text-slate-400" : "text-gray-600"}`,
        listSection: "max-w-5xl w-full mx-auto flex-1 flex flex-col",
        listHeading: `text-xl font-semibold mb-4 shrink-0 ${dark ? "text-white" : "text-gray-800"}`,
        scrollArea: "flex-1 space-y-4",
        emptyText: `text-center py-8 ${muted}`,
        errorText: `p-4 rounded-lg text-center ${dark ? "bg-red-900/20 text-red-400" : "bg-red-50 text-red-500"}`,
        infoBanner: `mb-4 p-4 rounded-lg border-l-4 flex items-center gap-3 font-semibold ${dark ? "bg-indigo-900/30 border-indigo-500 text-indigo-200" : "bg-indigo-200 border-indigo-700 text-indigo-900 shadow-sm"}`,
        loadingText: `text-center py-8 ${muted}`,
    };
}

// endregion

// region InternshipCard
export function getInternshipCardClasses(dark, status = null) {
    const cardBorder = getCardBorder(dark, status);

    return {
        card: `rounded-xl shadow-sm p-6 text-left space-y-3 overflow-hidden min-w-0 ${cardBorder} ${dark ? "bg-slate-800" : "bg-white"}`,
        topRow: "flex justify-between items-start gap-4 min-w-0",
        title: `text-xl font-bold wrap-break-word min-w-0 w-full ${dark ? "text-white" : "text-gray-900"}`,
        description: `text-base mt-1 wrap-break-word whitespace-normal min-w-0 ${dark ? "text-slate-400" : "text-gray-600"}`,
        skillsRow: `text-base ${getSecondaryMutedText(dark)}`,
        skillBadge: `px-2 py-0.5 rounded font-medium ${dark ? "bg-blue-900/40 text-blue-300" : "bg-blue-50 text-blue-700"}`,
        detailsRow: `flex flex-wrap gap-2 text-base pt-1 border-t ${dark ? "text-slate-400 border-slate-700" : "text-gray-500 border-gray-100"}`,
        detailBadge: `px-2.5 py-1 rounded flex items-center gap-1.5 ${dark ? "bg-slate-700 text-slate-300" : "bg-gray-100 text-gray-500"}`,
        deleteBtn: `p-1.5 rounded ml-auto transition-colors ${dark ? "text-slate-400 hover:bg-slate-700 hover:text-red-400" : "text-gray-600 hover:bg-gray-200 hover:text-red-600"}`,
        statusBadge: (status) => {
            const base = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-medium shrink-0";
            if (status === "PENDING") return dark
                ? `${base} bg-yellow-900/30 text-yellow-300 border border-yellow-700`
                : `${base} bg-yellow-50 text-yellow-700 border border-yellow-200`;
            if (status === "APPROVED") return dark
                ? `${base} bg-green-900/30 text-green-300 border border-green-700`
                : `${base} bg-green-50 text-green-700 border border-green-200`;
            return dark
                ? `${base} bg-red-900/30 text-red-300 border border-red-700`
                : `${base} bg-red-50 text-red-700 border border-red-200`;
        },
    };
}

// endregion

// region InternshipForm (inline, no modal, no inner scroll)
export function getInternshipFormClasses(dark) {
    const input = `w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${dark ? "bg-slate-700 border-slate-600 text-white placeholder-slate-400 [color-scheme:dark]" : "border-gray-300 text-gray-900"}`;

    return {
        wrapper: `max-w-5xl w-full mx-auto mb-6 rounded-xl border shadow-sm p-6 md:p-8 ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`,
        header: `pb-4 mb-6 ${getDivider(dark, "-b")}`,
        title: `text-2xl font-bold ${dark ? "text-white" : "text-gray-800"}`,
        errorBanner: `p-3 border rounded-lg flex items-center space-x-2 text-sm font-medium ${dark ? "bg-red-900/30 border-red-700 text-red-300" : "bg-red-50 border-red-200 text-red-600"}`,
        label: `block text-sm font-semibold mb-1 ${getSecondaryMutedText(dark)}`,
        input,
        hint: `text-xs mt-1 ${getMutedText(dark)}`,
        grid2: "grid grid-cols-1 md:grid-cols-2 gap-4",
        footer: `flex flex-col-reverse gap-3 pt-6  mt-6 sm:flex-row sm:items-center sm:justify-end ${getDivider(dark, "-t")}`,
        form: "space-y-4",
        fieldError: "mt-1 text-xs text-red-500",
        footerBtn: "w-full sm:w-auto",
        phoneCard: "flex flex-wrap items-center justify-between gap-3",
        phoneQuestion: `text-sm ${getSecondaryMutedText(dark)}`,
        phoneNumber: `whitespace-nowrap font-semibold ${dark ? "text-white" : "text-gray-900"}`,
        phoneChoices: "flex flex-wrap gap-2",
        phoneYesSelected: "ring-2 ring-green-400",
        phoneNoSelected: "ring-2 ring-red-400",
    };
}

const CHECK_MARK = "before:[clip-path:polygon(14%_44%,0_65%,50%_100%,100%_16%,80%_0%,43%_62%)]";

export function getChoiceClasses(dark) {
    const base = "grid h-4 w-4 shrink-0 cursor-pointer appearance-none place-content-center border-2 transition-colors "
        + "before:h-2 before:w-2 before:scale-0 before:content-[''] checked:border-indigo-500 checked:before:scale-100 disabled:cursor-default";
    const border = dark
        ? "border-slate-400 disabled:checked:border-slate-400"
        : "border-gray-400 disabled:border-gray-600 disabled:checked:border-gray-600";

    return {
        checkbox: `${base} ${border} mx-auto rounded ${CHECK_MARK} before:bg-white checked:bg-indigo-500 ${dark ? "disabled:checked:bg-slate-400 disabled:before:bg-slate-900" : "disabled:checked:bg-gray-600"}`,
        radio: `${base} ${border} rounded-full before:rounded-full before:bg-indigo-500 ${dark ? "disabled:before:bg-slate-400" : "disabled:before:bg-gray-600"}`,
    };
}

// endregion

// region Evaluation forms (workplace + intern): one readable text scale
export function getEvaluationFormClasses(dark) {
    const base = getInternshipFormClasses(dark);
    const secondary = getSecondaryMutedText(dark);
    return {
        ...base,
        sectionTitle: "text-lg font-bold",
        sectionHint: `mt-1 text-sm ${secondary}`,
        hint: `mt-1 text-sm ${secondary}`,
        label: `block text-base font-semibold mb-1 ${secondary}`,
        input: `${base.input} text-base`,
        // Time picker (De / à): light clock icon in dark mode
        timeInput: `rounded-lg border px-2 py-1.5 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 ${dark ? "bg-slate-700 border-slate-600 text-white [color-scheme:dark]" : "bg-white border-gray-300 text-gray-900"}`,
        ratingHeader: "px-1 py-3 text-center text-sm font-semibold leading-tight",
        criterion: "px-3 py-3 text-left align-middle text-base font-medium leading-snug",
        extraLabel: "text-sm font-medium",
        fieldError: "mt-1 block text-sm font-normal text-red-500",
        tableMinWidth: "sm:min-w-0 min-w-150",
    };
}

// endregion

// region Button
export const CV_BUTTON_BASE =
    "group inline-flex items-center justify-center gap-1.5 rounded-lg border text-center " +
    "transition duration-200 not-disabled:active:scale-95 motion-reduce:not-disabled:active:scale-100 " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 " +
    "disabled:opacity-40 disabled:cursor-not-allowed";

export const CV_BUTTON_LIFT = "shadow-md not-disabled:hover:shadow-lg";

export const CV_BUTTON_SIZES = {
    sm: "text-sm font-medium px-3 py-1.5",
    lg: "text-base font-medium px-5 py-2.5",
};

export const CV_BUTTON_TONES = {
    dark: {
        neutral: "border-slate-600 text-slate-200 hover:bg-slate-700",
        accent: "border-indigo-500/40 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20",
        danger: "border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20",
        success: "border-green-500/40 bg-green-500/10 text-green-300 hover:bg-green-500/20",
        warning: "border-orange-500/40 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20",
        notice: "border-yellow-300/40 bg-yellow-300/10 text-yellow-200 hover:bg-yellow-500/20",
        primary: `border-transparent ${BRAND_BTN}`,
        ghost: "border-transparent text-slate-300 hover:text-white hover:bg-slate-700",
    },
    light: {
        neutral: "border-gray-300 text-gray-700 hover:bg-gray-100",
        accent: "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100",
        danger: "border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
        success: "border-green-200 bg-green-50 text-green-700 hover:bg-green-100",
        warning: "border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100",
        notice: "border-yellow-300 bg-yellow-50 text-yellow-800 hover:bg-yellow-100",
        primary: `border-transparent ${BRAND_BTN}`,
        ghost: "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100",
    },
};
// endregion

// region CvDocuments
export function getCvDocumentsClasses(dark) {
    return {
        card: `w-full rounded-xl border shadow-sm ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`,
        header: `flex items-center justify-between gap-4 px-6 py-4 ${getDivider(dark, "-b")}`,
        title: `text-base font-semibold ${dark ? "text-white" : "text-gray-900"}`,
        list: `divide-y ${dark ? "divide-slate-700" : "divide-gray-200"}`,
        row: `flex flex-col gap-4 px-6 py-4 md:flex-row md:items-center transition-colors duration-150 ${dark ? "hover:bg-slate-700/40" : "hover:bg-gray-50"}`,
        name: `max-w-full truncate text-left text-sm font-semibold ${dark ? "text-white" : "text-gray-900"}`,
        meta: `mt-1 text-sm ${dark ? "text-slate-400" : "text-gray-600"}`,
        muted: `px-6 py-8 text-center text-sm ${getMutedText(dark)}`,
        skel: dark ? "bg-slate-700" : "bg-gray-200",
        rejectionBox: `mt-2 rounded-lg border-l-4 px-3 py-2 ${dark ? "border-red-500 bg-red-900/30" : "border-red-500 bg-red-50"}`,
        rejectionLabel: `text-xs font-bold uppercase tracking-wide ${dark ? "text-red-300" : "text-red-700"}`,
        rejectionText: `mt-0.5 text-sm font-semibold wrap-break-word ${dark ? "text-red-100" : "text-red-900"}`,

        error: `px-4 py-3 rounded-lg text-sm border ${dark ? "bg-red-900/30 border-red-700 text-red-300" : "bg-red-50 border-red-300 text-red-700"}`,
        pillBase: "inline-flex max-w-full items-center rounded-full px-3 py-1 text-xs font-medium",
        pillPublic: dark ? "bg-amber-500/20 text-amber-200" : "bg-amber-100 text-amber-800",
        pillPrivate: dark ? "bg-slate-700 text-slate-200" : "bg-gray-100 text-gray-700",
        confirmText: `text-sm ${getSecondaryMutedText(dark)}`,
        statusPill: (status) => {
            if (status === "APPROVED") return dark ? "bg-green-500/20 text-green-300" : "bg-green-100 text-green-800";
            if (status === "REJECTED") return dark ? "bg-red-500/20 text-red-300" : "bg-red-100 text-red-800";
            return dark ? "bg-yellow-500/20 text-yellow-200" : "bg-yellow-100 text-yellow-800";
        },
    };
}

// endregion

// region CvPreview
export function getCvPreviewClasses(dark) {
    return {
        dialog: `w-full max-w-5xl rounded-xl border shadow-xl ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-gray-200"}`,
        body: `rounded-xl p-4 ${dark ? "bg-slate-900" : "bg-gray-100"}`,
        viewer: "w-full overflow-x-auto rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
        muted: `px-6 py-8 text-center text-sm ${getMutedText(dark)}`,
    };
}

// endregion

// region CvUpload
export function getCvUploadClasses(dark, isDragging) {
    const muted = getMutedText(dark);
    return {
        iconColor: dark ? "text-indigo-400" : "text-indigo-600",
        fileCard: [
            "mt-4 flex items-start gap-4 p-4 rounded-xl border",
            dark ? "bg-slate-700/50 border-slate-600" : "bg-gray-50 border-gray-200",
        ].join(" "),
        dropzone: [
            "relative mt-4 flex flex-col items-center justify-center gap-3 rounded-xl",
            "border-2 border-dashed px-6 py-10 text-center transition-colors duration-150 cursor-pointer",
            "focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500",
            isDragging
                ? dark ? "border-indigo-400 bg-indigo-900/20" : "border-indigo-500 bg-indigo-50"
                : dark ? "border-slate-600 hover:border-indigo-500 hover:bg-slate-700/30"
                    : "border-gray-300 hover:border-indigo-400 hover:bg-indigo-50",
        ].join(" "),
        hint: `text-sm mt-1 ${muted}`,
        fileName: `text-sm font-medium truncate break-all ${dark ? "text-white" : "text-gray-800"}`,
        fileMeta: `text-xs mt-0.5 ${muted}`,
        subtitle: `text-center text-sm mb-6 ${dark ? "text-slate-300" : "text-gray-600"}`,
        dragHintText: `text-sm font-medium ${dark ? "text-slate-200" : "text-gray-700"}`,
        successText: dark ? "text-green-400" : "text-green-600",
    };
}

// endregion

// region ApplicationCard
export function getApplicationCardClasses(dark, status = null) {

    const cardBorder = getCardBorder(dark, status);

    return {
        card: [
            "flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 rounded-xl transition-shadow gap-4 mb-3 shadow-sm",
            cardBorder,
            dark ? "bg-slate-800 text-white" : "bg-white text-gray-900",
        ].join(" "),
        title: `text-lg font-semibold ${dark ? "text-white" : "text-gray-900"}`,
        description: `text-sm mt-0.5 ${getMutedText(dark)}`,
        fileName: [
            "text-xs font-medium px-2.5 py-1 rounded-md truncate max-w-[200px]",
            dark ? "bg-slate-700 text-slate-300" : "bg-gray-100 text-gray-700",
        ].join(" "),
    };
}

// endregion

// region Dev Mode
export function getDevClasses(dark) {
    return {
        toggle: (on) => `fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-md ${TRANSITION_150} ${FOCUS_RING_OFFSET} ${
            on
                ? dark ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-amber-100 border-amber-400 text-amber-800"
                : dark ? "bg-slate-800 border-slate-600 text-slate-400 hover:text-slate-200" : "bg-white border-gray-300 text-gray-500 hover:text-gray-800"
        }`,
        panel: `mb-6 space-y-3 rounded-xl border border-dashed p-4 ${dark ? "border-amber-400/50 bg-amber-500/10" : "border-amber-400 bg-amber-50"}`,
        panelTitle: `flex items-center gap-1.5 text-sm font-semibold ${dark ? "text-amber-200" : "text-amber-800"}`,
        muted: `text-sm ${getMutedText(dark)}`,
        skel: dark ? "bg-slate-700" : "bg-gray-200",
    };
}

// endregion

//region MutedText
export function getMutedText(dark) {
    return dark ? "text-slate-400" : "text-gray-500";
}

export function getSecondaryMutedText(dark) {
    return dark ? "text-slate-300" : "text-gray-700";
}

//endregion

//region getDivider
export function getDivider(dark, border) {
    return `border${border} ${dark ? "border-slate-700" : "border-gray-200"}`
}

//endregion

//region getCardBorder
export function getCardBorder(dark, status) {
    const statusBorder = getStatusBorder(status, dark);
    return statusBorder
        ? `border-2 ${statusBorder}`
        : getDivider(dark, "");
}

//endregion