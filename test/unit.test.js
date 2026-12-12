import { test } from 'node:test'
import assert from 'node:assert/strict'
import match from '../lib/index.js'

test("Matcher with tag name", () => {
  assert.deepEqual(match("div"), { tag: "div" });
});

test("Matcher with id", () => {
  assert.deepEqual(match("#waldo"), { attrs: { id: "waldo" } });
});

test("Matcher with one class", () => {
  assert.deepEqual(match(".foo"), { attrs: { class: /(?:^|\s)foo(?:\s|$)/ } });
});

test("Matcher with multiple classes", () => {
  assert.deepEqual(match(".foo.bar.baz"), {
    attrs: {
      class: /^(?=[\s\S]*(?:^|\s)foo(?:\s|$))(?=[\s\S]*(?:^|\s)bar(?:\s|$))(?=[\s\S]*(?:^|\s)baz(?:\s|$))/
    }
  });
});

test("Matcher with tag name and id", () => {
  assert.deepEqual(match("div#waldo"), { tag: "div", attrs: { id: "waldo" } });
});

test("Matcher with tag name and class", () => {
  assert.deepEqual(match("div.foo"), { tag: "div", attrs: { class: /(?:^|\s)foo(?:\s|$)/ } });
});

test("Matcher with tag name, id and class", () => {
  assert.deepEqual(match("div#waldo.foo"), { tag: "div", attrs: { id: "waldo", class: /(?:^|\s)foo(?:\s|$)/ } });
});

test("Matcher with id and class", () => {
  assert.deepEqual(match("#waldo.foo"), { attrs: { id: "waldo", class: /(?:^|\s)foo(?:\s|$)/ } });
});

test("Matcher with attribute", () => {
  assert.deepEqual(match("[qux]"), { attrs: { qux: true } });
});

test("Matcher with attribute with exact match", () => {
  assert.deepEqual(match("[qux=\"corge\"]"), { attrs: { qux: "corge" } });
});

test("Matcher with attribute with whitespaced list matching", () => {
  assert.deepEqual(match("[qux~=\"corge\"]"), { attrs: { qux: /(?:^|\s)corge(?:\s|$)/ } });
});

test("Matcher with attribute with full match or followed by a dash", () => {
  assert.deepEqual(match("[qux|=\"corge\"]"), { attrs: { qux: /^corge(?:-|$)/ } });
});

test("Matcher with attribute with start match", () => {
  assert.deepEqual(match("[qux^=\"corge\"]"), { attrs: { qux: /^corge/ } });
});

test("Matcher with attribute with end match", () => {
  assert.deepEqual(match("[qux$=\"corge\"]"), { attrs: { qux: /corge$/ } });
});

test("Matcher with attribute that contains value", () => {
  assert.deepEqual(match("[qux*=\"corge\"]"), { attrs: { qux: /corge/ } });
});

test("Matcher with attribute that does not contain value", () => {
  assert.deepEqual(match("[qux!=\"corge\"]"), { attrs: { qux: /^((?!corge)[\s\S])*$/ } });
});

test("Matcher with id notation and id as attribute - the former wins", () => {
  assert.deepEqual(match("#waldo[id=\"fred\"]"), { attrs: { id: "waldo" } });
});

test("Matcher with class notation and class as attribute - the former wins", () => {
  assert.deepEqual(match(".foo[class=\"baz\"]"), { attrs: { class: /(?:^|\s)foo(?:\s|$)/ } });
});

test("Matcher with escaped class notation", () => {
  assert.deepEqual(match(".\\[display:none\\]"), { attrs: { class: /(?:^|\s)\[display:none\](?:\s|$)/ } });
});

test("Matcher with escaped class notation and attribute", () => {
  assert.deepEqual(match(".\\[display:none\\][foo^=bar]"), { attrs: { class: /(?:^|\s)\[display:none\](?:\s|$)/, foo: /^bar/ } });
});

test("Matcher with comma-separated class notation", () => {
  assert.deepEqual(match(".foo, .bar"), [{ attrs: { class: /(?:^|\s)foo(?:\s|$)/ } }, { attrs: { class: /(?:^|\s)bar(?:\s|$)/ } }]);
});

test("Matcher with array of selectors", () => {
  assert.deepEqual(match([".foo", ".bar"]), [{ attrs: { class: /(?:^|\s)foo(?:\s|$)/ } }, { attrs: { class: /(?:^|\s)bar(?:\s|$)/ } }]);
});

test("Matcher object is returned as-is", () => {
  assert.deepEqual(match({ tag: "div", attrs: { id: "waldo" } }), { tag: "div", attrs: { id: "waldo" } });
});

test("Matcher with custom element tag name", () => {
  assert.deepEqual(match("my-custom-element"), { tag: "my-custom-element" });
});

const invalidSelector = (selector, reason) => ({
  name: "SyntaxError",
  message: `posthtml-match-helper: invalid selector "${selector}" (${reason})`,
});

