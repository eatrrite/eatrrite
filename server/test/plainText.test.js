import { expect, test } from "bun:test";
import { button, detailsCard } from "../messages/email/parts";
import { plainText } from "../messages/email/plainText";

test("keeps the words and drops the tags, styles and hidden preheader", () => {
  const html = `<html><head><style>.a{color:red}</style></head><body><div style="display:none">hidden</div><h1>Booked</h1><p>Hi&nbsp;Asha<br>See you</p></body></html>`;
  expect(plainText(html)).toBe("Booked\nHi Asha\nSee you");
});

test("puts each detail row on its own line", () => {
  const text = plainText(detailsCard([["Program", "Weight Loss"], ["Time", "11:30 AM IST"]]));
  expect(text).toBe("Program Weight Loss\nTime 11:30 AM IST");
});

test("shows escaped characters as typed", () => {
  expect(plainText(detailsCard([["Name", `Asha & "Ravi" O'Neil <3`]]))).toBe(`Name Asha & "Ravi" O'Neil <3`);
});

test("writes the button's address out", () => {
  expect(plainText(button("https://www.eatrrite.com/book", "Book"))).toContain("https://www.eatrrite.com/book");
});
