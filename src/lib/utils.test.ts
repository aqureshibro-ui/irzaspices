import { describe, expect, it } from "vitest";
import { cn, formatPrice, isSlug, whatsappLink } from "./utils";

describe("cn", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-sm", "text-lg", "font-bold")).toBe("text-lg font-bold");
  });

  it("keeps conditional classes", () => {
    expect(cn("base", false && "hidden", "extra")).toBe("base extra");
  });
});

describe("formatPrice", () => {
  it("formats integer PKR amounts", () => {
    expect(formatPrice(1250)).toBe("Rs. 1,250");
    expect(formatPrice(0)).toBe("Rs. 0");
    expect(formatPrice(1180)).toBe("Rs. 1,180");
  });

  it("uses grouping for large amounts", () => {
    expect(formatPrice(25000)).toBe("Rs. 25,000");
  });
});

describe("whatsappLink", () => {
  it("strips non-digits and URL-encodes the message", () => {
    const link = whatsappLink("+92 300 01234567", "Hello & welcome!");
    expect(link).toBe(
      "https://wa.me/9230001234567?text=Hello%20%26%20welcome!"
    );
  });
});

describe("isSlug", () => {
  it("accepts lowercase hyphenated slugs", () => {
    expect(isSlug("black-pepper")).toBe(true);
    expect(isSlug("turmeric-powder")).toBe(true);
    expect(isSlug("a")).toBe(true);
  });

  it("rejects invalid slugs", () => {
    expect(isSlug("Black-Pepper")).toBe(false);
    expect(isSlug("pepper ")).toBe(false);
    expect(isSlug("-pepper")).toBe(false);
    expect(isSlug("pepper--flake")).toBe(false);
    expect(isSlug("")).toBe(false);
  });
});
