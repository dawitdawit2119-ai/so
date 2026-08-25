export interface PrefixSuffixName {
  am: string;
  en: string;
}

export interface PrefixSuffixItem {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: PrefixSuffixName;
}

export interface PrefixSuffixResponse {
  count: number;
  items: PrefixSuffixItem[];
}
