import { Spinner } from "@/shared/common/ui/sppiner";

const FullPageSpinner = () => (
  <div className="w-full h-[80vh] flex items-center justify-center">
    <Spinner size="large" className="text-primary" />
  </div>
);

export default FullPageSpinner;
