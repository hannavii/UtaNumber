import test from "node:test";
import assert from "node:assert/strict";
import { access } from "../app/access.ts";
import { describe, plan, rank } from "../app/identify.ts";
test("private hosting denies missing, weak or incorrect credentials", () => {
  process.env.UTA_PRIVATE = "1";
  const req = new Request("http://localhost/");
  delete process.env.UTA_PASSWORD;
  assert.equal(access(req).status, 503);
  process.env.UTA_PASSWORD = "invalid";
  assert.equal(access(req).status, 503);
  process.env.UTA_PASSWORD = "a".repeat(32);
  assert.equal(access(req).status, 401);
  const headers = {
    authorization:
      "Basic " +
      Buffer.from("uta:" + process.env.UTA_PASSWORD).toString("base64"),
  };
  assert.equal(access(new Request(req, { headers })), null);
});
test("readings and accents are suggestions; no match yields no scored result", () => {
  assert(describe("サンプル").reading);
  assert.equal(describe("0123").reading, "");
  const candidates = [{ id: "1", artist: "A", title: "スーパー" }];
  assert.equal(rank(candidates, plan("스파", "발음"), false, true)[0]?.id, "1");
  assert.deepEqual(rank(candidates, ["あいう"], false, true), []);
});
