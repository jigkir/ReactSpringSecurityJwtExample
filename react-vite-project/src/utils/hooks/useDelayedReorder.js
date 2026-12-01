import {useEffect, useLayoutEffect, useRef, useState} from "react";

// Time the card stays in place after an action, then time it takes to slide
export const REORDER_DELAY_MS = 1200;
export const REORDER_DURATION_MS = 600;

const byId = (item) => item.id;

const sameKeys = (a, b) => a.length === b.length && a.every((key, i) => key === b[i]);

// Wait only when a card already on screen would move or leave.
// First load, new cards and a completely different list are shown right away.
const mustWait = (shownKeys, nextKeys) => {
    const shownSet = new Set(shownKeys);
    const kept = nextKeys.filter((key) => shownSet.has(key));
    if (shownKeys.length === 0 || (kept.length === 0 && nextKeys.length > 0)) return false;
    return kept.length < shownKeys.length || !sameKeys(kept, shownKeys);
};

// offsetTop ignores transforms and scrolling
const measure = (container) =>
    new Map(Array.from(container?.children ?? [], (child) => [child, child.offsetTop]));

const slide = (container, before) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    for (const child of container?.children ?? []) {
        if (!before.has(child)) continue;
        const offset = before.get(child) - child.offsetTop;
        if (offset === 0) continue;

        // The card going down passes above the ones going up
        const goingDown = offset < 0;
        child.animate?.(
            [
                {transform: `translateY(${offset}px)`, position: "relative", zIndex: goingDown ? 10 : 0},
                {transform: "translateY(0)", position: "relative", zIndex: goingDown ? 10 : 0},
            ],
            {duration: REORDER_DURATION_MS, easing: "ease-in-out"},
        );
    }
};

/**
 * Delays the moves of a list so the user sees what happened to a card before it leaves its place.
 *
 *   items     the list in its wanted order (filtered + sorted), or null while loading
 *   source    the unfiltered list: a card about to be filtered out still shows its new content
 *   resetKey  filters / search / sort: when it changes, the list updates right away
 *   getKey    stable id of an item (same identity as the React key)
 *
 * Returns [shownItems, containerRef]. The cards must be direct children of the container.
 */
export function useDelayedReorder(items, {source, resetKey = "", getKey = byId, delay = REORDER_DELAY_MS} = {}) {
    const containerRef = useRef(null);
    const positions = useRef(null);
    const known = useRef(new Map()); // last version of each item, for the ones that disappeared

    for (const item of source ?? []) known.current.set(getKey(item), item);
    for (const item of items ?? []) known.current.set(getKey(item), item);

    const nextKeys = (items ?? []).map(getKey);
    const signature = JSON.stringify(nextKeys);
    const [held, setHeld] = useState({keys: nextKeys, resetKey});

    // A card deleted for real (no longer in the source) leaves right away
    const sourceKeys = source ? new Set(source.map(getKey)) : null;
    const heldKeys = sourceKeys ? held.keys.filter((key) => sourceKeys.has(key)) : held.keys;

    const waiting = items !== null && held.resetKey === resetKey && mustWait(heldKeys, nextKeys);

    // Nothing to wait for: follow the wanted list during this render
    if (!waiting && (held.resetKey !== resetKey || !sameKeys(held.keys, nextKeys))) {
        setHeld({keys: nextKeys, resetKey});
    }

    const latest = useRef(null);
    latest.current = {keys: nextKeys, resetKey};

    useEffect(() => {
        if (!waiting) return;
        const timeoutId = setTimeout(() => {
            positions.current = measure(containerRef.current);
            setHeld(latest.current);
        }, delay);
        return () => clearTimeout(timeoutId);
    }, [waiting, signature, delay]);

    useLayoutEffect(() => {
        if (!positions.current) return;
        slide(containerRef.current, positions.current);
        positions.current = null;
    }, [held]);

    const shown = waiting ? heldKeys.map((key) => known.current.get(key)) : items;

    return [shown, containerRef];
}