import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.goto("/role-fit")
})

test("empty input cannot be submitted", async ({ page }) => {
  await expect(page.getByRole("textbox", { name: "Job description", exact: true })).toHaveValue("")
  await expect(page.getByRole("button", { name: "Analyze role fit" })).toBeDisabled()
  await expect(page.getByRole("heading", { name: "Job description summary" })).toHaveCount(0)
})

test("over-limit input is preserved and shows an error", async ({ page }) => {
  const description = "x".repeat(6001)
  await page.getByRole("textbox", { name: "Job description", exact: true }).fill(description)
  await expect(page.getByRole("textbox", { name: "Job description", exact: true })).toHaveValue(description)
  await expect(page.getByText("6,001 / 6,000 characters")).toBeVisible()
  await expect(page.getByRole("alert").filter({ hasText: "This description is" })).toContainText("Shorten it to 6,000 characters or fewer")
  await expect(page.getByRole("button", { name: "Analyze role fit" })).toBeDisabled()
})

test("a chef role does not report a confirmed mismatch", async ({ page }) => {
  await page.getByRole("textbox", { name: "Job description", exact: true }).fill("Chef needed to prepare seasonal menus, supervise kitchen staff and manage food preparation.")
  await page.getByRole("button", { name: "Analyze role fit" }).click()
  await expect(page.getByText(/I couldn’t identify technical requirements/)).toBeVisible()
  await expect(page.getByRole("button", { name: "Download Markdown" })).toHaveCount(0)
})

test("a software role displays evidence and gaps", async ({ page }) => {
  await page.getByRole("textbox", { name: "Job description", exact: true }).fill("Software engineer. Required: React, TypeScript, Node.js and PostgreSQL. Kubernetes is a nice to have.")
  await page.getByRole("button", { name: "Analyze role fit" }).click()
  await expect(page.getByRole("heading", { name: "Job description summary" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Evidence coverage" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Requirement evidence" })).toBeVisible()
  const kubernetes = page.locator(".fit-row").filter({ hasText: "Kubernetes" })
  await expect(kubernetes).toContainText("No published supporting evidence found")
  await expect(page.locator(".fit-evidence").first()).toBeVisible()
  await expect(page.getByRole("button", { name: "Download Markdown" })).toBeVisible()
})
