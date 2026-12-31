#!/bin/sh
# Baut index.html aus src/
cd "$(dirname "$0")"
{ printf '<!doctype html>\n<html lang="de">\n<meta charset="utf-8">\n'; cat src/ui.html; echo '<script>'; cat src/core.js src/ui.js; echo '</script>'; } > index.html
