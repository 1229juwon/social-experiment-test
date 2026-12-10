import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FixedWindowRateLimiter, getClientIp } from "@/lib/rateLimit";

describe("FixedWindowRateLimiter", () => {
  it("한도까지 허용하고, 넘으면 남은 시간을 알려 준다", () => {
    let now = 0;
    const limiter = new FixedWindowRateLimiter(2, 60_000, () => now);
    assert.deepEqual(limiter.check("a"), { allowed: true, remaining: 1 });
    assert.deepEqual(limiter.check("a"), { allowed: true, remaining: 0 });
    now = 15_000;
    assert.deepEqual(limiter.check("a"), { allowed: false, retryAfterSeconds: 45 });
  });

  it("윈도가 지나면 다시 허용한다", () => {
    let now = 0;
    const limiter = new FixedWindowRateLimiter(1, 60_000, () => now);
    limiter.check("a");
    assert.equal(limiter.check("a").allowed, false);
    now = 60_000;
    assert.equal(limiter.check("a").allowed, true);
  });

  it("키(IP)마다 따로 센다", () => {
    const limiter = new FixedWindowRateLimiter(1, 60_000, () => 0);
    assert.equal(limiter.check("a").allowed, true);
    assert.equal(limiter.check("b").allowed, true);
    assert.equal(limiter.check("a").allowed, false);
  });

  it("한도가 0이면 제한하지 않는다", () => {
    const limiter = new FixedWindowRateLimiter(0, 60_000, () => 0);
    for (let i = 0; i < 100; i++) assert.equal(limiter.check("a").allowed, true);
  });
});

describe("getClientIp", () => {
  it("x-forwarded-for의 첫 번째 주소를 쓴다", () => {
    const request = new Request("http://localhost", { headers: { "x-forwarded-for": "203.0.113.1, 10.0.0.1" } });
    assert.equal(getClientIp(request), "203.0.113.1");
  });

  it("x-real-ip로 대신하고, 둘 다 없으면 공용 키를 쓴다", () => {
    assert.equal(getClientIp(new Request("http://localhost", { headers: { "x-real-ip": "198.51.100.7" } })), "198.51.100.7");
    assert.equal(getClientIp(new Request("http://localhost")), "unknown");
  });
});
