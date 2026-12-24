export const foldCase = <Identifier extends string | number>(identifier: Identifier, ignoreCase: boolean | undefined) =>
  ignoreCase && typeof identifier === "string" ? identifier.toLowerCase() : identifier;
