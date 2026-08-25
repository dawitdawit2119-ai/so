import { Label } from "@/shared/common/ui/label";
import { Outlet } from "react-router-dom";

const ViewIncomingLayout = () => {
  return (
    <>
      <Label className="mb-4  text-xl">Incoming Record</Label>
      <Outlet />
    </>
  );
};

export default ViewIncomingLayout;
