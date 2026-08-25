export interface RecordVerificationDto {
  id: string;
  dispatchedDate: Date | null;
  referenceNumber: string;
  preferredLanguage: string;
  recordTypeKey: string;
  content: {
    id: string;
    version: string;
    subject: string;
    receiverEmployees: {
      id: string;
      employeePosition: {
        id: string;
        position: {
          id: string;
          name: {
            en: string;
            am: string;
          };
        };
      };
    }[];
    receiverPositions: {
      id: string;
      position: {
        id: string;
        name: {
          en: string;
          am: string;
        };
      };
    }[];
    nonSmartOfficeReceivers: string[];
  }[];
  initiator: {
    id: string;
    employee: {
      id: string;
      name: {
        en: string;
        am: string;
      };
    };
  };
}
