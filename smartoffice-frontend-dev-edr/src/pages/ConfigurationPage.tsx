import EscalationConfigurationPage from "./EscalationConfigurationPage";
import PositionConfigurationPage from "./PositionConfigurationPage";
import UnitConfigurationPage from "./UnitConfigurationPage";
import AttachmentSignature from "./AttachmentSignature";

const ConfigurationPage = () => {
  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <PositionConfigurationPage />
        <UnitConfigurationPage />
        <EscalationConfigurationPage />
        <AttachmentSignature />
      </div>
    </div>
  );
};

export default ConfigurationPage;