test("Unparseable selector throws", () => {
  assert.throws(() => match("div[foo"), invalidSelector("div[foo", "could not parse"));
});

test("Selector with descendant combinator throws", () => {
  assert.throws(() => match("div p"), invalidSelector("div p", 'unsupported tag "div p"'));
});

test("Selector with child combinator throws", () => {
  assert.throws(() => match("div > p"), invalidSelector("div > p", 'unsupported tag "div > p"'));
});

test("Selector with empty class name throws", () => {
  assert.throws(() => match("p..x"), invalidSelector("p..x", "empty class name"));
});

test("Selector with trailing dot throws", () => {
  assert.throws(() => match(".foo."), invalidSelector(".foo.", "empty class name"));
});

test("Selector with malformed attribute throws", () => {
  assert.throws(() => match("div[foo bar]"), invalidSelector("div[foo bar]", 'invalid attribute "[foo bar]"'));
});

test("Selector with attribute missing a name throws", () => {
  assert.throws(() => match("div[=bar]"), invalidSelector("div[=bar]", 'invalid attribute "[=bar]"'));
});

test("Selector with empty attribute throws", () => {
  assert.throws(() => match("div[]"), invalidSelector("div[]", 'invalid attribute "[]"'));
});

test("Malformed attribute among valid ones throws", () => {
  assert.throws(() => match("div[foo][bar baz][qux]"), invalidSelector("div[foo][bar baz][qux]", 'invalid attribute "[bar baz]"'));
});

test("Empty selector throws", () => {
  assert.throws(() => match(""), invalidSelector("", "empty selector"));
});

test("Selector list with trailing comma throws", () => {
  assert.throws(() => match("div,"), invalidSelector("", "empty selector"));
});

test("Invalid selector in array throws", () => {
  assert.throws(() => match(["div", "div > p"]), invalidSelector("div > p", 'unsupported tag "div > p"'));
});

test("Matcher with namespaced tag name", () => {
  assert.deepEqual(match("o:p"), { tag: "o:p" });
});

test("Matcher with tag name containing digits", () => {
  assert.deepEqual(match("h1"), { tag: "h1" });
});

test("Matcher objects in array are returned as-is", () => {
  assert.deepEqual(match(["div", { tag: "span" }]), [{ tag: "div" }, { tag: "span" }]);
});

test("Multiple classes match in any order", () => {
  const { class: cls } = match(".foo.bar").attrs;
  assert.equal(cls.test("bar foo"), true);
  assert.equal(cls.test("foo qux bar"), true);
  assert.equal(cls.test("foo"), false);
  assert.equal(cls.test("foobar bar"), false);
});

test("Multiple classes match across lines", () => {
  assert.equal(match(".foo.bar").attrs.class.test("foo\n  qux\n  bar"), true);
});

test("Many classes produce a compact regex", () => {
  const selector = Array.from({ length: 9 }, (_, i) => `.c${i}`).join("");
  assert.ok(match(selector).attrs.class.source.length < 500);
});

test("Regex characters in attribute values are matched literally", () => {
  const { href } = match('[href*="?"]').attrs;
  assert.equal(href.test("/search?q=1"), true);
  assert.equal(href.test("/search"), false);
});

test("Dot in attribute value is matched literally", () => {
  const { "data-x": x } = match("[data-x^=a.b]").attrs;
  assert.equal(x.test("a.bc"), true);
  assert.equal(x.test("aXb"), false);
});

test("Regex characters in class names are matched literally", () => {
  const { class: cls } = match(".foo+bar").attrs;
  assert.equal(cls.test("foo+bar"), true);
  assert.equal(cls.test("fooooobar"), false);
});

test("Escaped dot in class name is part of the class", () => {
  const { class: cls } = match(".w-1\\.5").attrs;
  assert.equal(cls.test("w-1.5"), true);
  assert.equal(cls.test("w-1 5"), false);
});

test("Escaped class among multiple classes", () => {
  const { class: cls } = match(".foo.w-1\\.5").attrs;
  assert.equal(cls.test("w-1.5 foo"), true);
  assert.equal(cls.test("w-1 5 foo"), false);
});

test("Matcher with empty attribute value", () => {
  assert.deepEqual(match('[foo=""]'), { attrs: { foo: "" } });
});

test("Empty value with substring operators matches nothing", () => {
  for (const operator of ["~", "^", "$", "*", "!"]) {
    const { foo } = match(`[foo${operator}=""]`).attrs;
    assert.equal(foo.test(""), false, `${operator}= on ""`);
    assert.equal(foo.test("bar"), false, `${operator}= on "bar"`);
  }
});

test("Empty value with dash operator matches empty or dash-prefixed values", () => {
  const { foo } = match('[foo|=""]').attrs;
  assert.equal(foo.test(""), true);
  assert.equal(foo.test("-bar"), true);
  assert.equal(foo.test("bar"), false);
});
