; Brace blocks
[
  (project)
  (table)
  (table_partial)
  (indexes)
  (checks)
  (enum)
  (table_group)
  (records)
  (sticky_note)
] @indent.begin

; Note and Ref indent only in their block form, not `Note: '…'` or `Ref: a.b > c.d`
(note
  "{") @indent.begin

(ref
  "{") @indent.begin

; Lists that may span lines
[
  (settings)
  (index_columns)
  (column_list)
  (type_arguments)
] @indent.begin

[
  "}"
  "]"
  ")"
] @indent.branch

; Keep the user's indentation inside comments and multi-line strings
[
  (comment)
  (multiline_string)
] @indent.auto
