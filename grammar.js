/**
 * @file DBML (dbdiagram.io) grammar for nvim
 * @author Yon Chando <von.chando@gmail.com>
 * @license MIT
 *
 * Syntax reference: https://dbml.dbdiagram.io/docs/
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

/**
 * The spellings of a case-insensitive keyword: as written, lowercase,
 * UPPERCASE and Capitalized.
 *
 * @param {string} word
 * @returns {string[]}
 */
function spellings(word) {
  const lower = word.toLowerCase();
  return [
    ...new Set([
      word,
      lower,
      word.toUpperCase(),
      lower.charAt(0).toUpperCase() + lower.slice(1),
    ]),
  ];
}

/**
 * A case-insensitive keyword, shown in the tree under one name (`word`).
 *
 * @param {string} word
 * @returns {RuleOrLiteral}
 */
function kw(word) {
  const words = spellings(word);
  return words.length === 1 ? word : alias(choice(...words), word);
}

/**
 * A case-insensitive multi-word token such as `primary key`. Any whitespace
 * may separate the words.
 *
 * @param {string} phrase
 * @returns {RuleOrLiteral}
 */
function phrase(phrase) {
  const source = phrase
    .split(" ")
    .map((w) =>
      [...w]
        .map((c) =>
          /[a-z]/i.test(c) ? `[${c.toLowerCase()}${c.toUpperCase()}]` : c,
        )
        .join(""),
    )
    .join("\\s+");
  return token(prec(1, new RegExp(source)));
}

/**
 * @param {RuleOrLiteral} rule
 * @returns {SeqRule}
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

/**
 * `[schema.]name`, with the parts as `schema` and `name` fields.
 *
 * @param {GrammarSymbols<string>} $
 * @returns {SeqRule}
 */
function qualifiedName($) {
  return seq(
    optional(seq(field("schema", $._name), ".")),
    field("name", $._name),
  );
}

