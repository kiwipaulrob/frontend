import {
  dateAddedFact,
  dateAddedLabel,
  dateAddedTooltip,
} from "@/helpers/dateAdded";
import { describe, expect, it } from "vitest";
import { playlist as makePlaylist } from "../../tests/fixtures/playlist";

const ADDED_AT = "2026-12-17T06:42:29+00:00";

describe("dateAddedLabel", () => {
  it("formats the date added as a short local date", () => {
    const item = makePlaylist({ date_added: ADDED_AT });
    expect(dateAddedLabel(item, "en-GB")).toBe("17 Dec 2026");
  });

  it("is undefined when the item carries no date", () => {
    expect(dateAddedLabel(makePlaylist(), "en-GB")).toBeUndefined();
    expect(
      dateAddedLabel(makePlaylist({ date_added: "not-a-date" }), "en-GB"),
    ).toBeUndefined();
  });
});

describe("dateAddedFact", () => {
  it("labels the date added", () => {
    const item = makePlaylist({ date_added: ADDED_AT });
    expect(dateAddedFact(item, "Added", "en-GB")).toBe("Added 17 Dec 2026");
  });

  it("is undefined without a date", () => {
    expect(dateAddedFact(makePlaylist(), "Added", "en-GB")).toBeUndefined();
  });
});

describe("dateAddedTooltip", () => {
  it("carries the full date and time", () => {
    const item = makePlaylist({ date_added: ADDED_AT });
    expect(dateAddedTooltip(item, "Added", "en-GB")).toContain(
      "Thursday, 17 December 2026",
    );
  });

  it("is undefined without a date", () => {
    expect(dateAddedTooltip(makePlaylist(), "Added", "en-GB")).toBeUndefined();
  });
});
