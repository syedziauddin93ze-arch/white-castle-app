#!/bin/sh
# Expand the `§ ` specificity placeholder (beats html.h3d .x rules) into css/theme-b.css
cd "$(dirname "$0")/.." && sed 's/§ /html:not(#_) /g' css/theme-b.src.css > css/theme-b.css
