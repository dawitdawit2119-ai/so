import Delegations from "@/record-management/components/delegation/delegations";
import React from "react";

const DelegationRecordsPage: React.FC = () => {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <Delegations />
    </div>
  );
};

export default DelegationRecordsPage;
