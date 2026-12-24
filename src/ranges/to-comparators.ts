import type { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const toComparators = (range: Range | Comparator | string, options?: OptionsOrLoose) =>
  new Range(range, options).set.map((comp) =>
    comp
      .map((c) => c.value)
      .join(" ")
      .trim()
      .split(" ")
  );
