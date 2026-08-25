import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { AppLayout } from "@/layout/AppLayout";
import { PrivateRoute } from "./routes/PrivateRoute";
import { PublicRoute } from "./routes/PublicRoute";
import { PermissionProvider } from "./shared/context/PermissionContext";
import { useAuth } from "./shared/context/AuthContext";
import { WithPermission } from "./shared/hooks/useHas";
import { UnitProvider } from "./shared/context/UnitContext";
import { CookiesProvider } from "react-cookie";
import { UserManagementRedirect } from "./routes/UserManagementRedirect";
import { MainLayout } from "./routes/MainLayout";
import "./i18n";
import { SidebarProvider } from "./shared/common/ui/sidebar";
import { ExternalPortalRedirect } from "./routes/ExternalPortalRedirect";
import { ExternalPortalLayout } from "./routes/ExternalPortalLayout";
import { RootRedirect } from "./routes/RootRedirect";
import { ComplaintVerificationGuard } from "./complaints/components/ComplaintVerificationGuard";
import { NotificationProvider } from "./record-management/components/hooks/useSocket";
import AdminSetupAlert from "./layout/components/AlertShow";
import { useUnit } from "./user-management/hooks/useUnit";
import { useUser } from "./shared/context/UserContext";
import { EPositionTypeKey } from "./shared/dto/user/meDto";
import { PerformanceAppLayout } from "./performance-management/routes/PerformanceAppLayouts";
import { OKRAppLayouts } from "./OKR/routes/OKRAppLayouts";
import { dmsRoutes } from "./DMS/routes/ dms.routes";
import { setupComplaintVerificationIdleCleanup } from "./complaints/utils/complaintVerificationStorage";
import {
  useTenantConfig,
  resolveModuleConfig,
  type ModuleConfig,
} from "./layout/components/TenantConfig";
import SectorReportsPage from "./record-management/pages/User/sectorReports";

/** Redirects to home if the tenant has disabled a module. */
function ModuleGuard({ moduleKey }: { moduleKey: keyof ModuleConfig }) {
  const { config } = useTenantConfig();
  const modules = resolveModuleConfig(config);
  return modules[moduleKey] ? <Outlet /> : <Navigate to="/" replace />;
}

