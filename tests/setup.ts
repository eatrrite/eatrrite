import { mock } from "bun:test";

// "server-only" exists only inside the Next.js build, so tests replace it with nothing.
mock.module("server-only", () => ({}));
