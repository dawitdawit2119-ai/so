export type OnlyOfficeDocumentType = "word" | "cell" | "slide";

export type OnlyOfficeConfig = {
  documentType: OnlyOfficeDocumentType;
  document: {
    title: string;
    url: string;
    fileType: string;
    key: string;
    permissions?: {
      edit?: boolean;
      download?: boolean;
      print?: boolean;
      review?: boolean;
      comment?: boolean;
      fillForms?: boolean;
      copy?: boolean;
    };
  };
  editorConfig: {
    mode: "edit" | "view";
    lang?: string;
    callbackUrl: string;
    user?: { id: string; name: string };
    customization?: {
      autosave?: boolean;
      forcesave?: boolean;
      compactHeader?: boolean;
      compactToolbar?: boolean;
      toolbarNoTabs?: boolean;
      uiTheme?: "theme-light" | "theme-dark";
    };
  };
  token?: string;
};
