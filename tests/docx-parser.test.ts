import { describe, expect, it } from "vitest";

import { parseDraftItemsFromText } from "@/lib/docx-parser";

describe("parseDraftItemsFromText", () => {
  it("extracts questions and options from simple numbered text", () => {
    const items = parseDraftItemsFromText(`
      1. What is your year of study?
      a. Year 1
      b. Year 2
      c. Year 3

      2. Rate your confidence in statistics.

      3. Describe your biggest learning challenge.
    `);

    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({
      prompt: "What is your year of study?",
      type: "SINGLE_CHOICE",
      options: ["Year 1", "Year 2", "Year 3"],
    });
    expect(items[1]).toMatchObject({
      prompt: "Rate your confidence in statistics.",
      type: "NUMERIC_SCALE",
    });
    expect(items[2]).toMatchObject({
      prompt: "Describe your biggest learning challenge.",
      type: "PARAGRAPH",
    });
  });
});