// Lazy-loaded pages — only fetched when the user navigates to them
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const OrganizationsPage = lazy(
  () => import("./pages/Organizations/OrganizationsPage"),
);
const OrganizationAdminsPage = lazy(
  () => import("./pages/OrganizationAdminsPage"),
);
const ActivityLogPage = lazy(() => import("./pages/ActivityLogPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const NewOrganizationPage = lazy(
  () => import("./pages/Organizations/NewOrganizationPage"),
);
const EditOrganizationPage = lazy(
  () => import("./pages/Organizations/EditOrganizationPage"),
);
const AdminRegistrationPage = lazy(
  () => import("./pages/Organizations/AdminRegistrationPage"),
);
const UserManagementPage = lazy(() => import("./pages/UserManagementPage"));
const UserPositionApprovalPage = lazy(
  () => import("./user-management/pages/UserPositionApprovalPage"),
);
const OrgAdminDashboard = lazy(() => import("./pages/OrgAdminDashboard"));
const ContentManagementPage = lazy(
  () => import("./pages/ContentManagementPage"),
);
const ForgotPassword = lazy(
  () => import("./shared/components/login/ForgotPassword"),
);
const ResetPassword = lazy(
  () => import("./shared/components/login/ResetPassword"),
);

// RouterContainer is the largest lazy boundary — splits off ALL record
// management (TinyMCE, PDF libraries, charts, sockets — none of which load on
// the initial visit).
const RouterContainer = lazy(
  () => import("./record-management/routes/RouterContainer"),
);

const SetPasswordPage = lazy(() => import("./shared/components/SetPassword"));
const ChangePasswordPage = lazy(
  () => import("./shared/components/login/ChangePassword"),
);
const ProfilePage = lazy(
  () =>
    import("@/record-management/components/common/NavigationHeader/Profile"),
);
const UpdateProfile = lazy(
  () =>
    import("./record-management/components/common/NavigationHeader/UpdateProfile"),
);
const BulkUploadPage = lazy(() => import("./pages/BulkUploadPage"));
const WebManagement = lazy(() => import("./pages/WebManagementPage"));
const RecordVerificationPage = lazy(
  () => import("./record-management/pages/recordVerificationPage"),
);
const SubmitExternalRecordFormPage = lazy(() =>
  import("./external-portal/pages/SubmitExternalRecordFormPage").then((m) => ({
    default: m.SubmitExternalRecordFormPage,
  })),
);
const PortalOutgoingPage = lazy(() =>
  import("./external-portal/pages/PortalOutgoingPage").then((m) => ({
    default: m.PortalOutgoingPage,
  })),
);
const PositionManagementPage = lazy(
  () => import("./user-management/pages/position-management"),
);
const CreatePositionPage = lazy(
  () => import("./user-management/pages/position-management/create"),
);
const EditPositionPage = lazy(
  () => import("./user-management/pages/position-management/edit"),
);
const OrganizationDetailPage = lazy(
  () => import("./pages/Organizations/OrganizationDetailPage"),
);
const PendingExternalUsers = lazy(
  () => import("./super-admin/components/externalUsers/PendingExternalUsers"),
);
const LandingPage = lazy(() => import("./layout/landingpage"));
const ViewExternalRecordPage = lazy(
  () => import("./external-portal/pages/ViewExternalRecordPage"),
);
const RegistrationStepper = lazy(
  () => import("./external-portal/components/Registration/RegistrationStepper"),
);
const ExternalAuthPage = lazy(
  () => import("./external-portal/components/Registration/ExternalAuthPage"),
);
const UploadStepsPage = lazy(
  () => import("./external-portal/pages/UploadStepsPage"),
);
const UploadedDocumentViewPage = lazy(
  () => import("./pages/UploadedDocumentViewPage"),
);
const ComplaintPage = lazy(() => import("./layout/components/Compliant"));
const FollowCompliant = lazy(
  () => import("./layout/components/FollowCompliant"),
);
const ComplaintMethodChoicePage = lazy(
  () => import("./complaints/pages/ComplaintMethodChoicePage"),
);
const ComplaintTinVerificationPage = lazy(
  () => import("./complaints/pages/ComplaintTinVerificationPage"),
);
const ComplaintCallbackPage = lazy(
  () => import("./complaints/pages/ComplaintCallbackPage"),
);
const ComplaintFormPage = lazy(
  () => import("./complaints/pages/ComplaintFormPage"),
);
const ComplaintSuccessPage = lazy(
  () => import("./complaints/pages/ComplaintSuccessPage"),
);
const KnowAs = lazy(() => import("./layout/components/KnowAs"));
const UserProfileEditPage = lazy(() => import("./pages/UserProfileEditPage"));
const ArchiveUsersPage = lazy(() => import("./pages/ArchiveUsersPage"));
const SuperAdminArchiveUsersPage = lazy(
  () => import("./pages/SuperAdminArchiveUsersPage"),
);
const ArchivedUnitsPositionsPage = lazy(
  () => import("./pages/ArchivedUnitsPositionsPage"),
);
const SuperAdminArchivedPage = lazy(
  () => import("./pages/SuperAdminArchivedPage"),
);
const MigratedDataManagementPage = lazy(
  () =>
    import("./user-management/pages/position-management/MigratedDataManagementPage"),
);
const ViewMigratedDataPage = lazy(
  () =>
    import("./user-management/components/MigratedRecords/ViewMigratedDataPage"),
);
const ConfigurationPage = lazy(() => import("./pages/ConfigurationPage"));
const SignupWithUploads = lazy(
  () => import("./external-portal/components/SignUpWithUploads"),
);
const VerificationPendingPage = lazy(
  () => import("./external-portal/pages/VerificationPendingPage"),
);
const FaydaCallbackDispatcher = lazy(
  () => import("./shared/components/FaydaCallbackDispatcher"),
);
const VerifyOtp = lazy(() => import("./external-portal/components/verifyOTP"));
const HomePage = lazy(() => import("./pages/HomePage/App"));
const TemplatePage = lazy(
  () => import("./super-admin/components/templates/components/templates"),
);
const AddSitePage = lazy(() => import("./pages/AddSitePage"));

// Performance Management
const PerformanceDashboardPage = lazy(() =>
  import("./performance-management/components/PerformanceDashboard").then(
    (m) => ({ default: m.PerformanceDashboardPage }),
  ),
);
const ServiceForm = lazy(
  () =>
    import("./performance-management/components/Service-Configuration/serviceForm"),
);
const ServicesTable = lazy(
  () =>
    import("./performance-management/components/Service-Configuration/serviceTable"),
);
const ServiceDetails = lazy(
  () =>
    import("./performance-management/components/Service-Configuration/serviceDetail"),
);
const ServiceAssignmentPage = lazy(
  () =>
    import("./performance-management/components/ServiceAssignment/ServiceAssignmentPage"),
);
const PlanTable = lazy(
  () =>
    import("./performance-management/components/Plan-Configuration/planTable"),
);
const PlanLayout = lazy(
  () => import("@/performance-management/layout/planLayout"),
);
const PlanForm = lazy(
  () =>
    import("./performance-management/components/Plan-Configuration/PlanForm"),
);
const PlanDetails = lazy(
  () =>
    import("./performance-management/components/Plan-Configuration/planDetail"),
);
const EmployeePlanListPage = lazy(
  () =>
    import("./performance-management/components/EmployeePlan/EmployeePlanListPage"),
);
const CreateEmployeePlanPage = lazy(
  () =>
    import("./performance-management/components/EmployeePlan/CreateEmployeePlanPage"),
);
const EditEmployeePlanPage = lazy(
  () =>
    import("./performance-management/components/EmployeePlan/EditEmployeePlanPage"),
);
const PlanYearList = lazy(
  () => import("./performance-management/components/PlanYear/PlanYearList"),
);
const PlanYearForm = lazy(
  () => import("./performance-management/components/PlanYear/PlanYearForm"),
);
const PlanHierarchy = lazy(
  () =>
    import("./performance-management/components/PlanHierarchy/PlanHierarchy"),
);
const DepartmentListView = lazy(() =>
  import("./performance-management/components/PlanHierarchy/DepartmentListView").then(
    (m) => ({ default: m.DepartmentListView }),
  ),
);
const EmployeePlanAssignmentsPage = lazy(
  () =>
    import("./performance-management/components/EmployeePlan/EmployeePlanAssignmentPage"),
);
const ServiceCategoryPage = lazy(() =>
  import("./performance-management/pages/ServiceCategoryPage").then((m) => ({
    default: m.ServiceCategoryPage,
  })),
);
const WeeklyPlanAssignmentsPage = lazy(
  () =>
    import("./performance-management/components/EmployeePlan/WeeklyEmployeePlanPage"),
);
const ActiveCallManagement = lazy(
  () =>
    import("./performance-management/components/Call-Management/activeCallManagement"),
);
const TeamsManagement = lazy(
  () =>
    import("./performance-management/components/Plan-Team-Memeber-Management/TeamMemeberManagement"),
);

// Queue Management
const QueuesRegistration = lazy(() =>
  import("./queue-management/components/Queues/QueuesRegistration").then(
    (m) => ({ default: m.QueuesRegistration }),
  ),
);
const ServiceCategoryViewPage = lazy(() =>
  import("./queue-management/pages/ServiceCategoryViewPage").then((m) => ({
    default: m.ServiceCategoryViewPage,
  })),
);
const ServicesViewPage = lazy(() =>
  import("./queue-management/pages/ServicesViewPage").then((m) => ({
    default: m.ServicesViewPage,
  })),
);
const SubServicesViewPage = lazy(() =>
  import("./queue-management/pages/SubServicesViewPage").then((m) => ({
    default: m.SubServicesViewPage,
  })),
);
const ServiceQueuesPage = lazy(() =>
  import("./queue-management/pages/ServiceQueuesPage").then((m) => ({
    default: m.ServiceQueuesPage,
  })),
);
const CreateQueuePage = lazy(() =>
  import("./queue-management/pages/CreateQueuePage").then((m) => ({
    default: m.CreateQueuePage,
  })),
);
const TotalQueuesPage = lazy(() =>
  import("./queue-management/pages/TotalQueuesPage").then((m) => ({
    default: m.TotalQueuesPage,
  })),
);

// OKR
const OKRDashboardPage = lazy(() =>
  import("./OKR/pages").then((m) => ({ default: m.OKRDashboardPage })),
);
const OkrDashboardV2Page = lazy(() =>
  import("./OKR/pages").then((m) => ({ default: m.OkrDashboardV2Page })),
);
const DetailTaskPage = lazy(() =>
  import("./OKR/pages").then((m) => ({ default: m.DetailTaskPage })),
);
const DetailTaskViewPage = lazy(() =>
  import("./OKR/pages").then((m) => ({ default: m.DetailTaskViewPage })),
);
const AchievementPage = lazy(() =>
  import("./OKR/pages").then((m) => ({ default: m.AchievementPage })),
);
const AdditionalTaskPage = lazy(() =>
  import("./OKR/pages").then((m) => ({ default: m.AdditionalTaskPage })),
);
const AdditionalTaskForm = lazy(() =>
  import("@/OKR/components").then((m) => ({ default: m.AdditionalTaskForm })),
);
const DetailTaskForm = lazy(() =>
  import("@/OKR/components").then((m) => ({ default: m.DetailTaskForm })),
);
const ExpectationsPage = lazy(() =>
  import("./OKR/pages/ExpectationsPage").then((m) => ({
    default: m.ExpectationsPage,
  })),
);
const EmployeeExpectationsPage = lazy(() =>
  import("./OKR/pages/EmployeeExpectationsPage").then((m) => ({
    default: m.EmployeeExpectationsPage,
  })),
);
const ObjectivePlanYearList = lazy(
  () => import("./OKR/components/ObjectivePlanYear/ObjectivePlanYearList"),
);
const ObjectivePlanYearForm = lazy(
  () => import("./OKR/components/ObjectivePlanYear/ObjectivePlanYearForm"),
);
const GoalList = lazy(() => import("./OKR/components/Goals/GoalList"));
const GoalForm = lazy(() => import("./OKR/components/Goals/GoalForm"));
const GoalDetailPage = lazy(
  () => import("./OKR/components/Goals/GoalDetailPage"),
);
const MajorTaskList = lazy(
  () => import("./OKR/components/MajorTask/MajorTaskList"),
);
const MajorTaskForm = lazy(
  () => import("./OKR/components/MajorTask/MajorTaskForm"),
);
const MajorTaskDetailPage = lazy(
  () => import("./OKR/components/MajorTask/MajorTaskDetailPage"),
);
const OkrReportList = lazy(
  () => import("./OKR/components/Reports/ReportListPage"),
);
const DirectorSignatureUpload = lazy(
  () => import("./OKR/components/DirectorSignature/DirectorSignatureUpload"),
);
const Branding = lazy(
  () => import("./user-management/web-Management/Branding/Branding"),
);

const PageLoader = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
  </div>
);

