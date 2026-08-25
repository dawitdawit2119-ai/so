import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FolderPlus,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Loader2,
  Home,
  ChevronRight,
  Check,
  X,
  Folder,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/common/ui/button";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";
import { Separator } from "@/shared/common/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/shared/common/ui/dialog";

import { createFolder } from "@/DMS/api/folders.api";
import { useTranslation } from "react-i18next";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function parsePathSplat(splat?: string) {
  return String(splat || "")
    .split("/")
    .map((x) => x.trim())
    .filter(Boolean);
}

function buildBrowseUrl(pathIds: string[]) {
  if (!pathIds.length) return "/dms/browse";
  return `/dms/browse/${pathIds.join("/")}`;
}

function slugify(v: string) {
  return String(v || "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function ModalShell({
  open,
  onClose,
  tone = "primary",
  title,
  description,
  chips,
  children,
  footerLeft,
  footerRight,
  busy,
}: {
  open: boolean;
  onClose: () => void;
  tone?: "primary" | "success" | "warning";
  title: string;
  description?: string;
  chips?: React.ReactNode;
  children: React.ReactNode;
  footerLeft?: React.ReactNode;
  footerRight?: React.ReactNode;
  busy?: boolean;
}) {
  const getColors = () => {
    if (tone === "success") {
      return {
        background: "bg-[#107C41]/5",
        border: "border-[#107C41]/20",
        text: "text-[#107C41]",
        hover: "hover:bg-[#107C41]/10",
      };
    } else if (tone === "warning") {
      return {
        background: "bg-[#D24726]/5",
        border: "border-[#D24726]/20",
        text: "text-[#D24726]",
        hover: "hover:bg-[#D24726]/10",
      };
    }
    return {
      background: "bg-dms-accent/5",
      border: "border-dms-accent/20",
      text: "text-dms-accent",
      hover: "hover:bg-dms-accent/10",
    };
  };

  const colors = getColors();

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,500px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-dms-border bg-dms-surface p-0 shadow-2xl">
        <div className="border-b border-dms-border bg-dms-hover px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <DialogTitle className="truncate text-lg font-semibold text-dms-text-strong">
                {title}
              </DialogTitle>
              {description ? (
                <DialogDescription className="mt-1 text-sm text-dms-text-secondary">
                  {description}
                </DialogDescription>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={!!busy}
              className="h-8 w-8 rounded-md border border-dms-border bg-dms-surface text-dms-text-secondary hover:bg-dms-hover flex items-center justify-center"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {chips ? <div className="mt-3 flex flex-wrap items-center gap-2">{chips}</div> : null}
        </div>

        <div className="px-6 py-5">{children}</div>

        {(footerLeft || footerRight) ? (
          <DialogFooter className="border-t border-dms-border bg-dms-surface px-6 py-4">
            <div className="flex w-full items-center justify-between">
              <div className="text-xs text-dms-text-secondary">{footerLeft}</div>
              <div className="flex gap-2">{footerRight}</div>
            </div>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Chip({
  children,
  tone = "muted",
}: {
  children: React.ReactNode;
  tone?: "muted" | "primary" | "success" | "warning";
}) {
  const base = "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium";
  const styles =
    tone === "primary"
      ? "bg-dms-accent text-white"
      : tone === "success"
      ? "bg-[#107C41] text-white"
      : tone === "warning"
      ? "bg-[#D24726] text-white"
      : "bg-dms-hover text-dms-text-secondary";
  return <span className={cn(base, styles)}>{children}</span>;
}

export default function CreateFolderInPathPage() {
  const navigate = useNavigate();
  const params = useParams();
  const splat = (params as any)["*"] as string | undefined;
  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);

  const parentId = pathIds.length ? pathIds[pathIds.length - 1] : null;

  const [folderName, setFolderName] = React.useState("");
  const [saving, setSaving] = React.useState(false);
    const { t } = useTranslation();
const { handleError } = useErrorHandler(t);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [successOpen, setSuccessOpen] = React.useState(false);

  const canCreate = !!folderName.trim() && !saving;

  const handleBackToFiles = () => {
    navigate(buildBrowseUrl(pathIds));
  };

  async function submitCreate() {
    if (!canCreate) return;

    try {
      setSaving(true);

      const payload = {
        name: { 
          en: folderName.trim(), 
          am: folderName.trim() 
        },
        slug: slugify(folderName.trim()),
        parentId: parentId ?? null,
      };

      await createFolder(payload as any);

      toast.success(`Folder "${folderName}" created`);
      setConfirmOpen(false);
      setSuccessOpen(true);
    } catch (e: any) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  const previewName = folderName.trim() || "New folder";

  return (
    <div className="w-full h-screen bg-dms-surface overflow-hidden">
      <ModalShell
        open={confirmOpen}
        onClose={() => (saving ? null : setConfirmOpen(false))}
        tone="primary"
        title="Create new folder"
        description="Review the details before creating."
        chips={
          <>
            <Chip tone="muted">
              <Folder className="h-3.5 w-3.5" />
              Folder
            </Chip>
          </>
        }
        footerLeft="Microsoft 365 • Create"
        footerRight={
          <>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setConfirmOpen(false)} 
              disabled={saving}
              className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={submitCreate}
              disabled={!canCreate}
              className="bg-dms-accent text-white hover:bg-dms-accent-hover"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating…
                </>
              ) : (
                "Create"
              )}
            </Button>
          </>
        }
        busy={saving}
      >
        <div className="space-y-4">
          <div className="rounded-md border border-dms-border bg-dms-bg p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#E1F5FE]">
                <Folder className="h-5 w-5 text-dms-accent" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-dms-text-strong">{previewName}</div>
                <div className="text-xs text-dms-text-secondary">New folder</div>
              </div>
            </div>
          </div>

          <div className="rounded-md border border-dms-border bg-dms-bg p-3">
            <div className="text-xs font-semibold text-dms-text-secondary uppercase mb-1">Location</div>
            <div className="text-sm text-dms-text-strong">
              {parentId ? "Inside current folder" : "In your files (root)"}
            </div>
          </div>
        </div>
      </ModalShell>

      <ModalShell
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        tone="success"
        title="Folder created"
        description="Your folder has been created successfully."
        chips={
          <>
            <Chip tone="success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Success
            </Chip>
          </>
        }
        footerLeft="Microsoft 365 • Done"
        footerRight={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSuccessOpen(false);
                handleBackToFiles();
              }}
              className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
            >
              Back to files
            </Button>
            <Button
              type="button"
              className="bg-[#107C41] text-white hover:bg-[#0E6A38]"
              onClick={() => {
                setSuccessOpen(false);
                setFolderName("");
              }}
            >
              Create another
            </Button>
          </>
        }
      >
        <div className="rounded-md border border-[#107C41]/20 bg-[#107C41]/5 p-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#107C41]">
            <Check className="h-6 w-6 text-white" />
          </div>
          <div className="text-sm font-semibold text-dms-text-strong">"{previewName}" created</div>
          <div className="mt-1 text-sm text-dms-text-secondary">You can now add files to this folder.</div>
        </div>
      </ModalShell>

      <div className="flex flex-col h-screen">
        <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 md:px-8 py-3">
            <div className="flex items-center gap-1 text-sm text-dms-text-secondary min-w-0 mb-2">
              <button
                type="button"
                onClick={handleBackToFiles}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong"
              >
                <Home className="h-4 w-4" />
                <span>Files</span>
              </button>
              <ChevronRight className="h-4 w-4 text-dms-text-disabled" />
              <span className="text-dms-text-strong font-semibold">New folder</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold text-dms-text-strong">Create new folder</h1>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleBackToFiles}
                disabled={saving}
                className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-2xl px-4 sm:px-6 md:px-8 py-8">
            <Card className="border border-dms-border bg-dms-surface shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#E1F5FE]">
                      <FolderPlus className="h-6 w-6 text-dms-accent" />
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-dms-text-strong">New Folder</div>
                      <div className="text-sm text-dms-text-secondary">
                        {parentId ? "Create inside current folder" : "Create in your files"}
                      </div>
                    </div>
                  </div>

                  <Separator className="bg-dms-surface-secondary" />

                  <div className="space-y-3">
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-dms-text-strong">Folder name</div>
                      <div className="relative">
                        <Input
                          value={folderName}
                          onChange={(e) => setFolderName(e.target.value)}
                          placeholder="Enter folder name"
                          className="h-12 rounded-md border border-dms-border px-4 text-dms-text-strong focus:border-dms-accent focus:ring-1 focus:ring-dms-ring"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && canCreate) {
                              setConfirmOpen(true);
                            }
                          }}
                          autoFocus
                        />
                        <div className="mt-2 text-xs text-dms-text-secondary">
                          The folder will be created with this name.
                        </div>
                      </div>
                    </div>

                    <div className="rounded-md border border-dms-border bg-dms-bg p-3">
                      <div className="text-xs font-semibold text-dms-text-secondary uppercase mb-1">
                        Location
                      </div>
                      <div className="text-sm text-dms-text-strong flex items-center gap-2">
                        <Folder className="h-4 w-4 text-dms-text-secondary" />
                        {parentId ? "Current folder" : "Your files (root)"}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border border-dms-border bg-dms-bg p-4">
                    <div className="text-sm font-semibold text-dms-text-strong mb-3">Preview</div>
                    <div className="flex items-center gap-3 rounded-md border border-dms-border bg-dms-surface p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#E1F5FE]">
                        <Folder className="h-5 w-5 text-dms-accent" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-dms-text-strong">
                          {folderName.trim() || "New folder"}
                        </div>
                        <div className="text-xs text-dms-text-secondary">Folder</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBackToFiles}
                      disabled={saving}
                      className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                    >
                      Cancel
                    </Button>

                    <Button
                      type="button"
                      className="bg-dms-accent text-white hover:bg-dms-accent-hover disabled:bg-dms-hover disabled:text-dms-text-disabled"
                      disabled={!canCreate}
                      onClick={() => setConfirmOpen(true)}
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating…
                        </>
                      ) : (
                        <>
                          <FolderPlus className="mr-2 h-4 w-4" />
                          Create folder
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 rounded-md border border-dms-border bg-dms-bg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-dms-text-secondary" />
                <div className="text-sm font-medium text-dms-text-strong">Tips</div>
              </div>
              <ul className="space-y-1 text-sm text-dms-text-secondary">
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-dms-accent mt-1.5"></div>
                  <span>Use clear, descriptive names for easy organization</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-dms-accent mt-1.5"></div>
                  <span>You can create subfolders inside this folder later</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-dms-accent mt=1.5"></div>
                  <span>Drag and drop files into the folder after creation</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}