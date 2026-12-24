const numeric = /^[0-9]+$/;

export const compareIdentifiers = (a: string | number, b: string | number) => {
  if (typeof a === "number" && typeof b === "number") {
    if (a === b) {
      return 0;
    }
    return a < b ? -1 : 1;
  }

  const anum = numeric.test(String(a));
  const bnum = numeric.test(String(b));

  if (anum && bnum) {
    a = +a;
    b = +b;
  }

  if (a === b) {
    return 0;
  }
  if (anum && !bnum) {
    return -1;
  }
  if (bnum && !anum) {
    return 1;
  }
  return a < b ? -1 : 1;
};

export const rcompareIdentifiers = (a: string | number, b: string | number) => compareIdentifiers(b, a);
