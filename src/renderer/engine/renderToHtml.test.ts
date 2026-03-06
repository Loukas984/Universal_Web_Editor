import { describe, it, expect } from "vitest";
import { defaultProjectSpec } from "../model/defaultProject";
import { renderHtml } from "./renderToHtml";
import { renderCss } from "./renderToCss";

describe("export", () => {
  it("generates html and css", () => {
    const spec = defaultProjectSpec("test");
    const html = renderHtml(spec);
    const css = renderCss(spec);
    expect(html).toContain("<!doctype html>");
    expect(html).toContain("assets/styles.css");
    expect(html).toContain("gap:18px");
    expect(html).toContain('for="uwe-input-');
    expect(css).toContain(":root");
    expect(css).toContain("--uwe-brand");
  });
});
