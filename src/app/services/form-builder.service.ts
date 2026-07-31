import { Injectable, computed, signal } from "@angular/core";
import {
  FormArray,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from "@angular/forms";
import {
  FIELD_TYPE_DEFINITIONS,
  FieldConfig,
  FieldType,
  FormSchema,
} from "../models/field-config.model";

let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}
// function nextId(prefix: string): string {
//   return `${prefix}_${crypto.randomUUID()}`;
// }

/** Turns "Text Field 2" -> "text_field_2" so it is safe to use as a form control key */
function slugify(label: string): string {
  return (
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "field"
  );
}

@Injectable({ providedIn: "root" })
export class FormBuilderService {
  private readonly _schema = signal<FormSchema>({
    title: "Untitled Form",
    description: "",
    fields: [],
  });

  private readonly _selectedFieldId = signal<string | null>(null);

  readonly schema = this._schema.asReadonly();
  readonly selectedFieldId = this._selectedFieldId.asReadonly();

  readonly selectedField = computed<FieldConfig | null>(() => {
    const id = this._selectedFieldId();
    if (!id) return null;
    return findField(this._schema().fields, id) ?? null;
  });

  readonly jsonSchema = computed(() => JSON.stringify(this._schema(), null, 2));

  // ---------- Schema-level ----------

  setTitle(title: string): void {
    this._schema.update((s) => ({ ...s, title }));
  }

  setDescription(description: string): void {
    this._schema.update((s) => ({ ...s, description }));
  }

  loadSchema(schema: FormSchema): void {
    this._schema.set(schema);
    this._selectedFieldId.set(null);
  }

  resetSchema(): void {
    this._schema.set({ title: "Untitled Form", description: "", fields: [] });
    this._selectedFieldId.set(null);
  }

  // ---------- Field CRUD ----------

  createField(type: FieldType): FieldConfig {
    const def = FIELD_TYPE_DEFINITIONS.find((d) => d.type === type)!;
    const label = def.defaults.label ?? def.label;
    return {
      id: nextId("field"),
      type,
      key: slugify(label),
      label,
      required: false,
      layout: {
        width: "100%",
      },
      ...def.defaults,
    } as FieldConfig;
  }

  /** Adds a new field (of `type`) at `index` into the root list or into a section's children */
  addField(type: FieldType, index: number, parentId?: string): FieldConfig {
    const field = this.createField(type);
    this._schema.update((s) => {
      const fields = cloneFields(s.fields);
      const list = parentId ? findField(fields, parentId)?.children : fields;
      if (!list) return s;
      list.splice(index, 0, field);
      return { ...s, fields };
    });
    this._selectedFieldId.set(field.id);
    return field;
  }

  removeField(id: string): void {
    this._schema.update((s) => {
      const fields = cloneFields(s.fields);
      removeFieldById(fields, id);
      return { ...s, fields };
    });
    if (this._selectedFieldId() === id) {
      this._selectedFieldId.set(null);
    }
  }

  duplicateField(id: string): void {
    this._schema.update((s) => {
      const fields = cloneFields(s.fields);
      const loc = findFieldWithParent(fields, id);
      if (!loc) return s;
      const copy: FieldConfig = {
        ...structuredCloneField(loc.field),
        id: nextId("field"),
        key: `${loc.field.key}_copy`,
      };
      loc.list.splice(loc.index + 1, 0, copy);
      return { ...s, fields };
    });
  }

  updateField(id: string, patch: Partial<FieldConfig>): void {
    this._schema.update((s) => {
      const fields = cloneFields(s.fields);
      const field = findField(fields, id);
      if (!field) return s;
      Object.assign(field, patch);
      return { ...s, fields };
    });
  }

  /** Move a field within the same list (root or a section's children) */
  moveField(
    parentId: string | undefined,
    fromIndex: number,
    toIndex: number,
  ): void {
    this._schema.update((s) => {
      const fields = cloneFields(s.fields);
      const list = parentId ? findField(fields, parentId)?.children : fields;
      if (!list) return s;
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      return { ...s, fields };
    });
  }

  /** Move a field from one list to another (e.g. dragging into/out of a section) */
  transferField(
    fromParentId: string | undefined,
    toParentId: string | undefined,
    fromIndex: number,
    toIndex: number,
  ): void {
    this._schema.update((s) => {
      const fields = cloneFields(s.fields);
      const fromList = fromParentId
        ? findField(fields, fromParentId)?.children
        : fields;
      const toList = toParentId
        ? findField(fields, toParentId)?.children
        : fields;
      if (!fromList || !toList) return s;
      const [moved] = fromList.splice(fromIndex, 1);
      toList.splice(toIndex, 0, moved);
      return { ...s, fields };
    });
  }

  selectField(id: string | null): void {
    this._selectedFieldId.set(id);
  }

  // ---------- Reactive form generation ----------

  /** Builds a live Angular FormGroup (with validators) from the current schema */
  buildFormGroup(fields: FieldConfig[] = this._schema().fields): FormGroup {
    const group = new FormGroup({});
    for (const field of fields) {
      if (field.type === "section") {
        group.addControl(field.key, this.buildFormGroup(field.children ?? []));
        continue;
      }
      const validators = this.buildValidators(field);
      const initial =
        field.defaultValue ?? (field.type === "checkbox" ? false : "");
      group.addControl(
        field.key,
        new FormControl(
          { value: initial, disabled: !!field.disabled },
          { validators },
        ),
      );
    }
    return group;
  }
  //consider using a switch for type-specific validators

  private buildValidators(field: FieldConfig): ValidatorFn[] {
    const validators: ValidatorFn[] = [];
    if (field.required) validators.push(Validators.required);
    if (field.minLength != null)
      validators.push(Validators.minLength(field.minLength));
    if (field.maxLength != null)
      validators.push(Validators.maxLength(field.maxLength));
    if (field.min != null) validators.push(Validators.min(field.min));
    if (field.max != null) validators.push(Validators.max(field.max));
    if (field.pattern) validators.push(Validators.pattern(field.pattern));
    // ✅ Email format check
    if (field.type === "email") validators.push(Validators.email);
    return validators;
  }
}

// ---------- Pure helper functions (kept outside the class for clarity) ----------

function cloneFields(fields: FieldConfig[]): FieldConfig[] {
  return fields.map(structuredCloneField);
}

function structuredCloneField(field: FieldConfig): FieldConfig {
  return {
    ...field,
    options: field.options ? field.options.map((o) => ({ ...o })) : undefined,
    children: field.children
      ? field.children.map(structuredCloneField)
      : undefined,
  };
}

function findField(fields: FieldConfig[], id: string): FieldConfig | undefined {
  for (const f of fields) {
    if (f.id === id) return f;
    if (f.children) {
      const found = findField(f.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

function findFieldWithParent(
  fields: FieldConfig[],
  id: string,
): { list: FieldConfig[]; index: number; field: FieldConfig } | undefined {
  for (let i = 0; i < fields.length; i++) {
    if (fields[i].id === id)
      return { list: fields, index: i, field: fields[i] };
    if (fields[i].children) {
      const found = findFieldWithParent(fields[i].children!, id);
      if (found) return found;
    }
  }
  return undefined;
}

function removeFieldById(fields: FieldConfig[], id: string): boolean {
  const index = fields.findIndex((f) => f.id === id);
  if (index !== -1) {
    fields.splice(index, 1);
    return true;
  }
  for (const f of fields) {
    if (f.children && removeFieldById(f.children, id)) return true;
  }
  return false;
}
