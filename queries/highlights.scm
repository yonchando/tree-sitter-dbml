; Values are strings by default; nested names below override them
(value) @string

(keyword_table) @keyword

(keyword) @keyword

(schema
  (identifier) @module)

(table_name
  (identifier) @type)

(alias
  (identifier) @type)

(column) @variable.member

(type) @type.builtin

(length) @number

(key) @property

(setting_key
  [
    "null"
    "not null"
    "unique"
    "default"
    "increment"
    "PK"
    "pk"
    "primary key"
  ] @attribute.builtin)

(value
  [
    ">"
    "<"
    "-"
    "<>"
  ] @operator)

[
  "{"
  "}"
  "["
  "]"
] @punctuation.bracket

(bracket) @punctuation.bracket

[
  "."
  ","
] @punctuation.delimiter

(separate) @punctuation.delimiter
