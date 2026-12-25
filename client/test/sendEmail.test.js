import { beforeEach, expect, mock, test } from "bun:test";

const sendMail = mock(async () => {});
mock.module("nodemailer", () => ({ default: { createTransport: () => ({ sendMail }) } }));

const { POST } = await import("@/app/api/send-email/route");

const EMAIL = { to: "asha@example.com", subject: "Hello", html: "<p>Hello</p>", text: "Hello", logo: { cid: "logo", base64: "aGk=" } };

function post(body, secret = "test-secret") {
  return POST(
    new Request("http://localhost/api/send-email", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}` },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  sendMail.mockClear();
  Object.assign(process.env, { EMAIL_SECRET: "test-secret", SMTP_HOST: "smtp.test", SMTP_USER: "from@example.com", SMTP_PASS: "test" });
});

test("a complete email with the right secret is sent", async () => {
  expect((await post(EMAIL)).status).toBe(200);
  expect(sendMail).toHaveBeenCalledTimes(1);
});

test("a wrong secret or an incomplete email sends nothing", async () => {
  expect((await post(EMAIL, "wrong")).status).toBe(403);
  expect((await post({ ...EMAIL, to: "" })).status).toBe(400);
  // An object could make the mail library read a file
  expect((await post({ ...EMAIL, html: { path: "/etc/hosts" } })).status).toBe(400);
  expect(sendMail).not.toHaveBeenCalled();
});

test("without a secret on the host the route stays closed", async () => {
  delete process.env.EMAIL_SECRET;
  expect((await post(EMAIL, "undefined")).status).toBe(503);
  expect(sendMail).not.toHaveBeenCalled();
});
