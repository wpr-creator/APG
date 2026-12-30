APG self-hosted fonts

Sources: https://github.com/google/fonts/tree/main/ofl/
Families: newsreader, publicsans, ibmplexmono
Downloaded November 13, 2026 from the official Google Fonts repository.
Converted from the original TTF files to WOFF2 with fontTools; glyph coverage retained.
Each family has its original SIL Open Font License included alongside the fonts.
Newsreader retains its variable optical-size and weight axes.
Public Sans retains its variable weight axis.
IBM Plex Mono includes regular, medium, and semibold.
Runtime: course-fonts.css with font-display:swap and existing fallback fonts.
The Newsreader Latin subsets are used for common characters. The full fonts remain available for extended characters.

IBM Plex Mono Latin subsets use the same unicode range as Newsreader. Original weights remain the fallback for all other glyphs. See scripts/subset-mono.py for the reproducible command.
