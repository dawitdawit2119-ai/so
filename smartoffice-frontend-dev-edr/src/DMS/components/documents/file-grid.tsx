import type { DmsFile } from "../../types/dms";
import { FileCard } from "./file-card";

export function FileGrid({
  files,
  getActions,
}: {
  files: DmsFile[];
  getActions: (file: DmsFile) => {
    preview: () => void;
    details: () => void;
    star: () => void;
    move: () => void;
    rename: () => void;
    share: () => void;
    remove: () => void;
    download: () => void;
  };
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {files.map((f) => (
        <FileCard key={f.id} file={f} actions={getActions(f)} />
      ))}
    </div>
  );
}
