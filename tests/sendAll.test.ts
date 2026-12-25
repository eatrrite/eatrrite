import { expect, spyOn, test } from "bun:test";
import { sendAll } from "@/utils/sendAll";

test("one message failing does not stop the others, and is logged", async () => {
  const log = spyOn(console, "error").mockImplementation(() => {});
  const sent: string[] = [];
  const send = async (name: string) => {
    sent.push(name);
    return true;
  };

  await sendAll([send("email"), Promise.reject(new Error("template broke")), send("whatsapp")]);

  expect(sent).toEqual(["email", "whatsapp"]);
  expect(log).toHaveBeenCalledTimes(1);
  log.mockRestore();
});
