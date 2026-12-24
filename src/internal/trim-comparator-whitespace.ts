import { MAX_LENGTH, MAX_SAFE_BUILD_LENGTH, WHITESPACE_CHARACTERS } from "semver/internal/constants";

interface DigitRunCache {
  start: number;
  end: number;
  previousStart: number;
  previousEnd: number;
}

const whitespace = new Uint8Array(0x10000);

for (const char of WHITESPACE_CHARACTERS) {
  whitespace[char.charCodeAt(0)] = 1;
}

const isWhitespace = (char: string | undefined) => char !== undefined && whitespace[char.charCodeAt(0)] === 1;

const isVersionPrefix = (char: string | undefined) => char === "v" || char === "=" || isWhitespace(char);

const isDigit = (char: string | undefined) => char !== undefined && char >= "0" && char <= "9";

const isLetter = (char: string | undefined) =>
  char !== undefined && ((char >= "a" && char <= "z") || (char >= "A" && char <= "Z"));

const isIdentifierCharacter = (char: string | undefined) => isDigit(char) || isLetter(char) || char === "-";

const isVersionStart = (char: string | undefined) => isDigit(char) || char === "x" || char === "X" || char === "*";

const findDigitsEndIndex = (range: string, start: number, limit: number, digitRuns: DigitRunCache) => {
  if (!isDigit(range[start])) {
    return start;
  }
  if (start >= digitRuns.start && start < digitRuns.end) {
    return Math.min(start + limit, digitRuns.end);
  }
  if (start >= digitRuns.previousStart && start < digitRuns.previousEnd) {
    return Math.min(start + limit, digitRuns.previousEnd);
  }
  let end = start + 1;
  while (isDigit(range[end])) {
    end++;
  }
  digitRuns.previousStart = digitRuns.start;
  digitRuns.previousEnd = digitRuns.end;
  digitRuns.start = start;
  digitRuns.end = end;
  return Math.min(start + limit, end);
};

const findVersionNumberEndIndex = (range: string, start: number, loose: boolean, digitRuns: DigitRunCache) => {
  if (!loose && range[start] === "0") {
    return start + 1;
  }
  return findDigitsEndIndex(range, start, loose ? MAX_LENGTH : MAX_LENGTH + 1, digitRuns);
};

const findPrereleaseIdentifierEndIndex = (
  range: string,
  start: number,
  loose: boolean,
  digitRuns: DigitRunCache
) => {
  const digitsEnd = findDigitsEndIndex(range, start, MAX_LENGTH, digitRuns);
  if (isLetter(range[digitsEnd]) || range[digitsEnd] === "-") {
    let end = digitsEnd + 1;
    const limit = end + MAX_SAFE_BUILD_LENGTH;
    while (end < limit && isIdentifierCharacter(range[end])) {
      end++;
    }
    return end;
  }
  return findVersionNumberEndIndex(range, start, loose, digitRuns);
};

const findPrereleaseEndIndex = (range: string, start: number, loose: boolean, digitRuns: DigitRunCache) => {
  const hyphen = range[start] === "-";
  if (!loose && !hyphen) {
    return start;
  }
  const identifierStart = start + (hyphen ? 1 : 0);
  let end = findPrereleaseIdentifierEndIndex(range, identifierStart, loose, digitRuns);
  if (end === identifierStart) {
    if (!loose || !hyphen) {
      return start;
    }
    end = findPrereleaseIdentifierEndIndex(range, start, loose, digitRuns);
  }
  while (range[end] === ".") {
    const next = findPrereleaseIdentifierEndIndex(range, end + 1, loose, digitRuns);
    if (next === end + 1) {
      break;
    }
    end = next;
  }
  return end;
};

const findBuildIdentifierEndIndex = (range: string, start: number) => {
  let end = start;
  while (end - start < MAX_SAFE_BUILD_LENGTH && isIdentifierCharacter(range[end])) {
    end++;
  }
  return end;
};

const findBuildEndIndex = (range: string, start: number) => {
  if (range[start] !== "+") {
    return start;
  }
  let end = findBuildIdentifierEndIndex(range, start + 1);
  if (end === start + 1) {
    return start;
  }
  while (range[end] === ".") {
    const next = findBuildIdentifierEndIndex(range, end + 1);
    if (next === end + 1) {
      break;
    }
    end = next;
  }
  return end;
};

const findLooseFullVersionEndIndex = (range: string, start: number, digitRuns: DigitRunCache) => {
  let end = start;
  for (let component = 0; component < 3; component++) {
    const next = findVersionNumberEndIndex(range, end, true, digitRuns);
    if (next === end) {
      return start;
    }
    end = next;
    if (component < 2) {
      if (range[end] !== ".") {
        return start;
      }
      end++;
    }
  }
  const prereleaseEnd = findPrereleaseEndIndex(range, end, true, digitRuns);
  return findBuildEndIndex(range, prereleaseEnd);
};

const findPartialVersionComponentEndIndex = (range: string, start: number, digitRuns: DigitRunCache) => {
  if (isDigit(range[start])) {
    return findVersionNumberEndIndex(range, start, false, digitRuns);
  }
  return isVersionStart(range[start]) ? start + 1 : start;
};

const findPartialVersionEndIndex = (range: string, start: number, digitRuns: DigitRunCache) => {
  let end = findPartialVersionComponentEndIndex(range, start, digitRuns);
  for (let component = 0; component < 2; component++) {
    if (range[end] !== ".") {
      return end;
    }
    const next = findPartialVersionComponentEndIndex(range, end + 1, digitRuns);
    if (next === end + 1) {
      return end;
    }
    end = next;
  }
  const prereleaseEnd = findPrereleaseEndIndex(range, end, false, digitRuns);
  return findBuildEndIndex(range, prereleaseEnd);
};

const findVersionEndIndex = (range: string, start: number, digitRuns: DigitRunCache) => {
  const fullVersionEnd = findLooseFullVersionEndIndex(range, start, digitRuns);
  return fullVersionEnd !== start ? fullVersionEnd : findPartialVersionEndIndex(range, start, digitRuns);
};

const findRemovableWhitespaceIndex = (range: string, matchStart: number) => {
  let position = matchStart;
  if (isWhitespace(range[position])) {
    position++;
  }
  if (range[position] === "<" || range[position] === ">") {
    position++;
  }
  if (range[position] === "=") {
    position++;
  }
  return isWhitespace(range[position]) ? position : -1;
};

export const trimComparatorWhitespace = (range: string) => {
  let result = "";
  let copyFrom = 0;
  let cursor = 0;
  const digitRuns = { start: -1, end: -1, previousStart: -1, previousEnd: -1 } satisfies DigitRunCache;

  while (cursor < range.length) {
    const matchStart = cursor;
    if (range[cursor] === "<" || range[cursor] === ">") {
      cursor++;
    } else if (!isVersionPrefix(range[cursor]) && !isVersionStart(range[cursor])) {
      cursor++;
      continue;
    }

    while (cursor < range.length && isVersionPrefix(range[cursor])) {
      cursor++;
    }
    if (!isVersionStart(range[cursor])) {
      continue;
    }

    const whitespacePosition = findRemovableWhitespaceIndex(range, matchStart);
    if (whitespacePosition !== -1) {
      result += range.slice(copyFrom, whitespacePosition);
      copyFrom = whitespacePosition + 1;
    }

    cursor = findVersionEndIndex(range, cursor, digitRuns);
  }

  return result + range.slice(copyFrom);
};
