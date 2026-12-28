// These static React and browser fragments use double-quoted attributes.
// Keep the original spelling of values and text, including entities and whitespace.
/** @param {string} html */
export function sortFixtureAttributes(html) {
  // Keep strict equality if a fixture ever contains raw text that could look like tags.
  if (/<(?:script|style|iframe|noscript|xmp|noembed|noframes|plaintext)\b/i.test(html)) return html;
  return html.replace(/<!--[\s\S]*?-->|<([a-z][\w:-]*)((?: [^\s"'=<>/]+="[^"]*")+)(\/?)>/gi,
    (tag, name, attributes, slash) => {
      if (!name) return tag;
      const pairs = attributes.match(/ [^\s"'=<>/]+="[^"]*"/g);
      return `<${name}${pairs.sort().join('')}${slash}>`;
    });
}
