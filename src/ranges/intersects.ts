import type { Comparator } from "semver/classes/comparator";
import { Range } from "semver/classes/range";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const intersects = (
  r1: Range | Comparator | string,
  r2: Range | Comparator | string,
  options?: OptionsOrLoose
) => {
  r1 = new Range(r1, options);
  r2 = new Range(r2, options);
  return r1.intersects(r2, options);
};
