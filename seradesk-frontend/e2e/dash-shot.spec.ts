import { request, test } from "@playwright/test";
const API = "http://localhost:8086";
const T = `dash-${Date.now()}`;
const PW = "Password123!";
test("dashboard shot", async ({ page }) => {
  const api = await request.newContext({ baseURL: API });
  const h = { "x-tenant-id": T, "Content-Type": "application/json" };
  const boot = await (await api.post("/api/v2/identity/auth/bootstrap", { headers: h, data: { displayName: "Admin", email: `a@${T}.et`, password: PW } })).json();
  const tok = (await (await api.post("/api/v2/identity/auth/login", { headers: h, data: { email: `a@${T}.et`, password: PW } })).json()).token;
  const a = { ...h, Authorization: `Bearer ${tok}` };
  const org = await (await api.post("/api/v2/identity/organizations", { headers: a, data: { name: "Org" } })).json();
  const dept = await (await api.post("/api/v2/identity/departments", { headers: a, data: { organizationId: org.id, name: "Operations" } })).json();
  const pos = await (await api.post("/api/v2/identity/positions", { headers: a, data: { departmentId: dept.id, title: "Operations Director" } })).json();
  const asg = await (await api.post(`/api/v2/identity/employees/${boot.employeeId}/assignments`, { headers: a, data: { positionId: pos.id } })).json();
  await api.post("/api/v2/letters", { headers: { ...a, "x-current-position-id": asg.id }, data: { letterType: "INTERNAL", subject: "Quarterly budget review", body: "..." } });
  await api.post("/api/v2/letters", { headers: { ...a, "x-current-position-id": asg.id }, data: { letterType: "EXTERNAL", subject: "Vendor contract renewal", body: "..." } });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  await page.getByLabel("Workspace (tenant)").fill(T);
  await page.getByLabel("Email").fill(`a@${T}.et`);
  await page.getByLabel("Password").fill(PW);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: /Operations Director/ }).click();
  await page.waitForURL(/letters/);
  await page.goto("/");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "shots/05-dashboard.png" });
});
