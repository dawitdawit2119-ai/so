/* eslint-disable @typescript-eslint/no-explicit-any */

export type DmsEditorRole = "viewer" | "reviewer" | "editor";

export function getOnlyOfficePermissions(role: DmsEditorRole): any {
  switch (role) {
    case "viewer":
      return { edit: false, download: true, print: true, comment: true, fillForms: false };
    case "reviewer":
      return { edit: false, review: true, comment: true, download: true, print: true, fillForms: true };
    case "editor":
    default:
      return { edit: true, review: true, comment: true, download: true, print: true, fillForms: true };
  }
}
