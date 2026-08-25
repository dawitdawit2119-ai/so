/** Captures visual snapshots of key screens for design review. Not a test gate. */
import { request, test, type Page } from "@playwright/test";

const API = "http://localhost:8086";
const TENANT = `shot-${Date.now()}`;
const PASSWORD = "Password123!";
const EMAIL = `admin-${TENANT}@t.et`;

test("capture screens", async ({ page }) => {
  const api = await request.newContext({ baseURL: API });
  const headers = { "x-tenant-id": TENANT, "Content-Type": "application/json" };
  const bootstrap = await api.post("/api/v2/identity/auth/bootstrap", {
    headers,
    data: { displayName: "Shot Admin", email: EMAIL, password: PASSWORD },
  });
  const adminEmployeeId = (await bootstrap.json()).employeeId as string;
  const token = (
    await (
      await api.post("/api/v2/identity/auth/login", {
        headers,
        data: { email: EMAIL, password: PASSWORD },
      })
    ).json()
  ).token as string;
  const authed = { ...headers, Authorization: `Bearer ${token}` };
  const post = async (path: string, data: unknown) =>
    (await api.post(path, { headers: authed, data })).json();
  const org = await post("/api/v2/identity/organizations", { name: "Shot Org" });
  const dept = await post("/api/v2/identity/departments", {
    organizationId: org.id,
    name: "Operations",
    attributes: { referenceNumberPrefix: "OPS" },
  });
  const pos = await post("/api/v2/identity/positions", {
    departmentId: dept.id,
    title: "Operations Director",
  });
  await post(`/api/v2/identity/employees/${adminEmployeeId}/assignments`, { positionId: pos.id });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  await page.screenshot({ path: "shots/01-login.png" });

  await page.getByLabel("Workspace (tenant)").fill(TENANT);
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("heading", { name: "Choose how you act" }).waitFor();
  await page.screenshot({ path: "shots/02-select-position.png" });

  await page.getByRole("button", { name: /Operations Director/ }).click();
  await page.waitForURL(/letters/);
  await post; // structure ready
  await page.getByRole("button", { name: /New letter/ }).click();
  await page.getByLabel("Subject").fill("Quarterly budget review");
  await page.getByLabel("Body").fill("Dear all,\n\nPlease find the review attached.");
  await page.getByRole("button", { name: "Create draft" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "shots/03-letters.png" });

  await page.getByRole("link", { name: "Quarterly budget review" }).click();
  await page.waitForURL(/letters\/[0-9a-f-]{36}/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: "shots/04-letter-detail.png" });

  await page.goto("/");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "shots/05-dashboard.png" });

  for (const [route, name] of [
    ["/approvals", "06-approvals"],
    ["/inbox", "07-inbox"],
    ["/identity", "08-identity"],
    ["/delegations", "09-delegations"],
    ["/templates", "10-templates"],
    ["/notifications", "11-notifications"],
    ["/insights", "12-insights"],
    ["/directory", "13-directory"],
    ["/people", "14-people"],
    ["/roles", "15-roles"],
    ["/security", "16-security"],
    ["/settings/fields", "17-fields"],
    ["/verify", "18-verify"],
    ["/activity", "19-activity"],
  ] as const) {
    await page.goto(route);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/${name}.png` });
  }
});
