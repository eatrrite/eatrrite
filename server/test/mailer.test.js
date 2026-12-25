import { afterEach, expect, spyOn, test } from "bun:test";

import { sendMail } from "../lib/mailer";

const EMAIL = { label: "test", to: "asha@example.com", subject: "Hello", html: "<p>Hello Asha</p>" };

let fetchSpy;
let errorSpy;

function answerWith(response) {
  fetchSpy = spyOn(globalThis, "fetch").mockImplementation(async () => response);
  errorSpy = spyOn(console, "error").mockImplementation(() => {});
  process.env.EMAIL_SECRET = "test-secret";
}

afterEach(() => {
  fetchSpy?.mockRestore();
  errorSpy?.mockRestore();
  delete process.env.EMAIL_SECRET;
});

test("an email goes to the website's route with the secret, a text copy and the logo", async () => {
  answerWith(Response.json({ sent: true }));
  expect(await sendMail(EMAIL)).toBe(true);

  const [url, request] = fetchSpy.mock.calls[0];
  const body = JSON.parse(request.body);
  expect(url).toEndWith("/api/send-email");
  expect(request.headers.Authorization).toBe("Bearer test-secret");
  expect(body.text).toBe("Hello Asha");
  expect(body.logo.base64.length).toBeGreaterThan(100);
});

test("a refused email returns false and logs no address", async () => {
  answerWith(Response.json({ error: "Gmail refused it (EAUTH)" }, { status: 502 }));
  expect(await sendMail(EMAIL)).toBe(false);
  expect(errorSpy.mock.calls[0][0]).toContain("EAUTH");
  expect(errorSpy.mock.calls[0][0]).not.toContain("asha@example.com");
});

test("nothing is sent without the secret", async () => {
  answerWith(Response.json({ sent: true }));
  delete process.env.EMAIL_SECRET;
  expect(await sendMail(EMAIL)).toBe(false);
  expect(fetchSpy).not.toHaveBeenCalled();
});
