import { expect, it } from "vitest";

import { projectsCsv } from "./csv";

const date = new Date("2026-01-02T03:04:05.000Z");

it("quotes special characters and neutralizes spreadsheet formulas", () => {
  const csv = projectsCsv([
    { id: "1", name: "=HYPERLINK(\"x\")", description: "line one\nline, two", created_at: date, updated_at: date },
    { id: "2", name: "Plain", description: null, created_at: date, updated_at: date },
  ]);

  expect(csv).toBe(
    "\uFEFFName,Description,Created at,Updated at\r\n" +
      `"'=HYPERLINK(""x"")","line one\nline, two",2026-01-02T03:04:05.000Z,2026-01-02T03:04:05.000Z\r\n` +
      "Plain,,2026-01-02T03:04:05.000Z,2026-01-02T03:04:05.000Z\r\n",
  );
});
