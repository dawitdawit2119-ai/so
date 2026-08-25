/**
 * Full-stack browser journey against the running backend (8086) + frontend
 * (3000): bootstrap a fresh tenant via API, then drive the real UI through
 * login → position selection → letter drafting/editing → approval →
 * dispatch → inbox acceptance → notifications → template design.
 */
import { expect, request, test, type APIRequestContext, type Page } from "@playwright/test";

const API = "http://localhost:8086";
const TENANT = `e2e-${Date.now()}`;
const PASSWORD = "Password123!";

const users = {
  admin: { email: `admin-${TENANT}@t.et`, label: "Admin Office" },
  director: { email: `director-${TENANT}@t.et`, label: "E2E Director" },
  expert: { email: `expert-${TENANT}@t.et`, label: "E2E Expert" },
};

let expertPositionId = "";
let letterUrl = "";

async function apiClient(): Promise<APIRequestContext> {
  return request.newContext({ baseURL: API });
}

test.beforeAll(async () => {
  const api = await apiClient();
  const headers = { "x-tenant-id": TENANT, "Content-Type": "application/json" };

  const bootstrap = await api.post("/api/v2/identity/auth/bootstrap", {
    headers,
    data: { displayName: "E2E Admin", email: users.admin.email, password: PASSWORD },
  });
  expect(bootstrap.ok()).toBeTruthy();
  const adminEmployeeId = (await bootstrap.json()).employeeId as string;

  const login = await api.post("/api/v2/identity/auth/login", {
    headers,
    data: { email: users.admin.email, password: PASSWORD },
  });
  const token = (await login.json()).token as string;
  const authed = { ...headers, Authorization: `Bearer ${token}` };

  const post = async (path: string, data: unknown) => {
    const response = await api.post(path, { headers: authed, data });
    expect(response.ok(), `${path} -> ${response.status()}`).toBeTruthy();
    return response.json();
  };

  const org = await post("/api/v2/identity/organizations", { name: "E2E Org" });
  const dept = await post("/api/v2/identity/departments", {
    organizationId: org.id,
    name: "E2E Department",
    attributes: { referenceNumberPrefix: "E2E" },
  });
  const adminPos = await post("/api/v2/identity/positions", {
    departmentId: dept.id,
    title: users.admin.label,
  });
  const director = await post("/api/v2/identity/positions", {
    departmentId: dept.id,
    title: users.director.label,
  });
  const expert = await post("/api/v2/identity/positions", {
    departmentId: dept.id,
    reportsToPositionId: director.id,
    title: users.expert.label,
  });
  expertPositionId = expert.id;

  const directorEmp = await post("/api/v2/identity/employees", { displayName: "E2E Director" });
  const expertEmp = await post("/api/v2/identity/employees", { displayName: "E2E Expert" });
  await post(`/api/v2/identity/employees/${adminEmployeeId}/assignments`, { positionId: adminPos.id });
  await post(`/api/v2/identity/employees/${directorEmp.id}/assignments`, { positionId: director.id });
  await post(`/api/v2/identity/employees/${expertEmp.id}/assignments`, { positionId: expert.id });

  await post("/api/v2/identity/auth/register", {
    employeeId: directorEmp.id,
    email: users.director.email,
    password: PASSWORD,
  });
  await post("/api/v2/identity/auth/register", {
    employeeId: expertEmp.id,
    email: users.expert.email,
    password: PASSWORD,
  });

  const role = await post("/api/v2/identity/roles", {
    name: "E2E Records Officer",
    permissions: ["letters.dispatch"],
  });
  await post(`/api/v2/identity/roles/${role.id}/assignments`, {
    subjectType: "POSITION",
    subjectId: director.id,
  });

  await api.dispose();
});

async function login(page: Page, email: string, positionLabel: string) {
  await page.goto("/login");
  await page.getByLabel("Workspace (tenant)").fill(TENANT);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Choose how you act" })).toBeVisible();
  await page.getByRole("button", { name: new RegExp(positionLabel) }).click();
  await expect(page).toHaveURL(/\/letters/);
}

test.describe.configure({ mode: "serial" });

test("expert drafts, edits, and submits a letter", async ({ page }) => {
  await login(page, users.expert.email, users.expert.label);

  await page.getByRole("button", { name: /New letter/ }).click();
  await page.getByLabel("Subject").fill("E2E Budget Request");
  await page.getByLabel("Body").fill("Initial body.");
  await page.getByRole("button", { name: "Create draft" }).click();

  await page.getByRole("link", { name: "E2E Budget Request" }).click();
  await expect(page).toHaveURL(/\/letters\/[0-9a-f-]{36}/);
  letterUrl = page.url();
  await expect(page.getByText("DRAFT").first()).toBeVisible();

  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Body").fill("Revised body for approval.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Revised body for approval.")).toBeVisible();

  await page.getByRole("button", { name: /Submit for approval/ }).click();
  await expect(page.getByText("SUBMITTED").first()).toBeVisible();
});

