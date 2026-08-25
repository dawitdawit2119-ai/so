import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/shared/common/ui/input";
import { Button } from "@/shared/common/ui/button";
import { toast } from "sonner";
import { useAuthUser } from "../hooks/useAuthUser";
import { useErrorHandler } from "../hooks/useErrorHandler";
import { Lock, Mail, Eye, EyeOff, RefreshCw, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  getPasswordValidation,
  isPasswordStrong as checkPasswordStrong,
  PasswordRequirements,
  usePasswordPolicy,
} from "./PasswordRequirements";

const SetPasswordPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [searchParams] = useSearchParams();
  const {
    setPassword,
    isSettingPassword,
    setPasswordError,
    setPasswordSuccess,
    resendVerificationCode,
    isResendingCode,
    resendError,
    resendSuccess,
  } = useAuthUser();

  const email = searchParams.get("email");
  const verificationCode = searchParams.get("verificationCode") || "";
  const phoneNumber = searchParams.get("phoneNumber");
  const userId = searchParams.get("userId");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resendAttempted, setResendAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const { minLength } = usePasswordPolicy();
  const passwordValidation = useMemo(
    () => getPasswordValidation(newPassword, minLength),
    [newPassword, minLength]
  );
  const isPasswordStrong = checkPasswordStrong(passwordValidation);
  const isPasswordMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const canSubmit = Boolean(newPassword && confirmPassword && isPasswordStrong && isPasswordMatch);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const password = e.target.value;
    setNewPassword(password);
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setError("");

    if (!newPassword || !confirmPassword) {
      setError(t("registration.verifyOtp.messages.fillPasswords"));
      return;
    }

    // Validate password strength
    if (!isPasswordStrong) {
      if (!passwordValidation.minLength) {
        setError(t("msg.passwordMinLength", { count: minLength }));
        return;
      }
      const missingRequirements = [];
      if (!passwordValidation.hasLowercase) missingRequirements.push(t("msg.lowercaseLetter"));
      if (!passwordValidation.hasUppercase) missingRequirements.push(t("msg.uppercaseLetter"));
      if (!passwordValidation.hasNumber) missingRequirements.push(t("msg.number"));
      if (!passwordValidation.hasSymbol) missingRequirements.push(t("msg.specialCharacter"));

      setError(t("msg.passwordComplexity") + " " + missingRequirements.join(", "));
      return;
    }

    if (!isPasswordMatch) {
      setError(t("msg.passwordMismatch"));
      return;
    }

    // Prepare payload - include userId and email when available
    const payload: any = {
      verificationCode,
      newPassword,
      confirmPassword,
    };

    if (userId) {
      payload.userId = userId;
    }
    
    if (email) {
      payload.email = email;
    } else if (phoneNumber) {
      // Apply the same phone number formatting logic
      let processedPhoneNumber = phoneNumber;
      if (processedPhoneNumber.startsWith("0")) {
        processedPhoneNumber = "+251" + processedPhoneNumber.slice(1);
      }
      payload.phoneNumber = processedPhoneNumber;
    }

    setIsSubmitting(true);
    setPassword(payload);
  };

  const handleResendCode = () => {
    if (!phoneNumber && !email) {
      toast.error(t("setpassword.missingContact"));
      return;
    }
    setResendAttempted(true);
    resendVerificationCode({ phoneNumber: phoneNumber || "", email: email || undefined });
  };

  useEffect(() => {
    if (setPasswordSuccess) {
      toast.success(t("msg.successChange"), {
        description: t("msg.passwordResetSuccess"),
      });
      setIsSubmitting(false);
      navigate("/login");
    }
  }, [setPasswordSuccess, navigate, t]);

  useEffect(() => {
    if (!submitAttempted) return;
    if (setPasswordError?.message) {
      setIsSubmitting(false);
      // Use handleError hook to process backend errors
      handleError(setPasswordError);
    }
  }, [setPasswordError?.message, handleError, submitAttempted]);

  useEffect(() => {
    if (resendSuccess && resendAttempted) {
      toast.success(t("setpassword.resendSuccess"));
      setResendAttempted(false);
    }
    if (resendError && resendAttempted) {
      // Use handleError hook to process backend errors
      handleError(resendError);
      setResendAttempted(false);
    }
  }, [resendSuccess, resendError, resendAttempted, handleError, t]);

  return (
    <div
      className="flex items-center justify-center bg-gray-100 p-4"
      style={{ height: "100vh" }}
    >
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <div className="mb-8 text-center">
          <img
            src="/assets/smart-office-logo.svg"
            alt="Smart Office Logo"
            className="h-10 mb-6 mx-auto"
          />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {t("setpassword.title")}
          </h1>
          <p className="text-sm text-gray-500">
            {t("msg.changePasswordMsg")}
          </p>
          {email && (
            <p className="text-xs text-gray-400 mt-1">{t("common.email")}: {email}</p>
          )}
          {phoneNumber && (
            <p className="text-xs text-gray-400 mt-1">{t("common.phone")}: {phoneNumber}</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={t("msg.newPassword")}
                className="h-10 rounded-md border px-4 text-sm ps-10 text-black placeholder:text-gray-500"
                value={newPassword}
                onChange={handlePasswordChange}
                required
              />
              <div
                className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </div>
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
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder={t("registration.verifyOtp.password.confirmPassword")}
                className="h-10 rounded-md border px-4 text-sm ps-10 text-black placeholder:text-gray-500"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
                required
              />
              <div
                className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                ) : (
                  <Eye className="h-4 w-4 text-gray-400" />
                )}
              </div>
            </div>

            {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
          </div>

          <div className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full h-10 bg-primary hover:bg-primary-300 text-white text-sm"
              disabled={isSettingPassword || isSubmitting || !canSubmit}
            >
              {isSettingPassword ? (
                <span className="flex items-center justify-center">
                  <RefreshCw className="animate-spin h-5 w-5 mr-2" />
                  {t("setpassword.settingPassword")}
                </span>
              ) : (
                t("setpassword.title")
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

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={isResendingCode || !email || !phoneNumber || isSubmitting}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center justify-center space-x-1 mx-auto"
          >
            {isResendingCode ? (
              <>
                <RefreshCw className="animate-spin h-4 w-4 text-indigo-600 mr-2" />
                <span>{t("setpassword.sending")}</span>
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                <span>{t("setpassword.resendCode")}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetPasswordPage;