module.exports = grammar({
  name: "dbml",

  extras: ($) => [/\s/, $.comment],

  word: ($) => $.identifier,

  rules: {
    source_file: ($) => repeat($._definition),

    _definition: ($) =>
      choice(
        $.project,
        $.table,
        $.table_partial,
        $.enum,
        $.ref,
        $.table_group,
        $.sticky_note,
        $.records,
      ),

    // ---------------------------------------------------------------- Project

    project: ($) =>
      seq(
        kw("Project"),
        optional(field("name", $._name)),
        "{",
        repeat(choice($.note, $.property)),
        "}",
      ),

    property: ($) =>
      seq(field("key", $.identifier), ":", field("value", $._value)),

    // ------------------------------------------------------------------ Table

    table: ($) =>
      seq(
        kw("Table"),
        qualifiedName($),
        optional(seq(kw("as"), field("alias", $._name))),
        optional($.settings),
        $._table_body,
      ),

    table_partial: ($) =>
      seq(
        kw("TablePartial"),
        field("name", $._name),
        optional($.settings),
        $._table_body,
      ),

    _table_body: ($) => seq("{", repeat($._table_item), "}"),

    _table_item: ($) =>
      choice(
        $.column,
        $.note,
        $.indexes,
        $.checks,
        alias($.table_records, $.records),
        $.partial_injection,
      ),

    partial_injection: ($) => seq("~", field("name", $._name)),

    column: ($) =>
      seq(
        field("name", $._column_name),
        field("type", $.column_type),
        optional($.settings),
      ),

    // Words that start a table item but are also common column names.
    _column_name: ($) =>
      choice(
        $._name,
        alias(
          choice(
            ...["Note", "indexes", "checks", "records"].flatMap(spellings),
          ),
          $.identifier,
        ),
      ),

    column_type: ($) =>
      seq(
        qualifiedName($),
        optional($.type_arguments),
        optional(alias(token.immediate("[]"), "[]")),
      ),

    type_arguments: ($) =>
      seq("(", commaSep1(choice($.number, $.identifier)), ")"),

    // ---------------------------------------------------------------- Indexes

    indexes: ($) => seq(kw("indexes"), "{", repeat($.index), "}"),

    index: ($) =>
      seq(
        choice($._name, $.expression, $.index_columns),
        optional($.settings),
      ),

    index_columns: ($) =>
      seq(
        "(",
        commaSep1(seq(choice($._name, $.expression), optional($.settings))),
        ")",
      ),

    checks: ($) => seq(kw("checks"), "{", repeat($.check), "}"),

    check: ($) => seq($.expression, optional($.settings)),

    // ------------------------------------------------------------------ Notes

    note: ($) =>
      seq(
        kw("Note"),
        choice(seq(":", $._note_text), seq("{", $._note_text, "}")),
      ),

    sticky_note: ($) =>
      seq(
        kw("Note"),
        field("name", $._name),
        optional($.settings),
        "{",
        $._note_text,
        "}",
      ),

    _note_text: ($) => choice($.string, $.multiline_string),

    // ------------------------------------------------------------------- Refs

    ref: ($) =>
      seq(
        kw("Ref"),
        optional(field("name", $._name)),
        choice(
          seq(":", $.relationship),
          seq("{", repeat1($.relationship), "}"),
        ),
      ),

    relationship: ($) =>
      seq(
        field("from", $.ref_endpoint),
        $.relation,
        field("to", $.ref_endpoint),
        optional($.settings),
      ),

    inline_ref: ($) => seq($.relation, $.ref_endpoint),

    ref_endpoint: ($) =>
      seq(
        optional(seq(field("schema", $._name), ".")),
        field("table", $._name),
        ".",
        field("column", choice($._name, $.column_list)),
      ),

    column_list: ($) => seq("(", commaSep1($._name), ")"),

    relation: () => /\?\s*(<>|<|>|-)\s*\??|(<>|<|>|-)(\s*\?)?/,

    // ------------------------------------------------------------------ Enums

    enum: ($) =>
      seq(
        kw("enum"),
        qualifiedName($),
        optional(seq(kw("as"), field("alias", $._name))),
        "{",
        repeat($.enum_value),
        "}",
      ),

    enum_value: ($) => seq(field("name", $._name), optional($.settings)),

    // ------------------------------------------------------------- TableGroup

    table_group: ($) =>
      seq(
        kw("TableGroup"),
        field("name", $._name),
        optional($.settings),
        "{",
        repeat(choice($.note, $.table_reference)),
        "}",
      ),

    table_reference: ($) => qualifiedName($),

    // ---------------------------------------------------------------- Records

    // Top-level records name their table; records inside a table don't.
    records: ($) => seq(kw("records"), qualifiedName($), $._records_body),

    table_records: ($) => seq(kw("records"), $._records_body),

    _records_body: ($) =>
      seq(
        optional($.column_list),
        optional($.settings),
        "{",
        repeat($.record_row),
        "}",
      ),

    record_row: ($) => prec.right(commaSep1(choice($._value, $.enum_member))),

    enum_member: ($) =>
      seq(field("enum", $._name), ".", field("value", $._name)),

    // --------------------------------------------------------------- Settings

    settings: ($) => seq("[", commaSep1($.setting), "]"),

    setting: ($) =>
      seq(
        field("name", $.setting_name),
        optional(seq(":", field("value", $._value))),
      ),

    setting_name: ($) =>
      choice($.identifier, phrase("primary key"), phrase("not null")),

    // ----------------------------------------------------------------- Values

    _value: ($) =>
      choice(
        $.string,
        $.multiline_string,
        $.quoted_identifier,
        $.number,
        $.boolean,
        $.null,
        $.expression,
        $.color,
        $.inline_ref,
        $.value_word,
      ),

    value_word: ($) =>
      choice(
        $.identifier,
        phrase("set null"),
        phrase("set default"),
        phrase("no action"),
      ),

    boolean: () => choice(kw("true"), kw("false")),

    null: () => kw("null"),

    // ---------------------------------------------------------------- Lexical

    _name: ($) => choice($.identifier, $.quoted_identifier),

    identifier: () => /[a-zA-Z_][a-zA-Z0-9_]*/,

    quoted_identifier: () => /"([^"\\\n]|\\.)*"/,

    string: () => /'([^'\\\n]|\\.)*'/,

    multiline_string: () => /'''([^'\\]|\\[^\n]|\\\n|'[^']|''[^'])*'''/,

    expression: () => /`[^`]*`/,

    number: () => /-?\d+(\.\d+)?([eE][+-]?\d+)?/,

    color: () => /#[0-9a-fA-F]+/,

    comment: () =>
      token(
        choice(seq("//", /[^\n]*/), seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),
      ),
  },
});
