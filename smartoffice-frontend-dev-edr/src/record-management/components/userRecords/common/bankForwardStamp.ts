import { useCallback } from "react";

import {
  useSignatureListWithPresigned,
  useTeetersListWithPresigned,
} from "../../hooks/useSignatureAndTeeterWithPresigned";
import { useAuthUser } from "@/shared/hooks/useAuthUser";

type StampLike = {
  id: string;
  locale?: string;
};

export const isBankRecordType = (recordType?: string | null) =>
  String(recordType || "").toLowerCase() === "bank";

export const getPreferredStampLocale = (
  preferredLanguage?: string | null,
): "am" | "en" => (preferredLanguage === "en" ? "en" : "am");

export const resolvePreferredLanguageStamp = (
  stamps: StampLike[] | undefined,
  preferredLanguage?: string | null,
) => {
  const locale = getPreferredStampLocale(preferredLanguage);
  return (
    stamps?.find((stamp) => stamp.locale === locale) ??
    stamps?.find((stamp) => !stamp.locale)
  );
};

export const useBankForwardStampResolver = () => {
  const { userDetails } = useAuthUser();
  const { data: signatureData } = useSignatureListWithPresigned(
    userDetails?.id || "",
  );
  const { data: amTeeterData } = useTeetersListWithPresigned("am");
  const { data: enTeeterData } = useTeetersListWithPresigned("en");

  const resolveBankForwardStampId = useCallback(
    (recordType?: string | null, preferredLanguage?: string | null) => {
      if (!isBankRecordType(recordType)) {
        return undefined;
      }

      const locale = getPreferredStampLocale(preferredLanguage);
      const stamps =
        locale === "en"
          ? enTeeterData?.presignedTeeters
          : amTeeterData?.presignedTeeters;
      console.log("amTeeterData", amTeeterData);
      console.log("enTeeterData", enTeeterData);
      console.log("locale", locale);
      console.log("stamps", stamps);
      return resolvePreferredLanguageStamp(stamps, preferredLanguage)?.id;
    },
    [amTeeterData?.presignedTeeters, enTeeterData?.presignedTeeters],
  );

  const resolveBankForwardDispatchData = useCallback(
    (recordType?: string | null, preferredLanguage?: string | null) => {
      if (!isBankRecordType(recordType)) {
        return undefined;
      }
      console.log("signatureData?.signatureId", signatureData?.signatureId);
      console.log(
        "resolveBankForwardStampId(recordType, preferredLanguage)",
        resolveBankForwardStampId(recordType, preferredLanguage),
      );
      return {
        stampId: resolveBankForwardStampId(recordType, preferredLanguage),
        signatureId: signatureData?.signatureId || undefined,
      };
    },
    [resolveBankForwardStampId, signatureData?.signatureId],
  );

  return { resolveBankForwardDispatchData };
};
