# Proposal

## Why

One broken release of a library is left out of a range today with `>=1.0.0 <1.2.3 || >1.2.3 <2.0.0`, which is hard to write and grows with each release that is left out. pip, Bundler and Composer write it as `!=1.2.3`, for which semver throws `Invalid comparator`. A form that offers the operators of a range has to keep its own list of them.

## What Changes

- A part of a range leaves versions out with `!=` and a partial version, any number of times.
- The functions on ranges follow it, since the part is read into sets of the comparators that exist.
- `RANGE_OPERATORS` names the operators that a version in a range may have, and the package exports it.
- `re`, `src` and `tokens` gain `EXCLUSION` and `EXCLUSIONLOOSE`.
