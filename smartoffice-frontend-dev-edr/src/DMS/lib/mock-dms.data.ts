import type { DmsFile, DmsFolder, DmsVersion } from "../types/dms";

// const now = () => new Date().toISOString();
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const hoursAgo = (n: number) => new Date(Date.now() - n * 3600000).toISOString();

export const mockFolders: DmsFolder[] = [
  {
    id: "f_root_hr",
    name: "HR",
    parentId: null,
    createdAt: daysAgo(40),
    updatedAt: daysAgo(2),
    ownerName: "System",
    visibility: "group",
  },
  {
    id: "f_root_finance",
    name: "Finance",
    parentId: null,
    createdAt: daysAgo(35),
    updatedAt: daysAgo(4),
    ownerName: "System",
    visibility: "group",
  },
  {
    id: "f_root_legal",
    name: "Legal",
    parentId: null,
    createdAt: daysAgo(25),
    updatedAt: daysAgo(1),
    ownerName: "System",
    visibility: "group",
    isStarred: true,
  },
  {
    id: "f_hr_contracts",
    name: "Contracts",
    parentId: "f_root_hr",
    createdAt: daysAgo(20),
    updatedAt: daysAgo(3),
    ownerName: "HR Team",
    visibility: "group",
  },
];

export const mockFiles: any[] = [
  {
    id: "file_1",
    folderId: null,
    name: "company_policy.docx",
    fileType: "docx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeBytes: 1_240_000,
    createdAt: daysAgo(15),
    updatedAt: hoursAgo(5),
    ownerName: "Nazif Jemal",
    visibility: "group",
    isStarred: true,
  },
  {
    id: "file_2",
    folderId: "f_root_finance",
    name: "invoice_2024.xlsx",
    fileType: "xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    sizeBytes: 1_800_000,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(1),
    ownerName: "Finance Team",
    visibility: "group",
  },
  {
    id: "file_3",
    folderId: "f_root_legal",
    name: "contract.pdf",
    fileType: "pdf",
    mimeType: "application/pdf",
    sizeBytes: 2_400_000,
    createdAt: daysAgo(8),
    updatedAt: hoursAgo(2),
    ownerName: "Legal Team",
    visibility: "shared",
  },
  {
    id: "file_4",
    folderId: "f_root_hr",
    name: "report_Q3.docx",
    fileType: "docx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeBytes: 3_200_000,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(2),
    ownerName: "HR Team",
    visibility: "group",
  },
  {
    id: "file_5",
    folderId: "f_root_hr",
    name: "presentation.pptx",
    fileType: "pptx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    sizeBytes: 5_100_000,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(3),
    ownerName: "HR Team",
    visibility: "group",
  },
];

export const mockVersions: DmsVersion[] = [
  {
    id: "v_1",
    fileId: "file_1",
    version: 1,
    createdAt: daysAgo(15),
    createdBy: "Nazif Jemal",
    note: "Initial draft",
  },
  {
    id: "v_2",
    fileId: "file_1",
    version: 2,
    createdAt: daysAgo(6),
    createdBy: "HR Team",
    note: "Reviewed & updated",
  },
  {
    id: "v_3",
    fileId: "file_1",
    version: 3,
    createdAt: hoursAgo(5),
    createdBy: "Nazif Jemal",
    note: "Final changes",
  },
];
