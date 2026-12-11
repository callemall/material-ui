const buildFormatNumber = (locales: string | string[], options?: Intl.NumberFormatOptions) => {
  let formatter: Intl.NumberFormat | undefined;
  if (typeof Intl !== 'undefined' && Intl.NumberFormat) {
    try {
      // For a list, lookup moves to the next tag, not to a nearby region (en-IN for en-US).
      formatter = new Intl.NumberFormat(
        locales,
        Array.isArray(locales) ? { localeMatcher: 'lookup', ...options } : options,
      );
    } catch {
      // fallback to String()
    }
  }
  return (value: number) => {
    if (!Number.isFinite(value)) {
      return String(value);
    }
    return formatter ? formatter.format(value) : String(value);
  };
};

export default buildFormatNumber;
