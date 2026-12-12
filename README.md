<div align="center">
  <img width="150" height="150" title="PostHTML" src="https://posthtml.github.io/posthtml/logo.svg">
  <h1>posthtml-match-helper</h1>
  
  Expand CSS selectors into PostHTML matcher objects

  [![Version][npm-version-shield]][npm]
  [![Build][github-ci-shield]][github-ci]
  [![License][license-shield]][license]
  [![Downloads][npm-stats-shield]][npm-stats]
</div>

## Introduction

This PostHTML plugin can turn simple CSS selectors into [matcher objects](https://github.com/posthtml/posthtml/blob/master/README.md#match).

Supported features:

* Tags: `"div"` returns `{tag: "div"}`.
* Ids: `"#bar"` returns `{attrs: {id: "bar"}}`.
* Classes: `.foo` returns `{attrs: { class: /(?:^|\s)foo(?:\\s|$)/ }}`. Any number of classnames supported.
* Attribute selectors: any number of standard [attribute selectors](https://developer.mozilla.org/en/docs/Web/CSS/Attribute_selectors) can be used<sup><a href="#attribute_selectors_footnote">1</a></sup> including the following non-standard:
   * `[attr!=value]`: matches attributes with values that do not contain `value`.
* Multiple node selectors: `"div, span"` returns `[{tag: "div"}, {tag: "span"}]`.

**<sup><a name="attribute_selectors_footnote">1</a></sup>** Multiple attribute selectors for the same attribute are not supported (this includes mixing classnames and attribute selectors matching `class`).

The basic template for selectors (and order of features) looks like this:

```js
"tag#id.class.name[attr*=value][otherattr^='start']"
```

## Basic usage

```js
import matchHelper from "posthtml-match-helper";

tree.match(matchHelper("div.class"), function (node) {
  // do stuff with matched node...
});
```

## Advanced usage

```js
import matchHelper from "posthtml-match-helper";

tree.match(matchHelper("input.my-control[type!='radio'][checked], input[value^='foo'][checked]"), function (node) {
  // do stuff with node that matched either of the selectors...
});
```

## Classnames with escaped characters

Class names containing `.`, `[`, `]` or `\` – common in Tailwind CSS utilities such as `w-1.5` or `w-[calc(100%-2rem)]` – must escape those characters with a backslash, as in CSS. Other characters (like the `:` in `hover:bg-red-500`) can be used as-is.

Remember that a backslash in a JavaScript string must itself be escaped, so the selector `.w-1\.5` is written `".w-1\\.5"`:

```js
import matchHelper from "posthtml-match-helper";

tree.match(matchHelper("div.w-1\\.5.\\[display:none\\]"), function (node) {
  // do stuff with node that has both the w-1.5 and [display:none] classes...
});
```

## The helper function

#### Arguments

* `matcher` (string) - A CSS selector that describes the node you want to match in PostHTML.

#### Returns

A matcher object or an array of matcher objects.

#### Throws

A `SyntaxError` if a selector is invalid or uses unsupported syntax, instead of returning a matcher that silently matches the wrong nodes. This includes:

* Combinators (`"div > p"`, `"div p"`) and pseudo-classes (`"a:hover"`<sup><a href="#pseudo_footnote">2</a></sup>).
* Malformed attribute selectors (`"div[foo"`, `"div[foo bar]"`, `"div[]"`).
* Empty class names (`"p..x"`, `".foo."`).
* Empty selectors (`""`, or a trailing comma such as `"div,"`).

```js
matchHelper("div > p");
// SyntaxError: posthtml-match-helper: invalid selector "div > p" (unsupported tag "div > p")
```

**<sup><a name="pseudo_footnote">2</a></sup>** Colons are allowed in tag names so namespaced tags like `"o:p"` keep working. This means `"a:hover"` does not throw; it is treated as the tag name `a:hover`, which won't match a plain `<a>`.

[npm]: https://www.npmjs.com/package/posthtml-match-helper
[npm-version-shield]: https://img.shields.io/npm/v/posthtml-match-helper.svg
[npm-stats]: http://npm-stat.com/charts.html?package=posthtml-match-helper
[npm-stats-shield]: https://img.shields.io/npm/dt/posthtml-match-helper.svg
[github-ci]: https://github.com/posthtml/posthtml-match-helper/actions/workflows/nodejs.yml
[github-ci-shield]: https://github.com/posthtml/posthtml-match-helper/actions/workflows/nodejs.yml/badge.svg
[license]: ./LICENSE
[license-shield]: https://img.shields.io/npm/l/posthtml-match-helper.svg
