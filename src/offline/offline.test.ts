import { describe, expect, it } from "vitest";

const texts = import.meta.glob<string>(["./offline.ts", "./sw.js"], { query: "?raw", import: "default", eager: true });
const [page, worker] = [texts["./offline.ts"], texts["./sw.js"]];

describe("offline", () => {
  it("uses the same names on both sides", () => {
    const names = (text: string) => Object.fromEntries([...text.matchAll(/const (CACHE|LIST|ALL) = "([^"]+)"/g)].map((m) => [m[1], m[2]]));
    expect(names(page)).toEqual({ CACHE: "site", LIST: "/offline.json", ALL: "/offline-all" });
    expect(names(worker)).toEqual(names(page));
    expect(worker.match(/__VERSION__/g)).toHaveLength(1);
  });
});
