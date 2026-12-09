## tree-sitter-dbml

tree-sitter-dbml is a [tree-sitter](https://tree-sitter.github.io/) grammar for [DBML](https://dbml.dbdiagram.io/) (dbdiagram.io) with syntax highlighting for Neovim.

## Requirements

- [`tree-sitter` CLI](https://tree-sitter.github.io/tree-sitter/creating-parsers/1-getting-started.html#installation) 0.26.1 or later
- A C compiler
- Neovim 0.12+ with [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter) `main`, or Neovim 0.11 with nvim-treesitter `master`

## Neovim setup

Neovim does not detect a `dbml` filetype yet, so register it first:

```lua
vim.filetype.add({ extension = { dbml = 'dbml' } })
```

### nvim-treesitter `main` (Neovim 0.12+)

```lua
vim.api.nvim_create_autocmd('User', {
  pattern = 'TSUpdate',
  callback = function()
    require('nvim-treesitter.parsers').dbml = {
      install_info = {
        url = 'https://github.com/yonchando/tree-sitter-dbml',
        queries = 'queries', -- also install the highlight, indent and fold queries
      },
    }
  end,
})

-- highlighting, indentation and folding are not enabled automatically on `main`
vim.api.nvim_create_autocmd('FileType', {
  pattern = 'dbml',
  callback = function()
    vim.treesitter.start()
    vim.bo.indentexpr = "v:lua.require'nvim-treesitter'.indentexpr()"
    vim.wo.foldmethod = 'expr'
    vim.wo.foldexpr = 'v:lua.vim.treesitter.foldexpr()'
  end,
})
```

Then run `:TSInstall dbml`.

### nvim-treesitter `master` (Neovim 0.11)

```lua
local parser_config = require('nvim-treesitter.parsers').get_parser_configs()
parser_config.dbml = {
  install_info = {
    url = 'https://github.com/yonchando/tree-sitter-dbml',
    files = { 'src/parser.c' },
    branch = 'main',
  },
  filetype = 'dbml',
}
```

Then run `:TSInstall dbml`. On `master` the queries are not installed with the parser: copy `queries/highlights.scm`, `queries/indents.scm` and `queries/folds.scm` into `queries/dbml/` somewhere on your `runtimepath` (for example `~/.config/nvim/queries/dbml/`). Indentation is used when `indent = { enable = true }` is set in `require('nvim-treesitter.configs').setup`; for folding, set `foldmethod=expr` and `foldexpr=v:lua.vim.treesitter.foldexpr()`.

## Development

```sh
tree-sitter generate             # regenerate src/ from grammar.js (commit src/ with it)
tree-sitter test                 # run test/corpus
tree-sitter parse examples/*.dbml
tree-sitter highlight examples/example.dbml
```

Queries must use [nvim-treesitter capture names](https://github.com/nvim-treesitter/nvim-treesitter/blob/main/CONTRIBUTING.md). CI checks them with [ts_query_ls](https://github.com/ribru17/ts_query_ls) using `.tsqueryrc.json`. To run the check locally:

```sh
tree-sitter build -o build/dbml.so
ts_query_ls lint "$PWD/queries"
ts_query_ls check --format "$PWD/queries"
```

## Releases

Pushing a `vX.Y.Z` tag runs the release workflow, which creates a GitHub release with source and Wasm artifacts. Follow semver: patch for fixes that don't affect queries, minor for added nodes, and major for removed or renamed nodes. Bump the version in `tree-sitter.json`, `package.json`, `Cargo.toml` and `pyproject.toml` together.
