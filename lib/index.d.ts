// Copied from posthtml.
type StringMatcher = string | RegExp;
type AttrMatcher = Record<string, StringMatcher>;

interface Matcher {
	tag?: StringMatcher;
	attrs?: AttrMatcher;
}

/**
 * Expand CSS selector(s) into PostHTML matcher object(s).
 *
 * @throws {SyntaxError} If a selector is invalid or uses unsupported syntax
 * (combinators, malformed attributes, empty class names, empty selectors).
 */
declare function createMatcher(matcher: string | string[]): Matcher | Matcher[];

export default createMatcher;
