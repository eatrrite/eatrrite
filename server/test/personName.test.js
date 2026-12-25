import { expect, test } from "bun:test";
import { findLeadByName, fullerName, isSamePerson } from "../utils/personName";

const farhanAhmed = { id: "1", name: "Farhan Ahmed" };
const farhanKhan = { id: "2", name: "Farhan Khan" };

test("a half name and a full name are the same person, whatever the capitals and spaces", () => {
  expect(isSamePerson("Farhan", "Farhan Ahmed")).toBe(true);
  expect(isSamePerson("  farhan   AHMED ", "Farhan Ahmed")).toBe(true);
});

test("a title at the start does not make another person", () => {
  expect(isSamePerson("Farhan", "Syed Farhan")).toBe(true);
  expect(isSamePerson("Farhan Ahmed", "Syed Farhan Ahmed")).toBe(true);
  expect(isSamePerson("Md. Farhan", "Mohammed Farhan")).toBe(true);
  expect(isSamePerson("Syed Farhan", "Syed Ayesha")).toBe(false);
  expect(isSamePerson("Syed", "Syed Farhan")).toBe(false);
  expect(fullerName("Farhan", "Syed Farhan")).toBe("Syed Farhan");
});

test("family members on one number are different people", () => {
  expect(isSamePerson("Farhan Ahmed", "Ayesha Ahmed")).toBe(false);
  expect(isSamePerson("Rahul Patil", "Asha Rahul Patil")).toBe(false);
  expect(isSamePerson("Far", "Farhan")).toBe(false);
  expect(isSamePerson("", "Farhan")).toBe(false);
});

test("the fuller name is kept", () => {
  expect(fullerName("Farhan", "Farhan Ahmed")).toBe("Farhan Ahmed");
  expect(fullerName("Farhan Ahmed", "farhan")).toBe("Farhan Ahmed");
});

test("the exact name wins, and a half name that fits two leads fits none", () => {
  expect(findLeadByName([farhanAhmed], "Farhan")).toBe(farhanAhmed);
  expect(findLeadByName([farhanAhmed, farhanKhan], "farhan khan")).toBe(farhanKhan);
  expect(findLeadByName([farhanAhmed, farhanKhan], "Farhan")).toBe(null);
  expect(findLeadByName([], "Farhan")).toBe(null);
});
