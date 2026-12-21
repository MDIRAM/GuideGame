import { test, expect } from "@playwright/test";
test("Guest slots, tracker and partial daily progress", async ({ page: p }) => {
  await p.goto("/#/royal/0");
  await p.getByRole("button", { name: "Confidant Tracker" }).click();
  await p.getByLabel("Ann rank", { exact: true }).selectOption("9");
  await p.getByLabel("Ann romance").selectOption("date");
  const slots = p.locator("#step-0 .slot-name input");
  await slots.first().check();
  await slots.last().check();
  await expect(p.locator("#step-0 .tick")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await slots.first().uncheck();
  for (const n of ["2", "1"]) {
    await p.goto("/#/");
    await p.getByLabel("Playthrough", { exact: true }).selectOption(n);
    await p.goto("/#/royal/0");
    await expect(slots.last()).toBeChecked({ checked: n === "1" });
    await expect(slots.first()).not.toBeChecked();
  }
  await p.reload();
  await p.getByRole("button", { name: "Confidant Tracker" }).click();
  await expect(p.getByLabel("Ann romance")).toHaveValue("date");
});
test("Guest guide tools and starter library", async ({ page: p }) => {
  await p.goto("/");
  await expect(p.locator(".moregrid article")).toHaveCount(7);
  await p.goto("/#/wright/0");
  await p.getByRole("button", { name: "Court Record", exact: true }).click();
  await expect(p.locator(".kit .tray")).toContainText("Blackout Record");
  await p.getByRole("button", { name: "Kesaksian", exact: true }).click();
  await p.locator(".kit .tray select").selectOption("1");
  await p.locator(".kit .tray summary").first().click();
  await expect(p.locator(".kit .tray")).toContainText("Cindy");
  await p.goto("/#/extra/golden");
  await expect(p.locator(".starter h1")).toContainText("Persona 4 Golden");
});
