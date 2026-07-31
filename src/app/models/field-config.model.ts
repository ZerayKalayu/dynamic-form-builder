export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "checkbox"
  | "radio"
  | "date"
  | "file"
  | "section"
  | "color"
  | "email";

export interface FieldOption {
  label: string;
  value: string;
}

export interface FieldLayout {
  width?: string; // e.g. "100%", "300px", "50%"
  minWidth?: string;
  height?: string;
  colSpan?: number; // for future grid layout
}

export interface FieldConfig {
  /** Stable unique id used by the builder UI (not sent to the rendered form) */
  id: string;
  type: FieldType;
  /** Form control name */
  key: string;
  label: string;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: unknown;

  layout?: FieldLayout;

  // text / textarea / number
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;

  // select / radio
  options?: FieldOption[];

  // file
  accept?: string;
  multiple?: boolean;

  // section (group of fields)
  children?: FieldConfig[];
}

export interface FormSchema {
  title: string;
  description?: string;
  fields: FieldConfig[];
}

/** Metadata describing each field type for the palette + defaults for new fields */
export interface FieldTypeDefinition {
  type: FieldType;
  label: string;
  icon: string;
  defaults: Partial<FieldConfig>;
}

export const FIELD_TYPE_DEFINITIONS: FieldTypeDefinition[] = [
  {
    type: "text",
    label: "Text Input",
    icon: "short_text",
    defaults: { label: "Text Field", placeholder: "Enter text" },
  },
  {
    type: "number",
    label: "Number",
    icon: "tag",
    defaults: { label: "Number Field", placeholder: "0" },
  },
  {
    type: "textarea",
    label: "Text Area",
    icon: "notes",
    defaults: { label: "Description", placeholder: "Enter details" },
  },
  {
    type: "select",
    label: "Dropdown",
    icon: "arrow_drop_down_circle",
    defaults: {
      label: "Select an option",
      options: [
        { label: "Option 1", value: "option_1" },
        { label: "Option 2", value: "option_2" },
      ],
    },
  },
  {
    type: "radio",
    label: "Radio Group",
    icon: "radio_button_checked",
    defaults: {
      label: "Choose one",
      options: [
        { label: "Option A", value: "option_a" },
        { label: "Option B", value: "option_b" },
      ],
    },
  },
  {
    type: "checkbox",
    label: "Checkbox",
    icon: "check_box",
    defaults: { label: "I agree" },
  },
  {
    type: "date",
    label: "Date Picker",
    icon: "event",
    defaults: { label: "Date" },
  },
  {
    type: "file",
    label: "File Upload",
    icon: "upload_file",
    defaults: { label: "Upload File", accept: "*/*" },
  },
  {
    type: "section",
    label: "Section (Group)",
    icon: "view_agenda",
    defaults: { label: "Section", children: [] },
  },

  {
    type: "color",
    label: "Color Picker",
    icon: "palette",
    defaults: {
      label: "Pick a color",
      defaultValue: "#cccccc", // ✅ starts with light gray
    },
  },

  {
    type: "email",
    label: "Email",
    icon: "email",
    defaults: {
      label: "Email Address",
      placeholder: "name@example.com",
    },
  },
];
