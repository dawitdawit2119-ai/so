import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Badge } from "@/shared/common/ui/badge";
import {
  ChevronLeft,
  Mail,
  User,
  Briefcase,
  Key,
  CheckCircle2,
  Shield,
  Lock,
  CircleUser,
  Star,
  ShieldCheck,
  Clock,
  UserPen,
  ShieldOff,
  IdCard,
  Settings,
  Building,
  Users,
  FileText,
  ChevronDown,
  LogOut,
  Monitor,
} from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthUser } from "../../../hooks/useAuthUser";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useLocalizedName } from "@/shared/common/localizedName";
import Top from "../Top";
import { Label } from "@/shared/common/ui/label";
import { Switch } from "@/shared/common/ui/switch";
import { useSessions } from "@/shared/hooks/useSession";
import { useQueryClient } from "@tanstack/react-query";
import Loader from "@/record-management/components/Loader/loader";

// Define TypeScript interfaces for the props
interface PositionDetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

interface InfoBoxProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color?: "blue" | "purple" | "green" | "gray";
  fullWidth?: boolean;
  amharic?: boolean;
  capitalize?: boolean;
}

interface ProfileInfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  capitalize?: boolean;
}

interface SecurityItemProps {
  title: string;
  description: string;
  action: React.ReactNode;
  status?: "secure" | "warning" | "inactive";

  twoFactorStatus?: "on" | "off";
}

interface ActivityItemProps {
  icon: React.ReactNode;
  title: string;
  time: string;
  type: "success" | "info" | "warning";
}

