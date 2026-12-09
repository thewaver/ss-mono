import type { RichTextAllowedAttributes, RichTextNode, RichTextTagTreatment } from "./RichText.types";

const TAG_RE = /\[(?:\/[a-z_][a-z0-9_]*|[a-z_][a-z0-9_]*(?: +[a-z_][a-z0-9_]*="(?:[^"\\]|\\[\s\S])*")*)\]/gi;
const NAME_RE = /^\[\/?([a-z_][a-z0-9_]*)/i;
const ATTRIBUTE_RE = /([a-z_][a-z0-9_]*)="((?:[^"\\]|\\[\s\S])*)"/gi;
const ESCAPE_RE = /\\(["\\])/g;

/** Reads the attributes after a tag's name, or refuses the tag when one is not allowed or appears twice. */
const readAttributes = (source: string, tag: string, allowedAttributes: RichTextAllowedAttributes) => {
    const allowed = Object.hasOwn(allowedAttributes, tag) ? allowedAttributes[tag] : [];
    const entries: [string, string][] = [];

    for (const [, name, value] of source.matchAll(ATTRIBUTE_RE)) {
        if (!allowed.includes(name) || entries.some(([seen]) => seen === name)) return undefined;

        entries.push([name, value.replace(ESCAPE_RE, "$1")]);
    }

    return Object.fromEntries(entries);
};

/**
 * Parses a small bracketed markup into a tree.
 *
 * The markup is the forum-style `[b]bold[/b]`: named tags in square brackets, nested freely. A tag may
 * carry `key="value"` attributes, `[a href="/about"]`, but only the ones a caller has allowed for that tag;
 * anywhere else a bracket is prose. The input is a translated string or a piece of user-facing copy, not a
 * document format, so there is no escaping outside an attribute's value.
 */
export namespace RichTextUtils {
    /**
     * Reads bracketed markup into nodes.
     *
     * Nothing is ever rejected: malformed markup comes back as the literal text it was written as, so a
     * stray bracket in a translated string shows up on screen rather than swallowing the rest of the
     * sentence. A closing tag with no opening one is text. A tag left unclosed at the end is text, and
     * so is everything inside it. A closing tag that skips over an unclosed tag closes the one it names
     * and turns the skipped one back into text, what it held included, exactly as it was written. That case is almost
     * always a typo rather than an intention, so a parse that meets it warns once, naming the first place and how many
     * there were. A closing tag pairs with the nearest opening of its name still waiting, so one whose opening was
     * printed as text is text too, and never closes an outer tag of the same name.
     *
     * A tag name, and an attribute name, is a letter or an underscore followed by letters, digits and
     * underscores. Attributes follow the name, each after one or more spaces, written `key="value"` with
     * nothing either side of the `=`. The value is always in double quotes, and inside it `\"` is a quote
     * and `\\` a backslash; any other backslash is kept as written, and a `]` needs no escaping. An opening
     * tag carrying an attribute its tag does not allow, or the same attribute twice, is text, and its closing tag
     * is then left with nothing to close. Closing tags carry no attributes.
     *
     * The time taken grows in step with the length of the input, however deeply it nests or however many closing
     * tags have nothing to close, and no depth of nesting overflows the call stack.
     *
     * @param input The markup.
     * @param allowedAttributes Which attribute names each tag name accepts. Both are matched
     * case-sensitively. Left out, no tag takes attributes.
     * @param maxDepth How deeply tags may nest, a tag at the top level sitting at depth `1`. An opening tag that
     * would sit deeper is text, exactly like one with an attribute its tag does not allow, and its closing tag is
     * then left with nothing to close. `0` therefore allows no tags at all. Left out, there is no limit.
     * @returns The nodes, each either a run of text or a tag with its attributes, the opening markup as
     * it was typed, and children of its own. Which tags mean anything is the caller's business; this only
     * reads the structure.
     */
    export const parseContent = (
        input: string,
        allowedAttributes: RichTextAllowedAttributes = {},
        maxDepth?: number,
    ): RichTextNode[] => {
        type Frame = {
            tag: string;
            attributes: Record<string, string>;
            openingMarkup: string;
            start: number;
            children: RichTextNode[];
            refusedTags: string[];
        };

        const stack: Frame[] = [
            { tag: "root", attributes: {}, openingMarkup: "", start: 0, children: [], refusedTags: [] },
        ];
        const openings = new Map<string, { frameIndex: number; isRefused: boolean }[]>();

        let lastIndex = 0;
        let unwoundCount = 0;
        let firstUnwound: { tag: string; skipped: string; index: number } | undefined;

        const addOpening = (tag: string, frameIndex: number, isRefused: boolean) => {
            const entries = openings.get(tag);

            if (entries) entries.push({ frameIndex, isRefused });
            else openings.set(tag, [{ frameIndex, isRefused }]);
        };

        const forgetOpenings = (tag: string, cutoff: number) => {
            const entries = openings.get(tag);

            if (!entries) return;

            while (entries.length > 0 && entries[entries.length - 1].frameIndex >= cutoff) entries.pop();

            if (entries.length === 0) openings.delete(tag);
        };

        const pushText = (content: string) => stack[stack.length - 1].children.push({ type: "text", content });

        for (const match of input.matchAll(TAG_RE)) {
            const tagRaw = match[0];
            const index = match.index!;
            const isClosing = tagRaw.startsWith("[/");
            const tag = tagRaw.match(NAME_RE)![1];

            if (index > lastIndex) pushText(input.slice(lastIndex, index));

            if (isClosing) {
                const entries = openings.get(tag);
                const nearest = entries?.[entries.length - 1];

                if (!nearest || nearest.isRefused) {
                    entries?.pop();

                    if (entries?.length === 0) openings.delete(tag);

                    pushText(tagRaw);
                } else {
                    const popped = stack.splice(nearest.frameIndex);
                    const completed = popped[0];

                    for (const frame of popped) {
                        forgetOpenings(frame.tag, nearest.frameIndex);
                        frame.refusedTags.forEach((refusedTag) => forgetOpenings(refusedTag, nearest.frameIndex));
                    }

                    if (popped.length > 1) {
                        unwoundCount++;
                        firstUnwound ??= { tag, skipped: popped[1].tag, index };

                        completed.children.push({ type: "text", content: input.slice(popped[1].start, index) });
                    }

                    stack[stack.length - 1].children.push({
                        type: "tag",
                        tag,
                        attributes: completed.attributes,
                        openingMarkup: completed.openingMarkup,
                        children: completed.children,
                    });
                }
            } else {
                const isTooDeep = maxDepth !== undefined && stack.length > maxDepth;
                const attributes = isTooDeep
                    ? undefined
                    : readAttributes(tagRaw.slice(tag.length + 1, -1), tag, allowedAttributes);

                if (attributes) {
                    stack.push({ tag, attributes, openingMarkup: tagRaw, start: index, children: [], refusedTags: [] });
                    addOpening(tag, stack.length - 1, false);
                } else {
                    stack[stack.length - 1].refusedTags.push(tag);
                    addOpening(tag, stack.length - 1, true);
                    pushText(tagRaw);
                }
            }

            lastIndex = index + tagRaw.length;
        }

        if (stack.length > 1) {
            stack[0].children.push({ type: "text", content: input.slice(stack[1].start) });
            stack.length = 1;
        } else if (lastIndex < input.length) {
            pushText(input.slice(lastIndex));
        }

        if (process.env.NODE_ENV !== "production" && firstUnwound) {
            console.warn(
                `RichText: ${unwoundCount} closing tag(s) skipped over an unclosed tag, which was shown as text, the ` +
                    `first being [/${firstUnwound.tag}] at offset ${firstUnwound.index}, which skipped ` +
                    `[${firstUnwound.skipped}].`,
            );
        }

        return stack[0].children;
    };

    /**
     * How a tag the consumer's `renderTag` declined is drawn.
     *
     * A tag the class map names a class for is wrapped in an element carrying it. One it does not is either
     * unwrapped, leaving its children in place, or printed as typed, its brackets around its children, depending
     * on `removeUnknownTags`. The map is looked up by its own keys only, so a tag named after something every
     * object inherits, such as `constructor`, is not mistaken for a mapped one; a key mapped to an empty string
     * counts as no class.
     *
     * @param tag The tag's name.
     * @param classMap The classes each tag is drawn with.
     * @param removeUnknownTags Whether a tag with no class is dropped rather than printed.
     * @returns `class` with the class to wrap the children in, `unwrap` to draw the children bare, or `literal`
     * with the closing markup to print after them, the opening markup being the node's own.
     */
    export const getTagTreatment = (
        tag: string,
        classMap: Record<string, string>,
        removeUnknownTags: boolean,
    ): RichTextTagTreatment => {
        const className = Object.hasOwn(classMap, tag) ? classMap[tag] : undefined;

        if (className) return { kind: "class", className };

        if (removeUnknownTags) return { kind: "unwrap" };

        return { kind: "literal", closingMarkup: `[/${tag}]` };
    };
}
