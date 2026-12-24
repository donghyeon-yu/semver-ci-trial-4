import { Range } from "semver/classes/range";
import { SemVer } from "semver/classes/semver";
import { gt } from "semver/functions/gt";
import type { OptionsOrLoose } from "semver/internal/parse-options";

export const minVersion = (range: Range | string, loose?: OptionsOrLoose) => {
  range = new Range(range, loose);
  const { ignoreCase, includeBuild } = range;

  let minver = new SemVer("0.0.0", { includeBuild });
  if (range.test(minver)) {
    return minver;
  }

  minver = new SemVer("0.0.0-0", { includeBuild });
  if (range.test(minver)) {
    return minver;
  }

  minver = null;
  for (let i = 0; i < range.set.length; ++i) {
    const comparators = range.set[i];

    let setMin = null;
    comparators.forEach((comparator) => {
      const compver = new SemVer(comparator.semver.version, { includeBuild });
      switch (comparator.operator) {
        case ">":
          if (compver.includeBuild) {
            compver.build.push("0");
          } else if (compver.prerelease.length === 0) {
            compver.patch++;
          } else {
            compver.prerelease.push(0);
          }
          compver.raw = compver.format();
        case "":
        case ">=":
          if (!setMin || gt(compver, setMin, { ignoreCase, includeBuild })) {
            setMin = compver;
          }
          break;
        case "<":
        case "<=":
          break;
        default:
          throw new Error(`Unexpected operation: ${comparator.operator}`);
      }
    });
    if (setMin && (!minver || gt(minver, setMin, { ignoreCase, includeBuild }))) {
      minver = setMin;
    }
  }

  if (minver && range.test(minver)) {
    return minver;
  }

  return null;
};
