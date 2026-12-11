import type { Localization } from './utils/LocaleTextApi';
import buildFormatNumber from './utils/buildFormatNumber';

const formatNumber = buildFormatNumber('eu-ES');

export const euES: Localization = {
  components: {
    MuiBreadcrumbs: {
      defaultProps: {
        expandText: 'Erakutsi bidea',
      },
    },
    MuiTablePagination: {
      defaultProps: {
        getItemAriaLabel: (type) => {
          if (type === 'first') {
            return 'Joan lehen orrira';
          }
          if (type === 'last') {
            return 'Joan azken orrira';
          }
          if (type === 'next') {
            return 'Joan hurrengo orrira';
          }
          // if (type === 'previous') {
          return 'Joan aurreko orrira';
        },
        labelRowsPerPage: 'Errenkadak orriko:',
        labelDisplayedRows: ({ from, to, count }) =>
          `${formatNumber(from)}–${formatNumber(to)} / ${count !== -1 ? formatNumber(count) : `${formatNumber(to)} baino gehiago`}`,
      },
    },
    MuiRating: {
      defaultProps: {
        getLabelText: (value) => `${value} izar`,
        emptyLabelText: 'Hutsik',
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        clearText: 'Garbitu',
        closeText: 'Itxi',
        loadingText: 'Kargatzen…',
        noOptionsText: 'Aukerarik ez',
        openText: 'Ireki',
      },
    },
    MuiAlert: {
      defaultProps: {
        closeText: 'Itxi',
      },
    },
    MuiPagination: {
      defaultProps: {
        'aria-label': 'Orrikatzea',
        getItemAriaLabel: (type, page, selected) => {
          if (type === 'page') {
            return selected ? `${page}. orria` : `Joan ${page}. orrira`;
          }
          if (type === 'first') {
            return 'Joan lehen orrira';
          }
          if (type === 'last') {
            return 'Joan azken orrira';
          }
          if (type === 'next') {
            return 'Joan hurrengo orrira';
          }
          // if (type === 'previous') {
          return 'Joan aurreko orrira';
        },
      },
    },
  },
};
