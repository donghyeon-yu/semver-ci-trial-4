import { parse } from "semver/functions/parse";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const clean = (version: string, options?: OptionsOrLoose) => {
  const s = parse(version.trim().replace(/^[=v]+/, ""), options);
  return s ? s.version : null;
};
