import type {
  ReceiverEmployeeDto,
  ReceiverPositionDto,
} from "@/record-management/dto/userRecords/userRecordsDto";

export interface LocalizedValue {
  en?: string;
  am?: string;
}

/**
 * Free-text receiver used by non-smart / external record types, where the
 * receiver is not a structured employee/position but a plain office name.
 */
export interface NonSmartReceiver {
  id?: string;
  name?: string;
  isCc?: boolean;
  isForYourReference?: boolean;
}

/** Unit-level receiver, present on external records. */
export interface ReceivingUnit {
  unit?: {
    name?: LocalizedValue;
    key?: string;
  };
}

/**
 * A single record-content version. Mirrors the backend RecordContentDto for
 * the fields the All Records tab consumes. Receiver info lives in different
 * shapes depending on record type:
 *  - internal / internal_memo  -> receiverEmployees + receiverPositions
 *  - external / non_smart_*     -> nonSmartOfficeReceivers / nonSmartReceivers
 */
export interface AllRecordContent {
  subject?: string | LocalizedValue;
  description?: string | LocalizedValue;
  receiverEmployees?: ReceiverEmployeeDto[];
  receiverPositions?: ReceiverPositionDto[];
  nonSmartReceivers?: NonSmartReceiver[];
  nonSmartOfficeReceivers?: string[];
}

export interface Initiator {
  id?: string;
  employee?: {
    id?: string;
    name?: LocalizedValue;
  };
  position?: {
    id?: string;
    name?: LocalizedValue;
  };
}

export interface AllRecord {
  id: string;
  content: AllRecordContent[];
  referenceNumber?: string;
  subject?: string | LocalizedValue;
  recordType?: string | LocalizedValue;
  recordTypeKey?: string;
  status?: string;
  statusKey?: string;
  sender?: string | LocalizedValue;
  initiator?: Initiator;
  receivingUnits?: ReceivingUnit[];
  createdAt?: string;
  updatedAt?: string;
  description?: string;
}

export interface AllRecordsResponse {
  count: number;
  items: AllRecord[];
}

export interface AllRecordsParams {
  take?: number;
  skip?: number;
  search?: string;
  unitId: string;
  orderBy?: string;
  referenceNumber?: string;
  subject?: string;
  sender?: string;
  status?: string;
  recordType?: string;
  fromCreatedAt?: string;
  toCreatedAt?: string;
}

export type RecordDirection = "incoming" | "outgoing";
