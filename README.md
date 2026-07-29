# Angular Form Builder

A drag-and-drop dynamic form builder built with **Angular 17 (standalone components)**,
**Angular Material**, and the **Angular CDK Drag & Drop** module. Design a form visually,
preview it as a live reactive form, and export/import it as JSON — the same JSON schema
can be fed into `<app-dynamic-form>` anywhere else in your app (or another app entirely)
to render the same form.

## Features

- **Drag & drop palette → canvas**, with reordering and drag-into/out-of sections
- **9 field types**: text, number, textarea, select (dropdown), radio group, checkbox,
  date picker, file upload, and section (nestable group)
- **Properties panel** to edit label, control key, placeholder, hint, required, validation
  (min/max length, min/max value, regex pattern), and options for select/radio
- **Live Preview tab**: renders a fully working Angular Reactive Form (with validation)
  from the current design
- **JSON Schema tab**: view, copy, download, or import the form as JSON
- **Reusable `DynamicFormComponent`**: drop it anywhere and pass it a `FormSchema` (or an
  existing `FormGroup`) to render the same form outside the builder

## Getting started

```bash
npm install
npm start
```

This runs `ng serve -o`, which opens `http://localhost:4200` in your browser.

To build for production:

```bash
npm run build
```

Output goes to `dist/dynamic-form-builder`.

## Project structure

```
src/app/
├── models/
│   └── field-config.model.ts       # FieldConfig, FormSchema, FIELD_TYPE_DEFINITIONS
├── services/
│   └── form-builder.service.ts     # Signal-based state, CRUD, FormGroup generation
├── builder/
│   ├── form-builder.component.ts   # Toolbar + Design/Preview/JSON tabs (main shell)
│   ├── field-palette/              # Draggable list of field types
│   ├── form-canvas/                # Drop target, reordering, nested sections
│   ├── field-properties/           # Edit the selected field's settings
│   └── json-view/                  # Copy / download / import JSON schema
└── dynamic-form/
    ├── dynamic-form.component.ts   # Recursively renders a FormSchema
    └── dynamic-field/              # Renders one Material control per field type
```

## How it works

1. **`FieldConfig` / `FormSchema`** (`models/field-config.model.ts`) define the JSON shape
   of a field and a form. `FIELD_TYPE_DEFINITIONS` describes each field type's palette
   icon/label and default properties for newly created fields.

2. **`FormBuilderService`** holds the form design as an Angular `signal<FormSchema>`. All
   mutations (add/remove/move/duplicate/update field) go through this service, so the
   canvas, properties panel, preview, and JSON view all stay in sync automatically.
   It also has `buildFormGroup()`, which walks the schema and produces a real
   `FormGroup`/`FormControl` tree with Validators wired up from each field's rules
   (`required`, `minLength`, `maxLength`, `min`, `max`, `pattern`).

3. **Drag & drop** uses `@angular/cdk/drag-drop`. The palette is one `cdkDropList`
   (`id="palette-list"`) connected to every canvas list (root canvas + one per section).
   Dropping from the palette creates a new field via `FormBuilderService.addField()`;
   dropping within/between canvas lists reorders or transfers fields via
   `moveField()` / `transferField()`.

4. **`DynamicFormComponent` + `DynamicFieldComponent`** are the "renderer" half of the
   app — they take a `FormSchema` (or a pre-built `FormGroup`) and render real Angular
   Material controls with validation errors, independent of the builder UI. This is the
   piece you'd reuse in a "fill out this form" page.

## Extending it

- **Add a field type**: add an entry to `FIELD_TYPE_DEFINITIONS`, a case in
  `DynamicFieldComponent`'s template, and (if it needs custom validators) a branch in
  `FormBuilderService.buildValidators()`.
- **Persist forms**: `FormBuilderService.schema()` / `.loadSchema()` give you the whole
  JSON schema — wire these to an HTTP service or `localStorage` to save/load designs.
- **Conditional visibility**: `FieldConfig` is a natural place to add a `visibleWhen`
  rule; you'd check it in `DynamicFormComponent`'s template with `*ngIf`.
