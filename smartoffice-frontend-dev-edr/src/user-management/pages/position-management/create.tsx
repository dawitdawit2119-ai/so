import { CreatePositionForm } from "@/user-management/components/position-management/CreatePositionForm";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { t } from "i18next";

const CreatePositionPage = () => {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t("contentManagement.createPermission")}</CardTitle>
        </CardHeader>
        <CardContent>
          <CreatePositionForm />
        </CardContent>
      </Card>
    </div>
  );
};

export default CreatePositionPage;
