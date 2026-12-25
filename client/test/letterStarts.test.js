import { expect, test } from "bun:test";
import { letterStarts } from "@/utils/shared/letterStarts";

test("each word starts after the words and spaces before it", () => {
  expect(letterStarts(["Eat", "well", "today"], 0)).toEqual([0, 4, 9]);
  expect(letterStarts(["Eat", "well"], 10)).toEqual([10, 14]);
  expect(letterStarts([], 5)).toEqual([]);
});
