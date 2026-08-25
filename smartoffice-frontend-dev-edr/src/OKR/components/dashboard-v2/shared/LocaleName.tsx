// LocaleName Component
import { useTranslation } from "react-i18next";
import { LocaleValidationDto } from "../../../types/okr-reports-v2.types";
import { getLocaleName } from "../../../utils/dashboard-v2-utils";

interface LocaleNameProps {
  name: LocaleValidationDto | null | undefined;
  className?: string;
}

export const LocaleName = ({ name, className = "" }: LocaleNameProps) => {
  const { i18n } = useTranslation();
  const locale = i18n.language;
  
  return <span className={className}>{getLocaleName(name, locale)}</span>;
};
