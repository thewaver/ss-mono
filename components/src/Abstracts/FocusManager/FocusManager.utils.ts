/** Everything the platform makes focusable by default, plus anything given a tab stop of its own. */
const FOCUSABLE_SELECTOR = [
    "a[href]",
    "area[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "audio[controls]",
    "video[controls]",
    "details > summary:first-of-type",
    "iframe",
    "object",
    "embed",
    "[contenteditable]:not([contenteditable='false'])",
    "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Whether an element found by the selector can really be tabbed to.
 *
 * The selector matches on markup, which is not the whole story: an element can be inside an
 * `inert` or `aria-hidden` subtree, or hidden by CSS, and still match. This is the part that has
 * to consult the rendered document.
 */
const isReachable = (element: HTMLElement) => {
    if (element.getAttribute("tabindex") === "-1") return false;
    if (element.closest("[inert]")) return false;
    if (element.closest("[aria-hidden='true']")) return false;
    if (element.offsetParent === null && element.getClientRects().length === 0) return false;

    return getComputedStyle(element).visibility !== "hidden";
};

const getFocusedElement = () => (document.activeElement as HTMLElement | null) ?? undefined;

/** How many focus restores are in flight. A counter rather than a flag, since nested layers can close together. */
let restoreDepth = 0;

/** The attributes whose change can make something inside a subtree focusable or stop it being so. */
const FOCUS_ATTRIBUTES = ["tabindex", "disabled", "href", "contenteditable", "inert", "hidden", "aria-hidden"];

/**
 * Finds what can be focused inside an element, traps Tab within it, and puts focus back afterwards.
 *
 * Between them these cover what a dialog or a popover owes its keyboard user: focus moves into the
 * layer when it opens, Tab cycles inside it rather than escaping into the page behind, and focus
 * returns to whatever had it when the layer closes.
 */
const sealCounts = new Map<HTMLElement, number>();

let scrollLockCount = 0;
let unlockedStyle = { overflow: "", paddingRight: "" };

const getIsGroupedRadio = (element: Element | null): element is HTMLInputElement =>
    element instanceof HTMLInputElement && element.type === "radio" && element.name !== "";

const getIsSameRadioGroup = (a: HTMLInputElement, b: HTMLInputElement) => a.name === b.name && a.form === b.form;

const getIsSameTabStop = (active: Element | null, stop: HTMLElement) => {
    if (active === stop) return true;

    return getIsGroupedRadio(active) && getIsGroupedRadio(stop) && getIsSameRadioGroup(active, stop);
};

const getTabStopsFrom = (active: Element | null, children: HTMLElement[]) => {
    const checkedRadios = children.filter(
        (element): element is HTMLInputElement => getIsGroupedRadio(element) && element.checked,
    );

    return children.filter((element) => {
        if (getIsSameTabStop(active, element)) return false;
        if (!getIsGroupedRadio(element) || element.checked) return true;

        return !checkedRadios.some((radio) => getIsSameRadioGroup(radio, element));
    });
};

export namespace FocusManagerUtils {
    /**
     * Whether focus is currently being put back by a layer that has just closed.
     *
     * A `focusout` handler cannot otherwise tell a user tabbing away from a layer returning focus to
     * its trigger, and treating the second as the first closes the parent layer as well. Anything
     * reacting to focus movement should check this and stand down.
     */
    export const getIsRestoringFocus = () => restoreDepth > 0;

    /**
     * Marks a focus move as a restore, so focus handlers elsewhere know to ignore it.
     *
     * The mark is lifted a tick later rather than immediately, because the `focusout` and `focusin`
     * events the move causes are delivered after the call returns.
     *
     * @param restore Does the focusing.
     */
    export const runFocusRestore = (restore: () => void) => {
        restoreDepth++;

        try {
            restore();
        } finally {
            setTimeout(() => {
                restoreDepth--;
            }, 0);
        }
    };

    /**
     * Everything inside an element that can be tabbed to, in tab order.
     *
     * @param root Where to look. The whole document body when omitted.
     * @returns The focusable elements in document order, which is tab order as long as nothing carries
     * a positive `tabindex`. Elements that match the markup but cannot actually be reached — hidden,
     * `inert`, inside an `aria-hidden` subtree — are left out.
     */
    export const getFocusableChildren = (root?: HTMLElement): HTMLElement[] =>
        Array.from((root ?? document.body).querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isReachable);

    /**
     * The first element after another one in tab order, across the whole page, that is not skipped.
     *
     * For handing focus to where Tab would have gone from an element focus is leaving — a menu's button, a hover
     * card's anchor — when the layer focus was in sits elsewhere in the document. Anything inside `start` is skipped.
     *
     * @param start The element to look after.
     * @param getIsSkipped Leaves out other elements too, such as anything inside the layer being left.
     * @returns The element, or `undefined` when nothing focusable follows.
     */
    export const getFocusableAfter = (start: HTMLElement, getIsSkipped: (element: HTMLElement) => boolean) =>
        getFocusableChildren().find(
            (element) =>
                (start.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 &&
                !start.contains(element) &&
                !getIsSkipped(element),
        );

    /**
     * The first thing inside an element that can be tabbed to.
     *
     * @param root Where to look. The whole document body when omitted.
     * @returns The element, or `null` when there is nothing focusable inside.
     */
    export const getFirstFocusableChild = (root?: HTMLElement): HTMLElement | null =>
        Array.from((root ?? document.body).querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).find(isReachable) ?? null;

    /**
     * Watches whether anything inside an element can be tabbed to.
     *
     * Children arriving or leaving and any change to an attribute that affects focusability, anywhere in the subtree,
     * are heard, so a box that scrolls can tell whether a keyboard user has something inside it to focus. The callback
     * runs once at the start and again on every such change.
     *
     * @param root The element to watch.
     * @param onChange Receives whether anything inside can take focus.
     * @returns A function that stops watching.
     */
    export const observeHasFocusable = (root: HTMLElement, onChange: (hasFocusable: boolean) => void) => {
        const update = () => onChange(getFirstFocusableChild(root) !== null);
        const observer = new MutationObserver(update);

        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: FOCUS_ATTRIBUTES });
        update();

        return () => observer.disconnect();
    };

    /**
     * The last thing inside an element that can be tabbed to.
     *
     * @param root Where to look. The whole document body when omitted.
     * @returns The element, or `null` when there is nothing focusable inside.
     */
    export const getLastFocusableChild = (root?: HTMLElement): HTMLElement | null => {
        const focusableChildren = getFocusableChildren(root);

        return focusableChildren.at(-1) ?? null;
    };

    /**
     * Wraps Tab around inside an element, so focus cannot leave it.
     *
     * Only the two ends are intercepted; everywhere else Tab is left alone, so the browser's own
     * ordering is what moves focus through the layer. An end is wherever the browser would find no further stop in
     * the direction pressed, reckoned the browser's way for radio buttons: the rest of a focused radio's group is
     * never a stop, and an unchecked radio is not one while another in its group is checked — so a group split
     * around other fields does not hide them. Attach this to a `keydown` handler on the layer's root.
     *
     * @param e The keyboard event. Keys other than Tab are ignored.
     * @param ref The element to trap within. Nothing is trapped when it has nothing focusable inside,
     * which lets an empty layer still be escaped from.
     */
    export const focusTrapKeyDown = (
        e: KeyboardEvent & {
            currentTarget: HTMLDivElement;
            target: Element;
        },
        ref: HTMLElement | undefined,
    ) => {
        if (e.key !== "Tab") return;

        const children = getFocusableChildren(ref);

        if (children.length === 0) return;

        const active = document.activeElement;

        if (!(ref ?? document.body).contains(active)) return;

        const stops = getTabStopsFrom(active, children);
        const towards = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;

        const getIsAhead = (stop: HTMLElement) => {
            const position = active!.compareDocumentPosition(stop);

            return (position & towards) !== 0 && (position & Node.DOCUMENT_POSITION_CONTAINS) === 0;
        };

        if (stops.some(getIsAhead)) return;

        e.preventDefault();

        (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
    };

    /**
     * Makes everything beside a layer inert, so neither focus nor a screen reader can reach the page behind it.
     *
     * Walks from the layer up to `<body>` and marks every sibling along the way, which is what `aria-modal`
     * promises and what a reader that ignores it needs. Live regions are left alone, because an inert region
     * announces nothing and the layer's own announcements go through them. A sibling the page itself made inert is
     * left as it was. Seals are counted per element, so of two layers stacked on one another, whichever closes
     * first leaves the page sealed until the other closes too.
     *
     * @param layer The element to leave reachable, along with everything inside it.
     * @returns A function that lifts this seal. Calling it again does nothing.
     */
    export const sealAround = (layer: HTMLElement) => {
        const sealed: HTMLElement[] = [];

        let node: HTMLElement | null = layer;

        while (node && node !== document.body) {
            const parent: HTMLElement | null = node.parentElement;

            if (!parent) break;

            for (const child of parent.children) {
                if (child === node || !(child instanceof HTMLElement) || child.hasAttribute("aria-live")) continue;

                const count = sealCounts.get(child);

                if (count === undefined && child.inert) continue;

                sealCounts.set(child, (count ?? 0) + 1);
                child.inert = true;
                sealed.push(child);
            }

            node = parent;
        }

        let isLifted = false;

        return () => {
            if (isLifted) return;

            isLifted = true;

            for (const sibling of sealed) {
                const count = (sealCounts.get(sibling) ?? 1) - 1;

                if (count > 0) {
                    sealCounts.set(sibling, count);
                } else {
                    sealCounts.delete(sibling);
                    sibling.inert = false;
                }
            }
        };
    };

    /**
     * Stops the document scrolling behind a layer, without the page shifting as its scrollbar disappears.
     *
     * The width the scrollbar took is handed to the root as padding, so the content stays where it was. Locks are
     * counted: the page's own setting is remembered by the first and written back when the last is lifted, in
     * whatever order the layers close.
     *
     * @returns A function that lifts this lock. Calling it again does nothing.
     */
    export const lockScroll = () => {
        const documentRoot = document.documentElement;

        if (scrollLockCount === 0) {
            const scrollbarWidth = window.innerWidth - documentRoot.clientWidth;

            unlockedStyle = { overflow: documentRoot.style.overflow, paddingRight: documentRoot.style.paddingRight };
            documentRoot.style.overflow = "hidden";

            if (scrollbarWidth > 0) documentRoot.style.paddingRight = `${scrollbarWidth}px`;
        }

        scrollLockCount += 1;

        let isLifted = false;

        return () => {
            if (isLifted) return;

            isLifted = true;
            scrollLockCount -= 1;

            if (scrollLockCount > 0) return;

            documentRoot.style.overflow = unlockedStyle.overflow;
            documentRoot.style.paddingRight = unlockedStyle.paddingRight;
        };
    };

    /**
     * The element a layer opening now was opened from: the one holding focus, which {@link focusInto} returns
     * focus to when the layer goes.
     *
     * Read it before focus moves into the layer. With nothing focused — focus on the body, or no active element
     * at all — it answers with the document's root element, so a caller reading something inherited from it,
     * such as the direction text runs in, gets the page's own.
     *
     * @returns The focused element, or `document.documentElement` when nothing is.
     */
    export const getFocusOrigin = (): HTMLElement => {
        const active = document.activeElement;

        return active instanceof HTMLElement && active !== document.body ? active : document.documentElement;
    };

    /**
     * Remembers what a layer was first opened from, for a layer that can be hidden and shown again while it stays
     * open — one covered for a while by another layer, say.
     *
     * Each time such a layer shows again, focus is somewhere new — on whatever the layer above left it — and
     * returning focus there when the layer finally closes would strand the reader away from what they opened it
     * with. Hand {@link focusInto} the origin this answers instead, and forget it once the layer closes.
     *
     * @returns `take`, which answers the element kept, while it is still in the document, and otherwise keeps and
     * answers whatever holds focus now; and `forget`, which drops what is kept, for when the layer closes.
     */
    export const createOriginKeeper = () => {
        let origin: HTMLElement | undefined;

        return {
            take: () => {
                if (!origin?.isConnected) origin = getFocusedElement();

                return origin;
            },
            forget: () => {
                origin = undefined;
            },
        };
    };

    /**
     * Moves focus into an element, and hands back the function that puts it where it came from.
     *
     * Focusing is done with scrolling suppressed, so opening a layer does not jerk the page underneath
     * it. On the way out, focus is only restored if the element that had it is still in the document —
     * a trigger that has itself been removed cannot be returned to — and the restore is marked so that
     * other layers' focus handlers do not read it as the user leaving.
     *
     * @param ref The element to focus into.
     * @param opts.initialRef What to focus instead of the first focusable child — a text field rather than a
     * close button, say.
     * @param opts.origin Where to put focus back, in place of whatever holds it now — for a layer showing again
     * while it stays open, the origin {@link createOriginKeeper} kept from its first showing.
     * @returns The function that restores focus, for when the element goes.
     */
    export const focusInto = (ref: HTMLElement, opts?: { initialRef?: HTMLElement; origin?: HTMLElement }) => {
        const previouslyFocused = opts?.origin ?? getFocusedElement();

        (opts?.initialRef ?? getFirstFocusableChild(ref) ?? ref).focus({ preventScroll: true });

        return () => {
            if (!previouslyFocused?.isConnected) return;

            runFocusRestore(() => {
                previouslyFocused.focus({ preventScroll: true });
            });
        };
    };
}
