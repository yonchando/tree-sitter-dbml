; Keywords
[
  "Project"
  "Table"
  "TablePartial"
  "TableGroup"
  "enum"
  "Ref"
  "Note"
  "indexes"
  "checks"
  "records"
  "as"
] @keyword

; Literals
(comment) @comment @spell

(string) @string

(multiline_string) @string

(quoted_identifier) @string

(expression) @string.special

(number) @number

(boolean) @boolean

(null) @constant.builtin

(color) @constant

(value_word) @constant

; Names (after literals so that quoted names get their name color)
(project
  name: (_) @module)

(property
  key: (identifier) @property)

(table
  schema: (_) @module)

(table
  name: (_) @type)

(table
  alias: (_) @type)

(table_partial
  name: (_) @type)

(partial_injection
  name: (_) @type)

(column
  name: (_) @variable.member)

(column_type
  schema: (_) @module)

(column_type
  name: (_) @type.builtin)

(type_arguments
  (identifier) @constant)

(index
  [
    (identifier)
    (quoted_identifier)
  ] @variable.member)

(index_columns
  [
    (identifier)
    (quoted_identifier)
  ] @variable.member)

(enum
  schema: (_) @module)

(enum
  name: (_) @type)

(enum
  alias: (_) @type)

(enum_value
  name: (_) @constant)

(enum_member
  enum: (_) @type)

(enum_member
  value: (_) @constant)

(ref
  name: (_) @label)

(ref_endpoint
  schema: (_) @module)

(ref_endpoint
  table: (_) @type)

(ref_endpoint
  column: (identifier) @variable.member)

(ref_endpoint
  column: (quoted_identifier) @variable.member)

(column_list
  [
    (identifier)
    (quoted_identifier)
  ] @variable.member)

(table_group
  name: (_) @type)

(table_reference
  schema: (_) @module)

(table_reference
  name: (_) @type)

(records
  schema: (_) @module)

(records
  name: (_) @type)

(sticky_note
  name: (_) @label)

; Settings
(setting_name) @attribute

((setting_name) @attribute.builtin
  (#any-of? @attribute.builtin
    "pk" "PK" "null" "NULL" "unique" "increment" "primary key" "not null"))

; Operators and punctuation
(relation) @operator

"~" @operator

"[]" @punctuation.bracket

[
  "{"
  "}"
  "["
  "]"
  "("
  ")"
] @punctuation.bracket

[
  "."
  ","
  ":"
] @punctuation.delimiter
