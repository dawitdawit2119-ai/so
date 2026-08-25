export interface CreateTemplateTypes {
  id?: string;
  sincerelyText: string;
  body: string;
  subject: string;
  key: string;
  name: {
    am: string;
    en: string;
  };
  locale: "am" | "en";
}