test("director approves from the queue and dispatches with a reference number", async ({ page }) => {
  await login(page, users.director.email, users.director.label);

  await page.goto("/approvals");
  await expect(page.getByRole("link", { name: "E2E Budget Request" })).toBeVisible();
  await page.getByRole("button", { name: "Approve" }).first().click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Nothing is waiting on you")).toBeVisible();

  await page.goto(letterUrl);
  await expect(page.getByText("APPROVED").first()).toBeVisible();
  await page.getByRole("button", { name: "Dispatch" }).click();
  // Scope to the recipients picker — the CC picker renders the same position
  // buttons and can finish loading first, which would mis-route the letter.
  const recipientsSection = page
    .locator("div")
    .filter({ has: page.getByText("Recipients (for action)") })
    .last();
  await recipientsSection.getByRole("button", { name: users.expert.label }).click();
  await expect(recipientsSection.getByText(/Selected:.*E2E Expert/)).toBeVisible();
  await page.getByRole("button", { name: "Dispatch with reference number" }).click();
  await expect(page.getByText(/E2E\/\d{4}\/\d{4}/).first()).toBeVisible();
});

test("expert receives the letter in the inbox and accepts it", async ({ page }) => {
  await login(page, users.expert.email, users.expert.label);

  await page.goto("/inbox");
  await expect(page.getByRole("link", { name: "E2E Budget Request" })).toBeVisible();
  await page.getByRole("button", { name: "Accept" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("ACCEPTED", { exact: true })).toBeVisible();
});

test("notifications arrive from the event stream", async ({ page }) => {
  await login(page, users.expert.email, users.expert.label);

  await expect(async () => {
    await page.goto("/notifications");
    await expect(page.getByText(/letters\./).first()).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
});

test("admin designs a letter template on the canvas", async ({ page }) => {
  await login(page, users.admin.email, users.admin.label);

  await page.goto("/templates");
  await page.getByRole("button", { name: "New template" }).click();
  await page.getByLabel("Name").fill("E2E Letterhead");
  await page.getByRole("button", { name: "Create", exact: true }).click();

  await expect(page.locator("canvas").first()).toBeVisible();
  await page.getByRole("button", { name: /Text/ }).click();
  await page.getByRole("button", { name: /Save layout/ }).click();
  await expect(page.getByRole("button", { name: /Save layout/ })).toBeVisible();
  await expect(page.locator("text=Request failed")).toHaveCount(0);
});

test("the expanded workspace pages are functional", async ({ page }) => {
  await login(page, users.admin.email, users.admin.label);

  // Insights computes live figures from the API.
  await page.goto("/insights");
  await expect(page.getByText("Letters authored")).toBeVisible();
  await expect(page.getByText("Weekly letter volume", { exact: false })).toBeVisible();

  // Directory renders the reporting tree (expert nests under director).
  await page.goto("/directory");
  await expect(page.getByRole("link", { name: users.director.label })).toBeVisible();
  await expect(page.getByRole("link", { name: users.expert.label })).toBeVisible();

  // People directory drills into a live profile with assignments.
  await page.goto("/people");
  await page.getByRole("link", { name: /E2E Expert/ }).click();
  await expect(page).toHaveURL(/\/people\/[0-9a-f-]{36}/);
  await expect(page.getByText("Position assignments")).toBeVisible();
  await expect(page.getByRole("link", { name: users.expert.label })).toBeVisible();

  // Roles console shows the E2E role with its permission chip.
  await page.goto("/roles");
  await page.getByRole("button", { name: /E2E Records Officer/ }).click();
  await expect(page.getByText("letters.dispatch")).toBeVisible();

  // Security lists this very session as the current device.
  await page.goto("/security");
  await expect(page.getByText("THIS DEVICE")).toBeVisible();

  // Verification proves the dispatched letter is authentic.
  const letterId = letterUrl.split("/").pop()!;
  await page.goto(`/verify?id=${letterId}`);
  await expect(page.getByText("Authentic dispatched letter")).toBeVisible();
});

test("collaborators discuss a letter and the activity feed records it", async ({ page }) => {
  await login(page, users.director.email, users.director.label);

  // Post a comment on the letter.
  await page.goto(letterUrl);
  await page
    .getByPlaceholder("Write a comment for the people reviewing this letter…")
    .fill("Please double-check the budget figures.");
  await page.getByRole("button", { name: "Comment", exact: true }).click();
  await expect(page.getByText("Please double-check the budget figures.")).toBeVisible();
  await expect(
    page.locator("li", { hasText: "Please double-check the budget figures." }).getByText(
      users.director.label,
    ),
  ).toBeVisible();

  // Edit the own comment.
  await page.getByRole("button", { name: "Edit", exact: true }).last().click();
  await page.locator("textarea").first().fill("Figures confirmed — proceeding.");
  await page.getByRole("button", { name: "Save comment" }).click();
  await expect(page.getByText("Figures confirmed — proceeding.")).toBeVisible();

  // The workspace activity feed shows the business trail from the outbox.
  await page.goto("/activity");
  await expect(
    page.getByText("Letter dispatched with a reference number").first(),
  ).toBeVisible();
  await expect(page.getByText("Comment added to a letter").first()).toBeVisible();
});
