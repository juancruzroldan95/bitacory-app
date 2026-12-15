import { expect, test } from "vitest";
import { formatDay, localDay, shift } from "./dates";

test("writing near midnight stays on the local calendar day", () => {
  expect(localDay(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  expect(localDay(new Date(2027, 0, 1, 0, 1))).toBe("2027-01-01");
  expect(formatDay("2027-01-01")).toContain("1 de enero");
});

test("the weekly window and next letter date cross year and leap day boundaries", () => {
  expect(shift("2027-01-01", -6)).toBe("2026-12-26");
  expect(shift("2028-02-28", 1)).toBe("2028-02-29");
  expect(shift("2028-02-29", 1)).toBe("2028-03-01");
});
