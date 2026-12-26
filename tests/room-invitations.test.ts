import { describe, expect, it } from "vitest";
import {
  inviteLink,
  inviteFromHash,
  displayRoomCode,
} from "../src/online-room";

describe("private room invitations", () => {
  const code = "AB1234CD5678";
  it("builds a public link without account or address-bar secrets", () => {
    const url = inviteLink(
      "https://private:pass@board.example/sub/?ref=hidden#deck",
      code,
    );
    expect(url).toBe("https://board.example/sub/#join=AB1234CD5678");
    expect(inviteFromHash(new URL(url).hash)).toBe(code);
    expect(displayRoomCode(code)).toBe("AB12-34CD-5678");
    expect(inviteFromHash("#join=ab12-34cd-5678")).toBe(code);
  });
  it("ignores other anchors, malformed codes and extra parameters", () => {
    for (const fragment of [
      "",
      "#main-content",
      "#mission-setup",
      "#join=",
      "#join=????",
      "#join=" + code + "&token=other",
      "#join=1234567890123",
      "#join=123X56789012",
      "#join=" + code + "/",
    ])
      expect(inviteFromHash(fragment)).toBe("");
  });
  it("never places a private seat token or a non-web URL in an invite", () => {
    expect(inviteLink("https://board.example/", "a".repeat(64))).toBe("");
    expect(inviteLink("file:///private", code)).toBe("");
  });
});
