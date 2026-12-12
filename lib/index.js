const selectorReg = /^([^#.[]+)?(?:#([^.[]+))?(?:\.((?:[^[\]\\]|\\.)+))?((?:\[[^\]]*\])+)?$/;
const attributeReg = /^([a-zA-Z0-9_-]*[^~|^$*!=])(?:([~|^$*!]?)=['"]?([^'"]*)['"]?)?$/;
const splitReg = /\s*,\s*/;
const tagReg = /^[a-zA-Z][\w:-]*$/;
// A dot preceded by an even number of backslashes (i.e. not escaped).
const classSplitReg = /(?<=(?:^|[^\\])(?:\\\\)*)\./;

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function unescapeCss(value) {
  return value.replace(/\\(.)/g, "$1");
}

function invalid(selector, reason) {
  return new SyntaxError(`posthtml-match-helper: invalid selector "${selector}" (${reason})`);
}

function expandMatcher(selector) {
  if (typeof selector !== "string") {
    return selector;
  }

  if (selector === "") {
    throw invalid(selector, "empty selector");
  }

  const match = selector.match(selectorReg);

  if (!match) {
    throw invalid(selector, "could not parse");
  }

  const [, tag, id, className, attrs] = match;
  const classNames = className?.split(classSplitReg);

  if (tag && !tagReg.test(tag)) {
    throw invalid(selector, `unsupported tag "${tag}"`);
  }

  if (classNames?.includes("")) {
    throw invalid(selector, "empty class name");
  }

  const matcher = {};
  let attributes;

  if (tag) {
    matcher.tag = tag;
  }

  if (attrs) {
    attributes = expandAttributes(attrs, selector);
  } else if (id || classNames) {
    attributes = {};
  }

  if (id) {
    attributes.id = id;
  }

  if (classNames) {
    attributes.class = new RegExp(
      getCombinations(classNames.map((name) => escapeRegExp(unescapeCss(name))))
        .map((order) => {
          return `(?:^|\\s)${order.join("\\s(?:.*?\\s)?")}(?:\\s|$)`;
        })
        .join("|"),
    );
  }

  if (attributes) {
    matcher.attrs = attributes;
  }

  return matcher;
}

function cssAttrToRegExp(value, operator) {
  value = escapeRegExp(value);
  let reg;

  switch (operator) {
    case "~":
      reg = `(?:^|\\s)${value}(?:\\s|$)`;
      break;

    case "|":
      reg = `^${value}(?:-|$)`;
      break;

    case "^":
      reg = `^${value}`;
      break;

    case "$":
      reg = `${value}$`;
      break;

    case "*":
      reg = value;
      break;

    case "!":
      reg = `^((?!${value})[\\s\\S])*$`;
      break;
  }

  return new RegExp(reg);
}

function expandAttributes(attrs, selector) {
  attrs = attrs.slice(1, -1).split("][");
  const attributes = {};
  let l = attrs.length;

  while (l--) {
    const attrMatch = attrs[l].match(attributeReg);

    if (!attrMatch) {
      throw invalid(selector, `invalid attribute "[${attrs[l]}]"`);
    }

    const name = attrMatch[1];
    const operator = attrMatch[2];
    const value = attrMatch[3] || true;

    attributes[name] = operator ? cssAttrToRegExp(value, operator) : value;
  }

  return attributes;
}

function getCombinations(values, subresult) {
  subresult = subresult || [];
  let result = [];

  for (const value of values) {
    if (subresult.indexOf(value) < 0) {
      const _subresult = subresult.concat([value]);

      if (_subresult.length < values.length) {
        result = result.concat(getCombinations(values, _subresult));
      } else {
        result.push(_subresult);
      }
    }
  }

  return result;
}

export default function (matcher) {
  if (typeof matcher === "string") {
    if (matcher.match(splitReg)) {
      matcher = matcher.split(splitReg);
    } else {
      return expandMatcher(matcher);
    }
  }

  if (Array.isArray(matcher)) {
    return matcher.map(expandMatcher);
  }

  return matcher;
}
