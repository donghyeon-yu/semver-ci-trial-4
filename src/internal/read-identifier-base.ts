import type { IdentifierBase } from "semver/classes/semver";
import { MAX_SAFE_INTEGER } from "semver/internal/constants";

export const readIdentifierBase = (identifierBase?: IdentifierBase) => {
  if (identifierBase === undefined || identifierBase === false) {
    return 0;
  }
  const base = Number(identifierBase);
  if (!/^[0-9]+$/.test(String(identifierBase)) || base >= MAX_SAFE_INTEGER) {
    throw new Error(`invalid identifier base: ${identifierBase}`);
  }
  return base;
};
