import { expect, test } from "bun:test";
import { checkName, findLeadByName } from "../utils/checkName";

const farhanAhmed = { id: "1", name: "Farhan Ahmed" };
const ayeshaAhmed = { id: "2", name: "Ayesha Ahmed" };

test("names that share any word match, whatever the order, capitals and spaces", () => {
  expect(checkName("Farhan Ahmed", "Syed Farhan")).toBe(true);
  expect(checkName("Farhan", "  syed   FARHAN ")).toBe(true);
  expect(checkName("Ahmed", "Farhan Ahmed")).toBe(true);
});

test("names without a shared word do not match", () => {
  expect(checkName("Farhan Ahmed", "Ayesha Khan")).toBe(false);
  expect(checkName("Far", "Farhan")).toBe(false);
  expect(checkName("Farhan A", "Priya A.")).toBe(false);
});

test("the closest lead wins, and no match gives none", () => {
  expect(findLeadByName([farhanAhmed, ayeshaAhmed], "ayesha ahmed")).toBe(ayeshaAhmed);
  expect(findLeadByName([farhanAhmed, ayeshaAhmed], "Syed Ayesha Ahmed")).toBe(ayeshaAhmed);
  expect(findLeadByName([farhanAhmed, ayeshaAhmed], "Ahmed")).toBe(farhanAhmed);
  expect(findLeadByName([farhanAhmed], "Priya Shah")).toBe(null);
  expect(findLeadByName([], "Farhan")).toBe(null);
});
