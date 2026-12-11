const buildFormatNumber = (locale: string, options?: Intl.NumberFormatOptions) => {
  let formatter: Intl.NumberFormat | undefined;
  if (typeof Intl !== 'undefined' && Intl.NumberFormat) {
    try {
      formatter = new Intl.NumberFormat(locale, options);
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
