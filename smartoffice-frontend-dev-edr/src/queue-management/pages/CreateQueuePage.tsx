import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnitContext } from "@/shared/context/UnitContext";
import { useQueueMutations } from "@/queue-management/hooks/useQueue";
import { GenericForm } from "@/performance-management/utils/generic-form";
import { FormField } from "@/performance-management/utils/shared-field-types";
import { useTranslation } from "react-i18next";
import { TopBar } from "@/layout/TopBar";
import { useMemo } from "react";

// Validation schema factory
const createQueueFormSchema = (t: (key: string) => string) =>
  z.object({
    customerNameEn: z
      .string()
      .min(2, t("queueManagement.validationCustomerNameMin"))
      .max(100, t("queueManagement.validationCustomerNameMax"))
      .regex(
        /^[a-zA-Z\s]+$/,
        t("queueManagement.validationCustomerNameLetters")
      ),
    customerNameAm: z
      .string()
      .min(2, t("queueManagement.validationCustomerNameAmMin"))
      .max(100, t("queueManagement.validationCustomerNameAmMax")),
    customerPhone: z
      .string()
      .regex(
        /^(09|07|\+2519|\+2517)\d{8}$/,
        t("queueManagement.validationPhoneNumber")
      ),
    date: z.date({
      required_error: t("queueManagement.validationDateRequired"),
      invalid_type_error: t("queueManagement.validationDateInvalid"),
    }),
  });

interface QueueFormValues {
  customerNameEn: string;
  customerNameAm: string;
  customerPhone: string;
  date: Date;
}

export const CreateQueuePage = () => {
  const navigate = useNavigate();
  const { serviceId } = useParams<{ serviceId: string }>();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();

  // Get current language
  const currentLanguage = i18n.language || "am";
  const isAmharic = currentLanguage === "am";

  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const unitContext = useUnitContext();
  const unitsQuery = unitContext?.getList(organizationId!, {
    take: 300,
    skip: 0,
  });
  const unitId = unitsQuery?.data?.data?.items?.[0]?.id;

  const { create } = useQueueMutations();

  const form = useForm<QueueFormValues>({
    resolver: zodResolver(createQueueFormSchema(t)),
    defaultValues: {
      customerNameEn: "",
      customerNameAm: "",
      customerPhone: "",
      date: new Date(),
    },
    mode: "onChange",
  });

  const queueFormFields: FormField<QueueFormValues>[] = useMemo(
    () => [
      {
        name: "customerNameEn",
        label: t("queueManagement.customerNameEnglish"),
        type: "text",
        placeholder: t("queueManagement.enterCustomerName"),
        required: true,
      },
      {
        name: "customerNameAm",
        label: t("queueManagement.customerNameAmharic"),
        type: "text",
        placeholder: t("queueManagement.enterCustomerNameAmharic"),
        required: true,
      },
      {
        name: "customerPhone",
        label: t("queueManagement.phoneNumber"),
        type: "text",
        placeholder: t("queueManagement.enterPhoneNumber"),
        required: true,
      },
      {
        name: "date",
        label: t("queueManagement.serviceDate"),
        type: isAmharic ? "habesha-date" : "date",
        placeholder: t("queueManagement.selectDate"),
        required: false,
        disabled: true,
        language: isAmharic ? "am" : "en",
      },
    ],
    [t, isAmharic]
  );

  const handleSubmit = async (values: QueueFormValues) => {
    if (!serviceId || !unitId) {
      return;
    }

    const dto = {
      date: new Date(values.date).toISOString(),
      serviceId: serviceId,
      customerName: {
        en: values.customerNameEn,
        am: values.customerNameAm,
      },
      customerPhone: values.customerPhone,
      unitId: unitId,
    };

    create.mutate(dto, {
      onSuccess: () => {
        navigate("/queues-registration");
      },
    });
  };

  return (
    <>
      <TopBar />
      <div className="min-h-screen bg-gray-50 p-6 pt-20">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <Button
              onClick={() => navigate(-1)}
              variant="ghost"
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t("queueManagement.back")}
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              {t("queueManagement.createQueue")}
            </h1>
            <p className="text-gray-600">
              {t("queueManagement.registerNewCustomer")}
            </p>
          </div>

          {/* Form Card */}
          <Card className="bg-white shadow-sm">
            <CardHeader className="border-b">
              <CardTitle className="text-xl font-semibold">
                {t("queueManagement.queueRegistration")}
              </CardTitle>
              <div className="mt-2 text-sm text-gray-600">
                {isAmharic
                  ? t(
                      "queueManagement.usingHabeshaCalendar",
                      "Using Habesha Calendar"
                    )
                  : t(
                      "queueManagement.usingGregorianCalendar",
                      "Using Gregorian Calendar"
                    )}
              </div>
            </CardHeader>

            <CardContent className="p-6">
              <GenericForm<QueueFormValues>
                form={form}
                fields={queueFormFields}
                onSubmit={handleSubmit}
                onCancel={() => navigate(-1)}
                submitButtonText={t("queueManagement.createQueue")}
                cancelButtonText={t("queueManagement.cancel")}
                successMessage={t("queueManagement.queueCreatedSuccess")}
                errorMessage={t("queueManagement.queueCreatedError")}
                resetOnSuccess={false}
                isSubmitting={create.isPending}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};
