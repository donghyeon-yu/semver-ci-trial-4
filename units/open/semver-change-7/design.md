# Design

- `COMMA` matches a comma with the character before it and the whitespace around it, and looks ahead at the character after it without taking it, so that one character may stand between two commas. A comma at an end of a part or beside another comma does not match and reaches `Comparator`, which refuses the text.
- `Range.parsePart` replaces the commas before it takes the exclusions out, because an exclusion ends at whitespace. The parts are split at `||` before that, so `raw` keeps the commas, and a comma beside a bar joins nothing. The cache keeps its entries by the text without commas, so a range with commas shares the sets of the same range with spaces.
- `excludeAffected` works on the text and not on the sets: it splits the `raw` of the range at `||` and adds to each part, because a set no longer holds what the author wrote.
- Each part is read as a range of its own to tell which versions it admits, because a range drops its other sets when one of them admits any version, and those parts are written too. In loose mode a part without a comparator is dropped from a range and throws when it is read alone; it admits no version and stays as it is.
- The exclusions are written with `!=`, which `Range` reads, so the result is a range that this package reads again.
