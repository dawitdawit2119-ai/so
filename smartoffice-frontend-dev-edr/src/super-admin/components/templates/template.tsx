export interface CreateTemplateTypes {
  sincerelyText: string,
  body: string,
  subject: string,
  key: string,
  name: {
    am: string,
    en: string

  }
}

export interface AdoptTemplateTypes {
  templateId: string,
  headerId: string,
  footerId: string,
}