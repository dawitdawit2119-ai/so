import { FormEvent, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertCircle, ArrowLeft, Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Label } from "@/shared/common/ui/label";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { useAuth } from "@/shared/context/AuthContext";
import {
  registerWithEtrade,
  verifyEtradeOtp,
  type RegisterWithFaydaResponse,
} from "@/shared/services/authService";
import { persistFaydaRegistrationAuth } from "@/shared/utils/faydaAuthSession";
import { ComplaintPageLayout } from "../components/ComplaintPageLayout";
import { TinRegistrationNotFoundError } from "../services/complaintVerificationService";
import { storeComplaintVerification } from "../utils/complaintVerificationStorage";
import { COMPLAINT_RECORDS_PATH } from "../utils/complaintRoutes";
import type { VerifiedOrganization } from "../types/complaint.types";
import {
  EtradeBusinessLicenseOption,
  fetchRegistrationByTin,
  mapEtradeBusinessLicenses,
  mapEtradeRegistration,
  resolveEtradeLanguage,
  resolveEtradePhoneForSignup,
} from "../services/etradeTinService";

type VerificationStep = "tin" | "otp";

const OTP_LENGTH = 6;

function unwrapAuthPayload(
  payload: unknown,
): RegisterWithFaydaResponse | null {
  if (!payload || typeof payload !== "object") return null;
  const root = payload as Record<string, unknown>;
  const nested =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : root;
  return nested as RegisterWithFaydaResponse;
}

