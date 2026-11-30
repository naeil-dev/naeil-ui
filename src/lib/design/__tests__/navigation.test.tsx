import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Navigation } from "../../../components/ui/navigation";

it("renders both rel protections on a new-tab navigation link", () => {
  const html = renderToStaticMarkup(<Navigation
    brand="Example"
    labels={{ navigation: "Navigation", menu: "Menu", close: "Close" }}
    items={[{ id: "external", label: "External", href: "https://outside.example/", external: true, target: "_blank" }]}
  />);
  const link = html.match(/<a\b[^>]*href="https:\/\/outside\.example\/"[^>]*>/)?.[0];
  expect(link).toContain('target="_blank"');
  const tokens = link?.match(/\brel="([^"]*)"/)?.[1].split(/\s+/);
  expect(tokens).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
});
