# AGENTS.md

## Vyhledávání v `./next.js` pomocí MCP `code-context`

Pro jakékoli prohledávání kódu v adresáři `./next.js` (monorepo Next.js) **používej MCP server `code-context`** místo grep/glob, je semanticky indexovaný a rychlejší:

1. **Nastav projektovou cestu** na `./next.js` (absolutní cesta):
   ```
   tools["code-context"].set_project_path({ path: "/tmp/projekt/next.js" })
   ```
2. **Povrchový index** je po nastavení k dispozici okamžitě; pro hlubší sémantické výsledky zavolej jednou `build_deep_index()` (trvá déle, opakovaně volej jen po větších změnách).
3. **Vyhledávej** nástroji:
   - `search_code_advanced({ pattern, file_pattern, regex, fuzzy, context_lines, max_results })` – hledání kódu (regex i fuzzy, s kontextem)
   - `find_files({ pattern })` – hledání souborů podle glob vzoru
   - `get_file_summary({ file_path })` – struktura/shrnutí souboru (symboly, importy)
   - `get_symbol_body({ file_path, symbol_name })` – tělo konkrétní funkce/třídy
4. **Po úpravách souborů** uvnitř `./next.js` zavolej `refresh_index()`, aby results seděly se skutečným stavem na disku.
5. Po skonci práce s `./next.js` vrať projektovou cestu na kořen projektu:
   `set_project_path({ path: "/tmp/projekt" })`

### Poznámky
- `set_project_path` mění cestu globálně pro celý MCP server — vždy ji před searchem ověř přes `get_settings_info()`.
- U velkého monorepu (Next.js) vždy omezuj `max_results` (≤ 10) a používej `file_pattern` (např. `packages/next/src/**`) pro zúžení výsledků.
- Pokud `code-context` nefunguje (server neběží nebo indexování selhalo), fallback na `grep`/`glob` nástroje.