export default function ComplaintTinVerificationPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { setUser, setSelectedPositionId } = useAuth();
  const { handleError, getErrorMessage } = useErrorHandler(t);
  const [step, setStep] = useState<VerificationStep>("tin");
  const [tin, setTin] = useState("");
  const [organization, setOrganization] = useState<VerifiedOrganization | null>(
    null,
  );
  const [selectedLicense, setSelectedLicense] =
    useState<EtradeBusinessLicenseOption | null>(null);
  const [otpValues, setOtpValues] = useState<string[]>(
    Array(OTP_LENGTH).fill(""),
  );
  const otpInputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const completeComplaintAuth = async (
    registration: RegisterWithFaydaResponse,
    license: EtradeBusinessLicenseOption,
    org: VerifiedOrganization,
  ) => {
    if (!registration?.token?.trim()) {
      throw new Error("ETRADE_TOKEN_MISSING");
    }

    const profile = await persistFaydaRegistrationAuth(registration);
    if (profile) {
      setUser(profile);
      const firstPositionId =
        profile.employee?.[0]?.positions?.[0]?.employeePositionId;
      if (firstPositionId) {
        setSelectedPositionId(firstPositionId);
      }
    }

    storeComplaintVerification({
      verified: true,
      method: "tin",
      organization: {
        ...org,
        licenseNumber: license.licenseNumber,
        tradeName: license.tradeName,
        mainGuid: license.mainGuid,
      },
      verifiedAt: new Date().toISOString(),
      registration,
    });

    navigate(COMPLAINT_RECORDS_PATH, {
      replace: true,
      state: { fromComplaintVerification: true },
    });
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const normalizedTin = tin.trim();
    if (!normalizedTin) {
      setError(t("complaint.tin.tinRequired"));
      return;
    }

    if (!/^\d{10}$/.test(normalizedTin)) {
      setError(t("complaint.tin.tinInvalid"));
      return;
    }

    try {
      setIsVerifying(true);
      const language = resolveEtradeLanguage(i18n.language);
      const registrationLookup = await fetchRegistrationByTin(
        normalizedTin,
        language,
      );
      const verifiedOrganization = mapEtradeRegistration(
        registrationLookup,
        normalizedTin,
      );

      if (!verifiedOrganization.organizationName && !verifiedOrganization.tin) {
        setError(t("complaint.tin.notFound"));
        return;
      }

      const businesses = mapEtradeBusinessLicenses(
        registrationLookup,
        language,
      );

      if (businesses.length === 0) {
        setError(t("registration.etrade.noLicensesFound"));
        return;
      }

      // All licenses for a TIN share one phone — auto-use the first license.
      const license = businesses[0];

      let phoneNumber: string | undefined;
      try {
        phoneNumber =
          (await resolveEtradePhoneForSignup(
            license.licenseNumber,
            verifiedOrganization.tin,
            language,
          )) ?? undefined;
      } catch (phoneError) {
        console.warn(
          "[complaint:eTrade] Failed to resolve phone from GetBusinessByLicenseNo",
          phoneError,
        );
      }

      if (!phoneNumber) {
        setError(t("registration.etrade.phoneLookupFailed"));
        return;
      }

      const registrationResponse = await registerWithEtrade({
        tin: verifiedOrganization.tin,
        licenseNumber: license.licenseNumber,
        phoneNumber,
      });
      const registration = unwrapAuthPayload(registrationResponse.data);

      setOrganization(verifiedOrganization);
      setSelectedLicense(license);

      if (registration?.token?.trim()) {
        await completeComplaintAuth(
          registration,
          license,
          verifiedOrganization,
        );
        return;
      }

      setOtpValues(Array(OTP_LENGTH).fill(""));
      setStep("otp");
      toast.success(t("registration.etrade.otpSent"));
      setTimeout(() => otpInputsRef.current[0]?.focus(), 50);
    } catch (verifyError) {
      if (verifyError instanceof TinRegistrationNotFoundError) {
        setError(t("complaint.tin.notFound"));
        return;
      }
      if (
        verifyError instanceof Error &&
        verifyError.message === "ETRADE_REFERER_REJECTED"
      ) {
        setError(t("complaint.tin.proxyError"));
        return;
      }
      if (
        verifyError instanceof Error &&
        verifyError.message === "ETRADE_PHONE_LOOKUP_FAILED"
      ) {
        setError(t("registration.etrade.phoneLookupFailed"));
        return;
      }
      setError(await getErrorMessage(verifyError));
      handleError(verifyError);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").slice(-1);
    const next = [...otpValues];
    next[index] = cleaned;
    setOtpValues(next);
    if (cleaned && index < OTP_LENGTH - 1) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !otpValues[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!organization || !selectedLicense) return;

    const otp = otpValues.join("");
    if (otp.length !== OTP_LENGTH || !/^[a-zA-Z0-9]{6}$/.test(otp)) {
      setError(t("registration.verifyOtp.messages.invalidOtp"));
      return;
    }

    try {
      setIsVerifyingOtp(true);
      setError(null);

      const otpResponse = await verifyEtradeOtp({
        licenseNo: selectedLicense.licenseNumber,
        otp,
      });
      const registration = unwrapAuthPayload(otpResponse.data);

      if (!registration?.token?.trim()) {
        setError(t("complaint.tin.registrationFailed"));
        return;
      }

      await completeComplaintAuth(registration, selectedLicense, organization);
    } catch (otpError) {
      setError(t("registration.verifyOtp.messages.invalidOtp"));
      handleError(otpError);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const resetToTin = () => {
    setStep("tin");
    setOrganization(null);
    setSelectedLicense(null);
    setOtpValues(Array(OTP_LENGTH).fill(""));
    setError(null);
  };

  return (
    <ComplaintPageLayout
      heroTitle={t("registration.auth.continueWithEtrade")}
      heroSubtitle={t("complaint.tin.subtitle")}>
      <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 md:p-8">
        <Link
          to="/complaints"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-primary">
          <ArrowLeft className="h-4 w-4" />
          {t("complaint.back")}
        </Link>

        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {step === "tin"
                ? t("complaint.tin.formTitle")
                : t("registration.verifyOtp.title")}
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              {step === "tin"
                ? t("complaint.tin.formDescription")
                : t("registration.etrade.otpVerificationDescription")}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {step === "tin" ? (
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="tin">{t("complaint.tin.tinLabel")}</Label>
              <Input
                id="tin"
                inputMode="numeric"
                pattern="\d*"
                maxLength={10}
                value={tin}
                onChange={(event) =>
                  setTin(event.target.value.replace(/\D/g, "").slice(0, 10))
                }
                placeholder={t("complaint.tin.tinPlaceholder")}
                className="font-mono text-lg tracking-wide"
                autoComplete="off"
                disabled={isVerifying}
                required
              />
              <p className="text-xs text-gray-500">
                {t("complaint.tin.tinHint")}
              </p>
            </div>

            <Button
              type="submit"
              disabled={isVerifying || tin.trim().length !== 10}
              className="w-full py-6 text-base font-semibold">
              {isVerifying ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  {t("complaint.tin.verifying")}
                </span>
              ) : (
                t("complaint.tin.verify")
              )}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p>{t("registration.etrade.otpSent")}</p>
              {organization?.organizationName ? (
                <p className="mt-2 text-xs text-amber-800/80">
                  {organization.organizationName}
                </p>
              ) : null}
            </div>

            <div className="flex justify-center gap-2">
              {Array.from({ length: OTP_LENGTH }).map((_, index) => (
                <Input
                  key={index}
                  ref={(el) => {
                    otpInputsRef.current[index] = el;
                  }}
                  inputMode="text"
                  maxLength={1}
                  value={otpValues[index]}
                  onChange={(event) =>
                    handleOtpChange(index, event.target.value)
                  }
                  onKeyDown={(event) => handleOtpKeyDown(index, event)}
                  className="h-12 w-10 text-center font-mono text-lg"
                  disabled={isVerifyingOtp}
                  autoComplete="one-time-code"
                />
              ))}
            </div>

            <div className="flex justify-center gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={resetToTin}
                disabled={isVerifyingOtp}>
                {t("registration.etrade.back")}
              </Button>
              <Button
                type="submit"
                disabled={
                  isVerifyingOtp ||
                  otpValues.join("").length !== OTP_LENGTH
                }
                className="min-w-[8rem]">
                {isVerifyingOtp ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("registration.etrade.loading")}
                  </span>
                ) : (
                  t("registration.verifyOtp.buttons.verifyOtp")
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </ComplaintPageLayout>
  );
}
