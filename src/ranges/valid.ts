import { Range } from "semver/classes/range";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const validRange = (range: Range | string, options?: OptionsOrLoose) => {
  try {
    return new Range(range, options).range || "*";
  } catch {
    return null;
  }
};
