import type { Localization } from './utils/LocaleTextApi';
import buildFormatNumber from './utils/buildFormatNumber';

const formatNumber = buildFormatNumber('en-US');

// Same strings as the components' built-in defaults. Exported so apps can use
// them explicitly, e.g. as fallbacks for their own i18n setup.
export const enUS: Localization = {
  components: {
    MuiBreadcrumbs: {
      defaultProps: {
        expandText: 'Show path',
      },
    },
    MuiTablePagination: {
      defaultProps: {
        getItemAriaLabel: (type) => `Go to ${type} page`,
        labelRowsPerPage: 'Rows per page:',
        labelDisplayedRows: ({ from, to, count }) =>
          `${formatNumber(from)}–${formatNumber(to)} of ${count !== -1 ? formatNumber(count) : `more than ${formatNumber(to)}`}`,
      },
    },
    MuiRating: {
      defaultProps: {
        getLabelText: (value) => `${value || '0'} Star${value !== 1 ? 's' : ''}`,
        emptyLabelText: 'Empty',
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        clearText: 'Clear',
        closeText: 'Close',
        loadingText: 'Loading…',
        noOptionsText: 'No options',
        openText: 'Open',
      },
    },
    MuiAlert: {
      defaultProps: {
        closeText: 'Close',
      },
    },
    MuiPagination: {
      defaultProps: {
        'aria-label': 'pagination navigation',
        getItemAriaLabel: (type, page, selected) => {
          if (type === 'page') {
            return `${selected ? '' : 'Go to '}page ${page}`;
          }
          return `Go to ${type} page`;
        },
      },
    },
  },
};
