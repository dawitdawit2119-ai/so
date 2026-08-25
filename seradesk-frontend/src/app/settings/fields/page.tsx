"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { api, ApiError, type EntitySchemaResponse, type FieldDefinition } from "@/lib/api";
import { useToast } from "@/lib/toast";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorNote,
  Input,
  ListSkeleton,
  Modal,
  PageTitle,
  Select,
} from "@/components/ui";

const FIELD_TYPES = ["string", "number", "boolean", "date", "enum"];

export default function FieldSchemasPage() {
  const toast = useToast();
  const [schemas, setSchemas] = useState<EntitySchemaResponse[] | null>(null);
  const [selected, setSelected] = useState<EntitySchemaResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [entityName, setEntityName] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [fieldName, setFieldName] = useState("");
  const [fieldType, setFieldType] = useState("string");
  const [fieldRequired, setFieldRequired] = useState(false);
  const [fieldOptions, setFieldOptions] = useState("");

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(() => {
    api
      .get<EntitySchemaResponse[]>("/api/v2/schemas")
      .then((rows) => {
        setSchemas(rows);
        setSelected((current) => rows.find((r) => r.entityName === current?.entityName) ?? current);
      })
      .catch(fail);
  }, []);
  useEffect(reload, [reload]);

  const save = async (schema: EntitySchemaResponse, message: string) => {
    setBusy(true);
    setError(null);
    try {
      const saved = await api.post<EntitySchemaResponse>("/api/v2/schemas", schema);
      toast.success(message);
      setSelected(saved);
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const addField = () => {
    if (!selected || !fieldName.trim()) return;
    const field: FieldDefinition = {
      name: fieldName.trim(),
      type: fieldType,
      required: fieldRequired,
      options:
        fieldType === "enum"
          ? fieldOptions.split(",").map((o) => o.trim()).filter(Boolean)
          : null,
      defaultValue: null,
    };
    save(
      { ...selected, fields: [...(selected.fields ?? []).filter((f) => f.name !== field.name), field] },
      `Field "${field.name}" saved — no migration needed`,
    ).then(() => {
      setFieldName("");
      setFieldOptions("");
      setFieldRequired(false);
    });
  };

  const removeField = (name: string) => {
    if (!selected) return;
    save(
      { ...selected, fields: (selected.fields ?? []).filter((f) => f.name !== name) },
      `Field "${name}" removed`,
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <PageTitle>Field schemas</PageTitle>
          <p className="mt-1 text-sm text-ink-soft">
            Validation rules for the dynamic attributes on any entity — add or remove fields at
            runtime, no migrations ever.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus size={15} /> New schema
        </Button>
      </div>
      <ErrorNote message={error} />

      <div className="grid gap-4 lg:grid-cols-[280px,1fr]">
        <Card title="Entities">
          {schemas === null && <ListSkeleton rows={3} />}
          {schemas?.length === 0 && (
            <EmptyState message="No schemas yet — attributes are accepted freely until one exists." />
          )}
          <div className="space-y-2">
            {schemas?.map((schema) => (
              <button
                key={schema.entityName}
                onClick={() => setSelected(schema)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm shadow-sm transition-all ${
                  selected?.entityName === schema.entityName
                    ? "border-primary-400 bg-white shadow-glow"
                    : "border-outline bg-white hover:border-slate-300"
                }`}
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <SlidersHorizontal size={14} className="text-primary-600" /> {schema.entityName}
                </span>
                <span className="mt-1 block text-xs text-slate-400">
                  {(schema.fields ?? []).length} field{(schema.fields ?? []).length === 1 ? "" : "s"}
                </span>
              </button>
            ))}
          </div>
        </Card>

        {selected ? (
          <Card
            title={`Fields — ${selected.entityName}`}
            actions={
              <Button variant="danger" onClick={() => setDeleting(selected.entityName)}>
                <Trash2 size={14} /> Delete schema
              </Button>
            }
          >
            {(selected.fields ?? []).length === 0 && (
              <EmptyState message="No fields defined — everything is accepted for this entity." />
            )}
            <ul className="mb-5 divide-y divide-slate-100">
              {(selected.fields ?? []).map((field) => (
                <li key={field.name} className="flex items-center justify-between py-2.5 text-sm">
                  <span>
                    <span className="font-mono text-[13px] text-ink">{field.name}</span>
                    <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                      {field.type.toUpperCase()}
                    </span>
                    {field.required && (
                      <span className="ml-1.5 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                        REQUIRED
                      </span>
                    )}
                    {field.options && field.options.length > 0 && (
                      <span className="ml-2 text-xs text-slate-400">
                        {field.options.join(" · ")}
                      </span>
                    )}
                  </span>
                  <button
                    title="Remove field"
                    className="text-slate-300 transition-colors hover:text-rose-500"
                    disabled={busy}
                    onClick={() => removeField(field.name)}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="grid gap-2 sm:grid-cols-[1fr,140px,auto,auto]">
              <Input
                label="Field name"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                placeholder="priorityLevel, region…"
              />
              <Select label="Type" value={fieldType} onChange={(e) => setFieldType(e.target.value)}>
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
              <label className="flex items-end gap-2 pb-2.5 text-[13px] text-ink-soft">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 accent-primary-600"
                  checked={fieldRequired}
                  onChange={(e) => setFieldRequired(e.target.checked)}
                />
                Required
              </label>
              <div className="flex items-end">
                <Button variant="secondary" disabled={busy || !fieldName.trim()} onClick={addField}>
                  Add field
                </Button>
              </div>
            </div>
            {fieldType === "enum" && (
              <div className="mt-2">
                <Input
                  label="Allowed values (comma-separated)"
                  value={fieldOptions}
                  onChange={(e) => setFieldOptions(e.target.value)}
                  placeholder="LOW, MEDIUM, HIGH"
                />
              </div>
            )}
          </Card>
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/60 py-24 text-sm text-slate-400">
            Select an entity schema, or create one — e.g. “employee”, “letter”, “department”.
          </div>
        )}
      </div>

      {creating && (
        <Modal title="New entity schema" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Input
              label="Entity name"
              value={entityName}
              onChange={(e) => setEntityName(e.target.value)}
              placeholder="employee, letter, department…"
            />
            <ErrorNote message={error} />
            <Button
              className="w-full"
              disabled={busy || !entityName.trim()}
              onClick={() => {
                save(
                  { tenantId: "", entityName: entityName.trim(), fields: [] },
                  "Schema registered — now add fields",
                ).then(() => {
                  setCreating(false);
                  setEntityName("");
                });
              }}
            >
              Register schema
            </Button>
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete the "${deleting}" schema?`}
          message="Validation for this entity's attributes stops; existing data is untouched. This cannot be undone."
          confirmLabel="Delete schema"
          onConfirm={async () => {
            try {
              await api.del(`/api/v2/schemas/${deleting}`);
              toast.success("Schema deleted");
              setSelected(null);
              reload();
            } catch (e) {
              fail(e);
            }
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
