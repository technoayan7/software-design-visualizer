import { describe, expect, it } from "vitest";
import { CARD_WAYS, SUPPORT, upiUrl } from "./support";

describe("support", () => {
  it("writes a UPI link that payment apps can read", () => {
    const account = { id: "someone@bank", name: "Some One" };
    expect(upiUrl(account, 100)).toBe("upi://pay?pa=someone@bank&pn=Some%20One&cu=INR&am=100.00");
    expect(upiUrl(account)).toBe("upi://pay?pa=someone@bank&pn=Some%20One&cu=INR");
  });

  // A typing mistake here would send money to somebody else, or nowhere.
  it("has addresses of the right form, or none", () => {
    if (SUPPORT.upi) {
      expect(SUPPORT.upi.id).toMatch(/^[a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9]+$/);
      expect(SUPPORT.upi.name.trim()).not.toBe("");
    }
    for (const { url } of CARD_WAYS) expect(url).toMatch(/^https:\/\/(buymeacoffee\.com|github\.com\/sponsors)\/[\w.-]+$/);
  });
});
