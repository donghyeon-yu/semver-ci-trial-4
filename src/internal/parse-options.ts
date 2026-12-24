export interface Options {
  loose?: boolean;
  includePrerelease?: boolean;
  ignoreCase?: boolean;
  includeBuild?: boolean;
  rtl?: boolean;
}

export type OptionsOrLoose = Options | boolean | null;

const looseOption = Object.freeze<Options>({ loose: true });

const emptyOpts = Object.freeze<Options>({});

export const parseOptions = (options?: OptionsOrLoose) => {
  if (!options) {
    return emptyOpts;
  }

  if (typeof options !== "object") {
    return looseOption;
  }

  return options;
};
