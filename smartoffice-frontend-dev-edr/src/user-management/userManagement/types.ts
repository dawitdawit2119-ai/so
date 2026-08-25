export interface Entity {
  id: string;
  name: Name;
}

export interface Name {
  am: string;
  en: string;
}

export interface Employee {
  id: string;
  name: { am: string; en: string };
  email?: string;
  role?: string;
  title?: string;
  phone?: string;
  inviteStatus?: "Pending" | "Accepted" | "Not Invited";
}
