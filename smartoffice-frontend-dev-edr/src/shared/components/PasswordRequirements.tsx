import { useTranslation } from "react-i18next";
import { usePasswordSettingsQuery } from "@/super-admin/hooks/usePasswordSettings";

export const DEFAULT_MIN_PASSWORD_LENGTH = 8;

export interface PasswordValidation {
  minLength: boolean;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
}

/** System-configured password policy, falling back to defaults while loading or when unset. */
export const usePasswordPolicy = () => {
  const { data } = usePasswordSettingsQuery();
  return {
    minLength: data?.minimumPasswordLength || DEFAULT_MIN_PASSWORD_LENGTH,
  };
};

export const getPasswordValidation = (
  password: string,
  minLength: number = DEFAULT_MIN_PASSWORD_LENGTH
): PasswordValidation => ({
  minLength: password.length >= minLength,
  hasLowercase: /[a-z]/.test(password),
  hasUppercase: /[A-Z]/.test(password),
  hasNumber: /\d/.test(password),
  hasSymbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
});

export const isPasswordStrong = (validation: PasswordValidation) =>
  Object.values(validation).every(Boolean);

const Requirement = ({ met, label }: { met: boolean; label: string }) => (
  <div className="flex items-center gap-2">
    <div
      className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${met ? "bg-primary-500" : "bg-gray-300"}`}
    >
      {met && <span className="text-white">✓</span>}
    </div>
    <span className={`text-xs ${met ? "text-primary-700" : "text-gray-600"}`}>
      {label}
    </span>
  </div>
);

export const PasswordRequirements = ({
  validation,
  minLength = DEFAULT_MIN_PASSWORD_LENGTH,
}: {
  validation: PasswordValidation;
  minLength?: number;
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-2 p-3 bg-gray-50 rounded-md border border-gray-200">
      <p className="text-xs font-medium text-gray-700">
        {t("passwordvalidation.title")}
      </p>
      <div className="space-y-1">
        <Requirement
          met={validation.minLength}
          label={t("passwordvalidation.minLength", { count: minLength })}
        />
        <Requirement
          met={validation.hasUppercase}
          label={t("passwordvalidation.uppercase")}
        />
        <Requirement
          met={validation.hasLowercase}
          label={t("passwordvalidation.lowercase")}
        />
        <Requirement
          met={validation.hasNumber}
          label={t("passwordvalidation.number")}
        />
        <Requirement
          met={validation.hasSymbol}
          label={t("passwordvalidation.symbol")}
        />
      </div>
    </div>
  );
};