const ProfilePage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const {
    userDetails,
    isLoading,
    isError,
    refetch,
    logout,
    setTwoFactorAuth,
    twoFactorData,
    editTwoFA,
    isLoadingStatus,
  } = useAuthUser();
  const userRoles = userDetails?.roles?.map((r: { key: string }) => r.key) || [];
  const showUserManagementShortcut =
    userRoles.includes("admin") ||
    userRoles.includes("unit_admin") ||
    userRoles.includes("super_admin");
  const localizedName = useLocalizedName();
  const [isSessionsExpanded, setIsSessionsExpanded] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [permissionsExpanded, setPermissionsExpanded] = useState(false);
  const PERMISSIONS_INITIAL_SHOW = 4;
  useEffect(() => {
    if (!userDetails) return;
    if (twoFactorData?.[0]) {
      setTwoFactor(twoFactorData?.[0].isMFARequired);
    }
  }, [twoFactorData, userDetails]);

  const {
    data: sessionsQuery,
    deleteSession,
    deleteAllSessions,
  } = useSessions({
    skip: 0,
    take: 10,
    orderBy: "CreatedAt:DESC",
  });
  const userSessions = sessionsQuery?.sessions || [];
  const handleLogoutSession = (sessionId: string) => {
    deleteSession(sessionId);
    queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
  };
  const handleLogoutAllSessions = () => {
    const otherSessions = userSessions.filter((s) => s.id);

    if (otherSessions.length > 0) {
      deleteAllSessions({ sessionIds: otherSessions.map((s) => s.id) });
      queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
    }
  };
  const handleFactorAuthentication = () => {
    if (isLoading || isLoadingStatus) return; // prevent duplicate clicks
    if (!userDetails) return;

    const item = twoFactorData?.[0];
    const hasExistingRecord = !!item?.id;
    if (!hasExistingRecord) {
      // ✅ POST only if no record exists at all
      setTwoFactorAuth({ isMFARequired: true });
    } else {
      //  Toggle using PUT/edit if a record already exists
      const newStatus = !twoFactor;
      editTwoFA({ id: item.id, isEnabled: newStatus });
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (isLoading) {
    return <Loader label={t("profile.loading")} />;
  }

  if (isError || !userDetails) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="text-center space-y-4"
        >
          <div className="text-red-500">
            <motion.div
              animate={{ x: [-5, 5, -5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <CircleUser className="w-12 h-12 mx-auto" />
            </motion.div>
            <p className="mt-2 text-gray-700 dark:text-gray-300">
              {t("profile.error")}
            </p>
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => refetch()}
              className="mt-4 bg-primary hover:bg-primary-700 text-white"
            >
              {t("profile.tryAgain")}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const employeeData = userDetails.employee?.[0] || {};
  const position = employeeData.positions?.[0] || {};
  const positionIsDeletation = employeeData.positions.filter(
    (item: any) => item.isDelegate
  );
  const positionHasDeletation = employeeData.positions.filter(
    (item: any) => item.hasDelegated
  );
  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  // New reusable components for the improved layout
  const PositionDetailItem: React.FC<PositionDetailItemProps> = ({
    icon,
    label,
    value,
  }) => (
    <motion.div
      whileHover={{ x: 4 }}
      className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
    >
      <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-normal break-words">
          {label}
        </p>
        <p
          className="text-sm font-medium text-gray-800 dark:text-gray-200 break-words"
          title={value}
        >
          {value}
        </p>
      </div>
    </motion.div>
  );

  const InfoBox: React.FC<InfoBoxProps> = ({
    icon,
    label,
    value,
    color = "gray",
    fullWidth = false,
    amharic = false,
    capitalize = false,
  }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`p-3 rounded-xl border ${
        color === "blue"
          ? "bg-primary/10 dark:bg-primary/20 border-primary/30 dark:border-primary/40"
          : color === "purple"
          ? "bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800"
          : color === "green"
          ? "bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800"
          : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
      } ${fullWidth ? "col-span-2" : ""}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className={`p-1 rounded-lg ${
            color === "blue"
              ? "bg-primary/15 dark:bg-primary/25 text-primary dark:text-primary-300"
              : color === "purple"
              ? "bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400"
              : color === "green"
              ? "bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400"
              : "bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
          }`}
        >
          {icon}
        </div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {label}
        </p>
      </div>
      <p
        className={`text-sm font-semibold text-gray-800 dark:text-gray-200 truncate ${
          amharic ? "font-amharic" : ""
        } ${capitalize ? "capitalize" : ""}`}
        title={value}
      >
        {value || "Not specified"}
      </p>
    </motion.div>
  );

  // Reusable Component: ProfileInfoItem
  const ProfileInfoItem: React.FC<ProfileInfoItemProps> = ({
    icon,
    label,
    value,
    capitalize = false,
  }) => (
    <motion.div
      whileHover={{ x: 4 }}
      className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 transition-all duration-200"
    >
      <div className="p-2 rounded-xl bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p
          className={`font-medium text-gray-800 dark:text-gray-200 text-sm truncate ${
            capitalize ? "capitalize" : ""
          }`}
        >
          {value}
        </p>
      </div>
    </motion.div>
  );

  // Reusable Component: SecurityItem
  const SecurityItem: React.FC<SecurityItemProps> = ({
    title,
    description,
    status,
    action,
    twoFactorStatus,
  }) => (
    <motion.div
      whileHover={{ x: 4 }}
      className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-3 h-3 rounded-full ${
            status === "secure"
              ? "bg-primary-500"
              : status === "warning"
              ? "bg-yellow-500"
              : "bg-gray-400 dark:bg-gray-500"
          }`}
        ></div>
        <div>
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {title}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {description}
          </p>
        </div>
      </div>
      {action}
    </motion.div>
  );

  // Reusable Component: ActivityItem
  const ActivityItem: React.FC<ActivityItemProps> = ({
    icon,
    title,
    time,
    type,
  }) => (
    <motion.div
      whileHover={{ x: 4 }}
      className="flex items-start gap-3 p-3 rounded-2xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
    >
      <div
        className={`p-2 rounded-full ${
          type === "success"
            ? "bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400"
            : type === "info"
            ? "bg-primary/15 dark:bg-primary/25 text-primary dark:text-primary-300"
            : "bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400"
        }`}
      >
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{title}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{time}</p>
      </div>
    </motion.div>
  );

  // Label from the authenticated user's userType, with a humanized fallback for
  // any value not present in the translations.
  const userTypeLabel = userDetails.userType
    ? t(`profile.userTypes.${userDetails.userType}`, {
        defaultValue: String(userDetails.userType)
          .replace(/[_-]/g, " ")
          .replace(/\b\w/g, (char: string) => char.toUpperCase()),
      })
    : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-8">
      <Top showUserManagementShortcut={showUserManagementShortcut} />
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 mt-6"
        >
          <div className="flex items-center gap-4">
            <motion.div whileHover={{ x: -3 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-200 dark:border-primary-700 bg-white dark:bg-gray-800 text-primary-800 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-gray-700 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <ChevronLeft className="w-5 h-5" />
                {t("common.back")}
              </Button>
            </motion.div>

            <div className="hidden sm:block w-px h-6 bg-primary-200 dark:bg-primary-700"></div>

            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="hidden sm:block"
            ></motion.div>
          </div>

          {/* User Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-3 border border-primary-200 dark:border-primary-700 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-primary-800 dark:text-primary-300">
                Online
              </span>
            </div>
            <div className="w-px h-4 bg-primary-200 dark:bg-primary-700"></div>
            <Badge className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-300 border-primary-200 dark:border-primary-700">
              {userTypeLabel}
            </Badge>
          </motion.div>
        </motion.div>

        {/* Main Content Grid - Reorganized */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 xl:grid-cols-10 gap-6 lg:gap-8"
        >
          {/* Left Sidebar - Profile & Account Status */}
          <div className="xl:col-span-4 space-y-6 lg:space-y-8">
            {/* Enhanced Profile Card */}
            <motion.div variants={item}>
              <Card className="border-0 rounded-3xl overflow-hidden shadow-xl bg-white dark:bg-gray-800 hover:shadow-2xl transition-all duration-500 group">
                {/* Profile Header with Gradient */}
                <div className="relative bg-gradient-to-br from-primary-500 via-primary-600 to-primary-600 h-32 overflow-hidden">
                  <div className="absolute inset-0 bg-grid-white/10"></div>
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-white/20 backdrop-blur-sm text-white border-0">
                      {userDetails.status === "accepted"
                        ? "Verified"
                        : "Pending"}
                    </Badge>
                  </div>

                  {/* Profile Avatar */}
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                    <motion.div
                      whileHover={{ scale: 1.05, rotate: 2 }}
                      className="relative h-24 w-24 rounded-full border-4 border-white dark:border-gray-800 bg-white dark:bg-gray-800 shadow-2xl group-hover:shadow-3xl transition-all duration-300"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-primary-500 rounded-full flex items-center justify-center">
                        <CircleUser className="w-10 h-10 text-white" />
                      </div>
                      <div className="absolute bottom-1 right-1 w-4 h-4 bg-primary-400 border-2 border-white rounded-full"></div>
                    </motion.div>
                  </div>
                </div>

                <CardContent className="pt-14 pb-6 px-6">
                  {/* User Info */}
                  <div className="text-center mb-6">
                    <motion.h2
                      whileHover={{ scale: 1.02 }}
                      className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2 truncate"
                      title={
                        localizedName(userDetails.name) || t("profile.noName")
                      }
                    >
                      {localizedName(userDetails.name) || t("profile.noName")}
                    </motion.h2>
                    <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400">
                      <User className="w-4 h-4" />
                      <span className="text-sm">@{userDetails.username}</span>
                    </div>
                  </div>

                  {/* Status Indicators */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="text-center p-3 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                    >
                      <div className="text-lg font-bold text-primary dark:text-primary-300">
                        {positionIsDeletation ? "Yes" : "No"}
                      </div>
                      <div className="text-xs text-blue-800 dark:text-blue-300">Delegate</div>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="text-center p-3 rounded-2xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800"
                    >
                      <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                        {position.permissions?.length || 0}
                      </div>
                      <div className="text-xs text-purple-800 dark:text-purple-300">Permissions</div>
                    </motion.div>
                  </div>

                  {/* Profile Details */}
                  <div className="space-y-4">
                    <ProfileInfoItem
                      icon={<Mail className="w-4 h-4" />}
                      label={t("profile.email")}
                      value={userDetails.email}
                    />
                    <ProfileInfoItem
                      icon={<Briefcase className="w-4 h-4" />}
                      label={t("profile.userType")}
                      value={userTypeLabel}
                      capitalize
                    />
                    <ProfileInfoItem
                      icon={<CheckCircle2 className="w-4 h-4" />}
                      label={t("profile.passwordSet")}
                      value={
                        userDetails.hasSetPassword
                          ? t("common.yes")
                          : t("common.no")
                      }
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <NavLink to="/update-profile">
                      <Button className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-2 transition-all duration-200">
                        <UserPen className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </NavLink>
                    <NavLink to="/change-password">
                      <Button
                        variant="outline"
                        className="w-full border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-gray-700 rounded-xl py-2"
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Security
                      </Button>
                    </NavLink>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Account Status Card */}
            <motion.div variants={item}>
              <Card className="border-0 rounded-3xl shadow-lg bg-gradient-to-br from-white to-primary-50 dark:from-gray-800 dark:to-gray-900 border border-primary-200 dark:border-primary-800">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg text-gray-800 dark:text-gray-100">
                    <ShieldCheck className="w-5 h-5 text-primary-600" />
                    Account Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Verification Status */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-gray-700 border border-primary-200 dark:border-primary-800 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl ${
                          userDetails.status === "accepted"
                            ? "bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400"
                            : "bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {userDetails.status === "accepted" ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          Account Status
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {userDetails.status === "accepted"
                            ? "Verified and active"
                            : "Pending approval"}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={
                        userDetails.status === "accepted"
                          ? "bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-300 border-primary-200 dark:border-primary-700"
                          : "bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-700"
                      }
                    >
                      {userDetails.status === "accepted" ? "Active" : "Pending"}
                    </Badge>
                  </div>

                  {/* Password Status */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-gray-700 border border-primary-200 dark:border-primary-800 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl ${
                          userDetails.hasSetPassword
                            ? "bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400"
                            : "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400"
                        }`}
                      >
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          Password
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {userDetails.hasSetPassword
                            ? "Secured with password"
                            : "No password set"}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={
                        userDetails.hasSetPassword
                          ? "bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-300 border-primary-200 dark:border-primary-700"
                          : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-300 border-red-200 dark:border-red-700"
                      }
                    >
                      {userDetails.hasSetPassword ? "Set" : "Not Set"}
                    </Badge>
                  </div>

                  {/* Quick Action */}
                  <div className="pt-2">
                    <NavLink to="/update-profile">
                      <Button
                        variant="outline"
                        className="w-full border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-gray-700 rounded-xl py-2 transition-all duration-200"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Manage Account Settings
                      </Button>
                    </NavLink>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Main Content */}
          <div className="xl:col-span-6 space-y-6 lg:space-y-8">
            <motion.div variants={item}>
              <Card className="border-0 rounded-3xl shadow-xl bg-white dark:bg-gray-800">
                <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-600 border-b-0 pb-6 pt-6">
                  <CardTitle className="flex items-center gap-3 text-lg text-white">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      Employee Information
                      <p className="text-primary-100 text-xs font-normal mt-1">
                        Personal & organizational details
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <InfoBox
                        icon={<IdCard className="w-4 h-4" />}
                        label="Employee ID"
                        value={employeeData?.id || "Not specified"}
                        color="blue"
                      />
                      <InfoBox
                        icon={<Building className="w-4 h-4" />}
                        label="Organization ID"
                        value={employeeData?.organizationId || "Not specified"}
                        color="purple"
                      />
                      <InfoBox
                        icon={<User className="w-4 h-4" />}
                        label="User Type"
                        value={userTypeLabel}
                        color="green"
                        capitalize
                      />
                    </div>

                    {/* Names */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoBox
                        icon={<FileText className="w-4 h-4" />}
                        label="English Name"
                        value={employeeData?.name?.en || "Not specified"}
                        fullWidth
                      />
                      <InfoBox
                        icon={<FileText className="w-4 h-4" />}
                        label="Amharic Name"
                        value={employeeData?.name?.am || "Not specified"}
                        fullWidth
                        amharic
                      />
                    </div>

                    {/* Position Summary */}
                    {userDetails.employee[0]?.positions?.[0] && (
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-700 dark:to-gray-800 border border-gray-200 dark:border-gray-600">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                          Current Position
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Position
                            </p>
                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                              {userDetails.employee[0].positions[0].name?.en ||
                                "Not specified"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Delegation
                            </p>
                            <Badge
                              className={
                                positionHasDeletation.length
                                  ? "bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-300 border-primary-200 dark:border-primary-700"
                                  : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600"
                              }
                            >
                              {positionHasDeletation.length ? "Active" : "None"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            {/* Top Row: Position Details & Security */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {/* Position Details */}
              <motion.div variants={item} className="lg:col-span-1">
                <Card className="border-0 rounded-3xl shadow-xl bg-white dark:bg-gray-800 h-full">
                  <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-600 border-b-0 pb-6 pt-6">
                    <CardTitle className="flex items-center gap-3 text-lg text-white">
                      <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        {t("profile.positionDetails")}
                        <p className="text-primary-100 text-xs font-normal mt-1">
                          Your current role
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <PositionDetailItem
                        icon={<User className="w-4 h-4" />}
                        label={t("profile.positionName")}
                        value={localizedName(position.name) || t("common.na")}
                      />
                      <PositionDetailItem
                        icon={<Key className="w-4 h-4" />}
                        label={t("profile.positionKey")}
                        value={position.key || t("common.na")}
                      />
                      <PositionDetailItem
                        icon={<IdCard className="w-4 h-4" />}
                        label={t("profile.employeeId")}
                        value={employeeData.id || t("common.na")}
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Security Card */}
              <motion.div variants={item} className="lg:col-span-1">
                <Card className="border-0 rounded-3xl shadow-xl bg-white dark:bg-gray-800 h-full">
                  <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-600 border-b-0 pb-6 pt-6">
                    <CardTitle className="flex items-center gap-3 text-lg text-white">
                      <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div>
                        {t("profile.accountSecurity")}
                        <p className="text-primary-100 text-xs font-normal mt-1">
                          Account safety
                        </p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <SecurityItem
                        title={t("profile.password")}
                        description={
                          userDetails.hasSetPassword
                            ? t("profile.passwordSetStatus")
                            : t("profile.passwordNotSetStatus")
                        }
                        status={
                          userDetails.hasSetPassword ? "secure" : "warning"
                        }
                        action={
                          <NavLink to="/change-password">
                            <Button
                              size="sm"
                              className="bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
                            >
                              {t("profile.changePassword")}
                            </Button>
                          </NavLink>
                        }
                      />
                      <SecurityItem
                        title="Two-Factor Authentication"
                        description="Add an extra layer of security"
                        twoFactorStatus={twoFactor ? "on" : "off"}
                        action={
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="two-factor"
                              className="text-sm text-gray-700 dark:text-gray-300"
                            >
                              {twoFactor ? "Enabled" : "Disabled"}
                            </Label>
                            <Switch
                              id="two-factor"
                              checked={twoFactor}
                              disabled={isLoading}
                              onCheckedChange={handleFactorAuthentication}
                            />
                          </div>
                        }
                      />
                      <div className="mt-4 space-y-3">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600">
                          <div className="flex items-center gap-2">
                            <Monitor className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            <span className="font-medium text-gray-900 dark:text-gray-100">
                              {t("profile.sessions")}
                            </span>
                            {userSessions.length > 0 && (
                              <span className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-300 text-xs px-2 py-0.5 rounded-full">
                                {userSessions.length} active
                              </span>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setIsSessionsExpanded(!isSessionsExpanded)
                            }
                            className="flex items-center gap-1"
                          >
                            {isSessionsExpanded ? "Hide" : "Show"}
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isSessionsExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </Button>
                        </div>

                        {/* Expandable Sessions Content */}
                        {isSessionsExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50/50 dark:bg-gray-800/50 overflow-hidden"
                          >
                            <div className="p-4 space-y-3">
                              {userSessions.length === 0 ? (
                                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                                  <Monitor className="w-8 h-8 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                                  <p className="text-sm">No active sessions</p>
                                </div>
                              ) : (
                                <>
                                  {userSessions.map((session) => (
                                    <div
                                      key={session.id}
                                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                                    >
                                      <div className="flex items-center gap-3 flex-1">
                                        <div className="p-2 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-400 rounded-lg">
                                          <Monitor className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                            Device: {session.device}
                                          </p>
                                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                            Email: {session.email}
                                          </p>
                                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            Created:{" "}
                                            {new Date(
                                              session.createdAt
                                            ).toLocaleString()}
                                          </p>
                                        </div>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="p-1 hover:bg-red-50 hover:text-red-600 transition-colors"
                                        onClick={() =>
                                          handleLogoutSession(session.id)
                                        }
                                        title="Logout this session"
                                      >
                                        <LogOut className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  ))}

                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 mt-2"
                                    onClick={handleLogoutAllSessions}
                                  >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Logout All Other Sessions
                                  </Button>
                                </>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Middle Row: Permissions */}
            <motion.div variants={item}>
              <Card className="border-0 rounded-3xl shadow-xl bg-white dark:bg-gray-800 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary-600 to-primary-600 border-b-0 pb-6 pt-6">
                  <CardTitle className="flex items-center gap-3 text-lg text-white">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      {t("profile.permissions")}
                      <p className="text-primary-100 text-xs font-normal mt-1">
                        Access rights and privileges
                      </p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {position.permissions?.length > 0 ? (
                    <motion.div
                      layout
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ staggerChildren: 0.05 }}
                    >
                      {(permissionsExpanded ? position.permissions : position.permissions.slice(0, PERMISSIONS_INITIAL_SHOW)).map((perm: any, index: number) => (
                        <motion.div
                          key={perm.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.03, y: -2 }}
                          className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-primary-50 to-primary-50 dark:from-primary-900/30 dark:to-primary-900/30 border border-primary-200 dark:border-primary-800 hover:shadow-md transition-all duration-200"
                        >
                          <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-400 dark:to-primary-500 shadow-sm">
                            <Star className="w-3.5 h-3.5 text-white" />
                          </div>
                          <span className="text-sm font-medium text-primary-900 dark:text-primary-100 truncate">
                            {perm.key}
                          </span>
                        </motion.div>
                      ))}
                      {position.permissions.length > PERMISSIONS_INITIAL_SHOW && (
                        <Button
                          variant="outline"
                          className="col-span-1 sm:col-span-2 flex items-center justify-center gap-2 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30"
                          onClick={() => setPermissionsExpanded(!permissionsExpanded)}
                        >
                          {permissionsExpanded ? (
                            <>
                              <ChevronDown className="w-4 h-4 rotate-180" />
                              Show Less
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Show {position.permissions.length - PERMISSIONS_INITIAL_SHOW} More ({position.permissions.length} total)
                            </>
                          )}
                        </Button>
                      )}
                    </motion.div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ShieldOff className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 font-medium">
                        {t("profile.noPermissions")}
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                        No special access rights assigned
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;
