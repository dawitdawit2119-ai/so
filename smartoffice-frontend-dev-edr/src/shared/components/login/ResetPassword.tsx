import { useState, useEffect, useMemo } from "react";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Lock, ArrowLeft, RefreshCw, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import { setPassword } from "@/shared/services/authService";
import { useTranslation } from "react-i18next";
import {
  getPasswordValidation,
  isPasswordStrong as checkPasswordStrong,
  PasswordRequirements,
  usePasswordPolicy,
} from "../PasswordRequirements";

export const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();

  // Get params from URL
  const email = searchParams.get("email") || "";
  const verificationCode = searchParams.get("verificationCode") || "";
  const userId = searchParams.get("userId") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { minLength } = usePasswordPolicy();
  const passwordValidation = useMemo(
    () => getPasswordValidation(newPassword, minLength),
    [newPassword, minLength],
  );
  const isPasswordStrong = checkPasswordStrong(passwordValidation);
  const isPasswordMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;
  const canSubmit = Boolean(
    newPassword && confirmPassword && isPasswordStrong && isPasswordMatch,
  );

  // Check if we have all required parameters from the URL
  useEffect(() => {
    if (!userId && !email) {
      setError(t("resetpassword.missingParams"));
    } else if (!verificationCode) {
      setError(t("resetpassword.missingCode"));
    } else {
      setError("");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate passwords with specific error messages
    if (!newPassword) {
      setError(t("msg.newPasswordRequired"));
      return;
    }

    if (!passwordValidation.minLength) {
      setError(t("msg.passwordMinLength", { count: minLength }));
      return;
    }

    if (!confirmPassword) {
      setError(t("msg.confirmPasswordRequired"));
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t("msg.passwordMismatch"));
      return;
    }

    if (!isPasswordStrong) {
      const complexityErrors = [];
      if (!passwordValidation.hasUppercase) complexityErrors.push(t("msg.uppercaseLetter"));
      if (!passwordValidation.hasLowercase) complexityErrors.push(t("msg.lowercaseLetter"));
      if (!passwordValidation.hasNumber) complexityErrors.push(t("msg.number"));
      if (!passwordValidation.hasSymbol) complexityErrors.push(t("msg.specialCharacter"));

      setError(t("msg.passwordComplexity") + " " + complexityErrors.join(", "));
      return;
    }

    setLoading(true);

    try {
      const payload: {
        userId?: string;
        email?: string;
        verificationCode: string;
        newPassword: string;
        confirmPassword: string;
      } = {
        verificationCode,
        newPassword,
        confirmPassword,
      };

      // Include both userId and email if available (API expects both)
      if (userId) {
        payload.userId = userId;
      }
      if (email) {
        payload.email = email;
      }

      await setPassword(payload);

      toast.success(t("msg.successChange"), {
        description: t("msg.passwordResetSuccess"),
      });

      // Redirect to login page after successful reset
      setTimeout(() => navigate("/"), 2000);
    } catch (error: unknown) {
      const message = (error as any)?.message || t("msg.failedChange");
      setError(message);
      toast.error(t("msg.failedChange"), {
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6 md:p-8">
        <div className="mb-6 md:mb-8 text-center">
          <img
            src="/assets/smart-office-logo.svg"
            alt="Smart Office Logo"
            className="h-8 md:h-10 mb-4 md:mb-6 mx-auto"
          />
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
            {t("common.resetPassword")}
          </h1>
          <p className="text-xs md:text-sm text-gray-500">
            {t("msg.changePasswordMsg")}
          </p>
          {email && (
            <p className="text-xs text-gray-400 mt-1 truncate max-w-full px-2">
              {t("common.email")}: {email}
            </p>
          )}
          {userId && (
            <p className="text-xs text-gray-400 mt-1 truncate max-w-full px-2">
              {t("resetpassword.userId")}: {userId}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
          <div className="space-y-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
              </div>
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={t("msg.newPassword")}
                className="h-10 rounded-md border px-4 text-sm ps-10 pr-10 text-black placeholder:text-gray-500"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error && (userId || email) && verificationCode) setError("");
                }}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword
                    ? t("registration.verifyOtp.password.hidePassword")
                    : t("registration.verifyOtp.password.showPassword")
                }
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>

            {/* Password strength indicator */}
            {newPassword && (
              <PasswordRequirements
                validation={passwordValidation}
                minLength={minLength}
              />
            )}

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
              </div>
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder={t("msg.confirmNewPassword")}
                className="h-10 rounded-md border px-4 text-sm ps-10 pr-10 text-black placeholder:text-gray-500"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error && (userId || email) && verificationCode) setError("");
                }}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword
                    ? t("registration.verifyOtp.password.hidePassword")
                    : t("registration.verifyOtp.password.showPassword")
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 md:p-4">
                <p className="text-xs md:text-sm text-red-700 font-medium">
                  {error}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              className="w-full h-10 bg-primary hover:bg-primary-300 text-white text-sm"
              disabled={
                loading || (!userId && !email) || !verificationCode || !canSubmit
              }
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <RefreshCw className="animate-spin h-4 w-4 md:h-5 md:w-5 mr-2" />
                  {t("resetpassword.resetting")}
                </span>
              ) : (
                t("common.resetPassword")
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full h-10 text-sm"
              onClick={() => navigate("/")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("forgotpassword.backtologin")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