function App() {
  const { user } = useAuth();
  const userDetails = useUser();
  const { pathname } = useLocation();

  // Initialize dark mode on app mount — only if user is logged in
  useEffect(() => {
    const authToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("auth-token="));

    if (!authToken) {
      const savedTheme = localStorage.getItem("darkMode");
      if (savedTheme === "true") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return;
    }

    const savedTheme = localStorage.getItem("darkMode");

    if (savedTheme === "true") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [pathname]);

  useEffect(() => {
    return setupComplaintVerificationIdleCleanup();
  }, []);

  const organizationId =
    user?.employee && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const unitsQuery = useUnit().getList(organizationId ?? "", {
    take: 300,
    skip: 0,
  });

  const userId = userDetails?.id || "";

  const showAlert = ["/record-management", "/user-management"].includes(
    pathname,
  );

  const unitsResponse = unitsQuery.data;
  const isLoading = unitsQuery.isLoading;

  const roles = user?.roles ?? [];
  const userRoles = roles.map((role) => role.key);

  const isSuper_Admin = !userRoles.includes("super_admin");
  const unitId = unitsResponse?.data?.items?.[0]?.id;

  return (
    <NotificationProvider userId={userId}>
      <CookiesProvider>
        <PermissionProvider permissions={user?.permissions}>
          {showAlert && !isSuper_Admin && !isLoading && unitId && (
            <AdminSetupAlert unitId={unitId} />
          )}

          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route
                path="/verification_page"
                element={<VerificationPendingPage />}
              />
              <Route path="/homepage" element={<HomePage />} />

              {/* AUTH PAGES - redirect authenticated users to their dashboard */}
              <Route element={<PublicRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Route>
              <Route path="/set-password" element={<SetPasswordPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />
              <Route path="/update-profile" element={<UpdateProfile />} />
              <Route element={<ModuleGuard moduleKey="complaint" />}>
                <Route path="complaint-form" element={<ComplaintPage />} />
                <Route path="follow-complaint" element={<FollowCompliant />} />
                <Route
                  path="/complaints"
                  element={<ComplaintMethodChoicePage />}
                />
                <Route
                  path="/complaints/tin"
                  element={<ComplaintTinVerificationPage />}
                />
                <Route
                  path="/complaints/callback"
                  element={<ComplaintCallbackPage />}
                />
                <Route element={<ComplaintVerificationGuard />}>
                  <Route
                    path="/complaints/new"
                    element={<ComplaintFormPage />}
                  />
                  <Route
                    path="/complaints/success"
                    element={<ComplaintSuccessPage />}
                  />
                </Route>
              </Route>
              <Route path="about-us" element={<KnowAs />} />
              <Route path="/callback" element={<FaydaCallbackDispatcher />} />

              <Route
                path="/external-portal/callback"
                element={<FaydaCallbackDispatcher />}
              />
              <Route path="/verify-otp" element={<VerifyOtp />} />

              <Route
                path="/queues-registration"
                element={
                  <UnitProvider>
                    <QueuesRegistration />
                  </UnitProvider>
                }
              />
              <Route
                path="/queues-registration/service-categories"
                element={
                  <UnitProvider>
                    <ServiceCategoryViewPage />
                  </UnitProvider>
                }
              />
              <Route
                path="/queues-registration/service-categories/:categoryId/services"
                element={
                  <UnitProvider>
                    <ServicesViewPage />
                  </UnitProvider>
                }
              />
              <Route
                path="/queues-registration/services/:serviceId/sub-services"
                element={
                  <UnitProvider>
                    <SubServicesViewPage />
                  </UnitProvider>
                }
              />
              <Route
                path="/queues-registration/services/:serviceId/queues"
                element={
                  <UnitProvider>
                    <ServiceQueuesPage />
                  </UnitProvider>
                }
              />
              <Route
                path="/queues-registration/services/:serviceId/create-queue"
                element={
                  <UnitProvider>
                    <CreateQueuePage />
                  </UnitProvider>
                }
              />
              <Route
                path="/queues-registration/total-queues"
                element={
                  <UnitProvider>
                    <TotalQueuesPage />
                  </UnitProvider>
                }
              />

              <Route
                path="/verify-record/:id"
                element={<RecordVerificationPage />}
              />
              {/* AUTH PAGES - redirect authenticated users to their dashboard */}
              <Route element={<PublicRoute />}>
                <Route path="/sign-up" element={<SignupWithUploads />} />
                <Route
                  path="/external-portal/signup"
                  element={<ExternalAuthPage />}
                />
                <Route
                  path="/external-portal/signin"
                  element={<ExternalAuthPage />}
                />
              </Route>
              <Route
                path="/external-portal/signup/manual"
                element={<RegistrationStepper />}
              />
              <Route
                path="/external-portal/upload-documents"
                element={<UploadStepsPage />}
              />

              {/* PROTECTED ROUTES WRAPPED WITH SIDEBAR + NAVIGATION TABS */}
              <Route
                path="/*"
                element={
                  <SidebarProvider>
                    <Routes>
                      {/* External Portal */}
                      <Route
                        path="external-portal"
                        element={<ExternalPortalLayout />}
                      >
                        <Route
                          index
                          element={
                            <div className="w-full flex flex-col p-4">
                              <ExternalPortalRedirect />
                            </div>
                          }
                        />

                        <Route
                          element={
                            <PrivateRoute
                              allowedUserTypes={[
                                "external_organization",
                                "individual",
                              ]}
                            />
                          }
                        >
                          <Route path="page" element={<LandingPage />} />

                          <Route
                            path="view/:id"
                            element={<ViewExternalRecordPage />}
                          />
                          <Route path="portal-outgoing">
                            <Route index element={<PortalOutgoingPage />} />
                            <Route
                              path="submit-letter"
                              element={<SubmitExternalRecordFormPage />}
                            />
                          </Route>
                        </Route>
                      </Route>

                      {/* Record Management */}
                      <Route element={<MainLayout />}>
                        <Route
                          path="record-management/*"
                          element={
                            <div className="w-full flex flex-col p-4">
                              <RouterContainer />
                            </div>
                          }
                        />
                      </Route>

                      {/* User Management */}
                      <Route element={<AppLayout />}>
                        <Route
                          path="user-management"
                          element={
                            <div className="w-full flex flex-col p-4">
                              <UserManagementRedirect />
                            </div>
                          }
                        />
                        <Route
                          path="/user-management/archive/edit/:id"
                          element={<UserProfileEditPage />}
                        />
                        <Route
                          path="user-management/position-management"
                          element={<PositionManagementPage />}
                        />
                        <Route
                          path="user-management/migrated-records-management"
                          element={<MigratedDataManagementPage />}
                        />
                        <Route
                          path="user-management/position-management/edit/:id"
                          element={<EditPositionPage />}
                        />
                        <Route
                          path="user-management/position-management/new"
                          element={<CreatePositionPage />}
                        />

                        {/* Super Admin */}
                        <Route
                          element={
                            <PrivateRoute allowedRoles={["super_admin"]} />
                          }
                        >
                          <Route
                            path="user-management/dashboard"
                            element={<DashboardPage />}
                          />
                          <Route
                            path="user-management/organizations"
                            element={<OrganizationsPage />}
                          />
                          <Route
                            path="user-management/organizations/detail/:id"
                            element={<OrganizationDetailPage />}
                          />
                          <Route
                            path="super-admin/organizations/:id"
                            element={<OrganizationDetailPage />}
                          />
                          <Route
                            path="user-management/organizations/new"
                            element={<NewOrganizationPage />}
                          />
                          <Route
                            path="user-management/organizations/edit/:id"
                            element={<EditOrganizationPage />}
                          />
                          <Route
                            path="user-management/external_users"
                            element={<PendingExternalUsers />}
                          />
                          <Route
                            path="user-management/migrated-records-management/view/:id"
                            element={<ViewMigratedDataPage />}
                          />
                          <Route
                            path="user-management/external_users/view/:id"
                            element={<UploadedDocumentViewPage />}
                          />
                          <Route
                            path="user-management/external_users/edit/:id"
                            element={<UserProfileEditPage />}
                          />
                          <Route
                            path="user-management/organization_admins"
                            element={<OrganizationAdminsPage />}
                          />
                          <Route
                            path="user-management/add_admin"
                            element={<AdminRegistrationPage />}
                          />
                          <Route
                            path="user-management/activity_log"
                            element={<ActivityLogPage />}
                          />
                          <Route
                            path="user-management/settings"
                            element={<SettingsPage />}
                          />
                          <Route
                            path="user-management/archive-users"
                            element={<SuperAdminArchiveUsersPage />}
                          />
                          <Route
                            path="user-management/archived-organizations"
                            element={<SuperAdminArchivedPage />}
                          />
                          <Route
                            path="user-management/templates"
                            element={<TemplatePage />}
                          />
                          <Route
                            path="user-management/add-site"
                            element={<AddSitePage />}
                          />
                          <Route
                            path="/user-management/web-management/Branding/Branding/:siteId"
                            element={<Branding />}
                          />
                        </Route>

                        {/* Org Admin */}
                        <Route
                          element={
                            <PrivateRoute
                              allowedRoles={[
                                "admin",
                                "organization_admin",
                                "unit_admin",
                              ]}
                            />
                          }
                        >
                          <Route
                            path="user-management/user_management-dashboard"
                            element={<OrgAdminDashboard />}
                          />
                          <Route
                            path="user-management/user_management"
                            element={<UserManagementPage />}
                          />
                          <Route
                            path="user-management/user-position-approval"
                            element={
                              // <WithPermission
                              //   perms={["can:approvePosition"]}
                              //   fallback={<Navigate to="/" replace />}
                              // >
                                <UserPositionApprovalPage />
                                //{" "}
                              // </WithPermission>
                            }
                          />
                          <Route
                            path="user-management/content-management"
                            element={<ContentManagementPage />}
                          />
                          <Route
                            path="user-management/bulk-upload"
                            element={<BulkUploadPage />}
                          />
                          <Route
                            path="user-management/web-management/*"
                            element={<WebManagement />}
                          />
                          <Route
                            path="user-management/archives"
                            element={<ArchiveUsersPage />}
                          />
                          <Route
                            path="user-management/sector-reports"
                            element={<SectorReportsPage />}
                          />
                          <Route
                            path="user-management/archived"
                            element={<ArchivedUnitsPositionsPage />}
                          />
                          <Route
                            path="user-management/organization-settings"
                            element={<ConfigurationPage />}
                          />
                        </Route>
                      </Route>
                    </Routes>
                  </SidebarProvider>
                }
              />

              {/* Performance Management */}
              <Route element={<ModuleGuard moduleKey="performance" />}>
                <Route
                  element={
                    <UnitProvider>
                      <PerformanceAppLayout />
                    </UnitProvider>
                  }
                >
                  <Route
                    path="performance-management"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <PlanYearList />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/plan-years"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <PlanYearList />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/plan-years/new"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <PlanYearForm />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/plan-years/:id/edit"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <PlanYearForm />
                      </div>
                    }
                  />
                  <Route path="performance-management/:yearId">
                    <Route
                      path="dashboard"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <OKRDashboardPage />
                        </div>
                      }
                    />
                    <Route
                      path="plans"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanHierarchy />
                        </div>
                      }
                    />
                    <Route
                      path="plans-table/:positionId"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanTable />
                        </div>
                      }
                    />
                    <Route
                      path="plans-table/:positionId/:planId/:planFor?"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanTable />
                        </div>
                      }
                    />
                    <Route
                      path="my-plans"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanTable useMinePlans={true} />
                        </div>
                      }
                    />
                    <Route
                      path="team-member-management"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <TeamsManagement />
                        </div>
                      }
                    />
                    <Route
                      path="plan/:planId/departments"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DepartmentListView
                            positionType={EPositionTypeKey.DEPUTY}
                          />
                        </div>
                      }
                    />
                    <Route
                      path="plan/:planId/directors"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DepartmentListView
                            positionType={EPositionTypeKey.DIRECTOR}
                          />
                        </div>
                      }
                    />
                    <Route
                      path="plan/:planId/team-leaders"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DepartmentListView
                            positionType={EPositionTypeKey.TEAM_LEADER}
                          />
                        </div>
                      }
                    />
                    <Route
                      path="plans/new/:positionId/:planId"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanForm />
                        </div>
                      }
                    />
                    <Route
                      path="plans/new/:positionId"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanForm />
                        </div>
                      }
                    />
                    <Route
                      path="plan/:id"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanDetails />
                        </div>
                      }
                    />
                    <Route
                      path="plan/:id/edit"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <PlanForm />
                        </div>
                      }
                    />
                    <Route path="plans/hierarchy" element={<PlanLayout />} />
                    <Route
                      path="employee-plans"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <EmployeePlanListPage />
                        </div>
                      }
                    />
                    <Route
                      path="employee-plans/plans/:planId/:month/weekly"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <WeeklyPlanAssignmentsPage />
                        </div>
                      }
                    />
                    <Route
                      path="employee-plans/create"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <CreateEmployeePlanPage />
                        </div>
                      }
                    />
                    <Route
                      path="employee-plans/plans/:planId/:month"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <EmployeePlanAssignmentsPage />
                        </div>
                      }
                    />
                    <Route
                      path="employee-plans/plans/:planId/"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <EmployeePlanAssignmentsPage />
                        </div>
                      }
                    />
                    <Route
                      path="employee-plans/edit/:id"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <EditEmployeePlanPage />
                        </div>
                      }
                    />
                  </Route>
                  <Route
                    path="performance-management/services"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ServicesTable />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/services/new"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ServiceForm />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/service-categories"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ServiceCategoryPage />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/services/:id"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ServiceDetails />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/services/:id/edit"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ServiceForm />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/service-assignment"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ServiceAssignmentPage />
                      </div>
                    }
                  />
                  <Route
                    path="performance-management/active-call-management"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ActiveCallManagement />
                      </div>
                    }
                  />
                </Route>
              </Route>
              {/* end ModuleGuard performance */}

              <Route element={<ModuleGuard moduleKey="dms" />}>
                {dmsRoutes()}
              </Route>

              {/* OKR / Objective Management */}
              <Route element={<ModuleGuard moduleKey="objective" />}>
                <Route
                  element={
                    <UnitProvider>
                      <OKRAppLayouts />
                    </UnitProvider>
                  }
                >
                  <Route
                    path="objective-management/plan-years"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ObjectivePlanYearList />
                      </div>
                    }
                  />
                  <Route
                    path="objective-management/plan-years/new"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ObjectivePlanYearForm />
                      </div>
                    }
                  />
                  <Route
                    path="objective-management/plan-years/:id/edit"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <ObjectivePlanYearForm />
                      </div>
                    }
                  />
                  <Route
                    path="objective-management/signature-settings"
                    element={
                      <div className="w-full flex flex-col p-4">
                        <DirectorSignatureUpload />
                      </div>
                    }
                  />
                  <Route path="objective-management/:yearId">
                    <Route
                      path="dashboard"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <OKRDashboardPage />
                        </div>
                      }
                    />
                    <Route
                      path="dashboard-v2"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <OkrDashboardV2Page />
                        </div>
                      }
                    />
                    <Route
                      path="goals"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <GoalList />
                        </div>
                      }
                    />
                    <Route
                      path="goals/new"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <GoalForm />
                        </div>
                      }
                    />
                    <Route
                      path="goals/:id"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <GoalDetailPage />
                        </div>
                      }
                    />
                    <Route
                      path="goals/:id/edit"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <GoalForm />
                        </div>
                      }
                    />
                    <Route
                      path="Major-Task"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <MajorTaskList />
                        </div>
                      }
                    />
                    <Route
                      path="Major-Task/new"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <MajorTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="Major-Task/:id/edit"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <MajorTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="goals/:goalId/major-tasks/:id"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <MajorTaskDetailPage />
                        </div>
                      }
                    />
                    <Route
                      path="goals/:goalId/major-tasks/:id/edit"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <MajorTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="Reports"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <OkrReportList />
                        </div>
                      }
                    />
                    <Route
                      path="detail-task/new"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DetailTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="detail-task/new/:majorTaskId"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DetailTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="detail-task/:taskId/edit"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DetailTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="detail-task/:taskId/view"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DetailTaskViewPage />
                        </div>
                      }
                    />
                    <Route
                      path="detail-task"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DetailTaskPage />
                        </div>
                      }
                    />
                    <Route
                      path="expectations"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <ExpectationsPage />
                        </div>
                      }
                    />
                    <Route
                      path="employee-expectations"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <EmployeeExpectationsPage />
                        </div>
                      }
                    />
                    <Route
                      path="achievements"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <AchievementPage />
                        </div>
                      }
                    />
                    <Route
                      path="additional-tasks"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <AdditionalTaskPage />
                        </div>
                      }
                    />
                    <Route
                      path="additional-tasks/new"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <AdditionalTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="additional-tasks/:taskId/edit"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <AdditionalTaskForm />
                        </div>
                      }
                    />
                    <Route
                      path="signature-settings"
                      element={
                        <div className="w-full flex flex-col p-4">
                          <DirectorSignatureUpload />
                        </div>
                      }
                    />
                  </Route>
                </Route>
              </Route>
              {/* end ModuleGuard objective */}
            </Routes>
          </Suspense>
        </PermissionProvider>
      </CookiesProvider>
    </NotificationProvider>
  );
}

export default App;
