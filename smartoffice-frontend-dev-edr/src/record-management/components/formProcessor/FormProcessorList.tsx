import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FilePlus2, FileStack } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import FormProcessingTabs from "./FormProcessingTabs";

/**
 * Form Processor hub for the two-phase payment request workflow.
 * Routes into Phase 1 / Phase 2 screens (both POST /request-form-workflows/submit).
 */
export const FormProcessorList: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          {t("header.navigation.formProcessor", "Form Processor")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t(
            "formProcessor.subtitle",
            "Submit payment requests or produce a finance payment summary",
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-center gap-2 font-medium">
            <FilePlus2 className="h-5 w-5" />
            {t("requestForm.payment.submitTitle", "Submit Payment Request")}
          </div>
          <p className="text-sm text-muted-foreground">
            {t(
              "requestForm.payment.submitSubtitle",
              "Select DMS payment forms. No cover letter is created — forms go through Checked and Approved, then hand off to Finance.",
            )}
            {" "}Pick the request type on the form to switch — e.g. Travel Advance.
          </p>
          <Button asChild>
            <Link to="/record-management/requests/payment/submit">
              {t("requestForm.payment.openSubmit", "Open submit")}
            </Link>
          </Button>
        </div>

        {/* <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-center gap-2 font-medium">
            <FileStack className="h-5 w-5" />
            {t("requestForm.payment.produceTitle", "Produce Payment Summary")}
          </div>
          <p className="text-sm text-muted-foreground">
            {t(
              "requestForm.payment.produceSubtitle",
              "Select shared payment forms and a summary document, then submit with your cover letter.",
            )}
          </p>
          <Button asChild variant="secondary">
            <Link to="/record-management/requests/payment/produce-summary">
              {t("requestForm.payment.openProduce", "Open produce summary")}
            </Link>
          </Button>
        </div> */}
      </div>

      <FormProcessingTabs />
    </div>
  );
};

export default FormProcessorList;
