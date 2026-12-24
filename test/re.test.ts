import assert from "node:assert/strict";
import { test } from "node:test";
import { re, src, t } from "semver/internal/re";

test("Tokens number the regular expressions", () => {
  assert.deepEqual(t, { NUMERICIDENTIFIER: 0, NUMERICIDENTIFIERLOOSE: 1, NONNUMERICIDENTIFIER: 2, MAINVERSION: 3, MAINVERSIONLOOSE: 4, PRERELEASEIDENTIFIER: 5, PRERELEASEIDENTIFIERLOOSE: 6, PRERELEASE: 7, PRERELEASELOOSE: 8, BUILDIDENTIFIER: 9, BUILD: 10, FULLPLAIN: 11, FULL: 12, LOOSEPLAIN: 13, LOOSE: 14, GTLT: 15, XRANGEIDENTIFIERLOOSE: 16, XRANGEIDENTIFIER: 17, XRANGEPLAIN: 18, XRANGEPLAINLOOSE: 19, XRANGE: 20, XRANGELOOSE: 21, COERCEPLAIN: 22, COERCE: 23, COERCEFULL: 24, COERCERTL: 25, COERCERTLFULL: 26, LONETILDE: 27, TILDETRIM: 28, TILDE: 29, TILDELOOSE: 30, LONECARET: 31, CARETTRIM: 32, CARET: 33, CARETLOOSE: 34, COMPARATORLOOSE: 35, COMPARATOR: 36, COMPARATORTRIM: 37, HYPHENRANGE: 38, HYPHENRANGELOOSE: 39, STAR: 40, GTE0: 41, GTE0PRE: 42, EXCLUSION: 43, EXCLUSIONLOOSE: 44, COMMA: 45, PRERELEASEWILDCARD: 46, PRERELEASEWILDCARDLOOSE: 47 });
  assert.deepEqual([re.length, src.length], [48, 48]);
});

test("A version is matched and its parts captured", () => {
  assert.deepEqual(re[t.FULL].exec("v1.2.3-beta.1+build.5").slice(1), ["1", "2", "3", "beta.1", "build.5"]);
  assert.deepEqual(re[t.FULL].test("=1.2.3"), false);
  assert.deepEqual(re[t.LOOSE].test("=1.2.3"), true);
  assert.deepEqual(src[t.FULL] === re[t.FULL].source, true);
  assert.deepEqual([re[t.COMPARATORTRIM].flags, re[t.FULL].flags], ["g", ""]);
});

test("The exclusions of a part of a range are matched", () => {
  assert.deepEqual("^1.0.0 !=1.2.3 != 1.4.x".match(re[t.EXCLUSION]), [" !=1.2.3", " != 1.4.x"]);
  assert.deepEqual([..."!=1.2.3-rc+b".matchAll(re[t.EXCLUSION])][0].slice(1), ["1", "2", "3", "rc", "b"]);
  assert.deepEqual("!=01.2.3".match(re[t.EXCLUSION]), null);
  assert.deepEqual("!=01.2.3".match(re[t.EXCLUSIONLOOSE]), ["!=01.2.3"]);
});

test("The commas between comparators are matched", () => {
  assert.deepEqual(">= 1.2.0, < 1.2.5,<2".match(re[t.COMMA]), ["0, ", "5,"]);
  assert.deepEqual(">=1.2.0 , <2".replace(re[t.COMMA], "$1 "), ">=1.2.0 <2");
  assert.deepEqual(", 1.2.0,,1.3.0 ,".match(re[t.COMMA]), null);
});

test("A comparator with a prerelease wildcard is matched and its parts captured", () => {
  const m = re[t.PRERELEASEWILDCARD].exec(">=v1.2.3-beta.1.*");
  assert.deepEqual([m[1], m[2], m[6]], [">=", "1.2.3", "beta.1."]);
  assert.deepEqual(re[t.PRERELEASEWILDCARD].exec("1.2.3-*")[6], "");
  assert.deepEqual(re[t.PRERELEASEWILDCARD].test("01.2.3-*"), false);
  assert.deepEqual(re[t.PRERELEASEWILDCARDLOOSE].test("01.2.3-*"), true);
});
