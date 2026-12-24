export const SEMVER_SPEC_VERSION = "2.0.0";

export const MAX_LENGTH = 256;

export const MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER;

export const MAX_SAFE_COMPONENT_LENGTH = 16;

export const MAX_SAFE_BUILD_LENGTH = MAX_LENGTH - 6;

export const WHITESPACE_CHARACTERS = [
  "\t",
  "\n",
  "\v",
  "\f",
  "\r",
  " ",
  "\u00a0",
  "\u1680",
  "\u2000",
  "\u2001",
  "\u2002",
  "\u2003",
  "\u2004",
  "\u2005",
  "\u2006",
  "\u2007",
  "\u2008",
  "\u2009",
  "\u200a",
  "\u2028",
  "\u2029",
  "\u202f",
  "\u205f",
  "\u3000",
  "\ufeff",
];

export const RELEASE_TYPES = ["major", "premajor", "minor", "preminor", "patch", "prepatch", "prerelease"];

export const RANGE_OPERATORS = ["=", "!=", "<", "<=", ">", ">=", "~", "^"];

export const FLAG_INCLUDE_PRERELEASE = 0b001;

export const FLAG_LOOSE = 0b010;

export const FLAG_IGNORE_CASE = 0b100;

export const FLAG_INCLUDE_BUILD = 0b1000;
