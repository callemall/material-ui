import type { Localization } from './utils/LocaleTextApi';
import buildFormatNumber from './utils/buildFormatNumber';

// Request Latin digits: CLDR 45 and older format 'ar' with Arabic-Indic digits.
const formatNumber = buildFormatNumber('ar-u-nu-latn');

export const ar: Localization = {
  components: {
    MuiBreadcrumbs: {
      defaultProps: {
        expandText: 'إظهار المسار',
      },
    },
    MuiTablePagination: {
      defaultProps: {
        getItemAriaLabel: (type) => {
          if (type === 'first') {
            return 'انتقل إلى الصفحة الأولى';
          }
          if (type === 'last') {
            return 'انتقل إلى الصفحة الأخيرة';
          }
          if (type === 'next') {
            return 'انتقل إلى الصفحة التالية';
          }
          // if (type === 'previous') {
          return 'انتقل إلى الصفحة السابقة';
        },
        labelRowsPerPage: 'عدد الصفوف في الصفحة:',
        // Isolate the label as right-to-left text, so that it keeps its order in LTR layouts.
        labelDisplayedRows: ({ from, to, count }) =>
          `⁧${formatNumber(from)}–${formatNumber(to)} من ${count !== -1 ? formatNumber(count) : `أكثر من ${formatNumber(to)}`}⁩`,
      },
    },
    MuiRating: {
      defaultProps: {
        getLabelText: (value) => {
          // Arabic count forms, from the CLDR patterns for "hour".
          if (value === 1) {
            return 'نجمة';
          }
          if (value === 2) {
            return 'نجمتان';
          }
          if (Number.isInteger(value) && value % 100 >= 3 && value % 100 <= 10) {
            return `${value} نجوم`;
          }
          return `${value} نجمة`;
        },
        emptyLabelText: 'فارغ',
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        clearText: 'مسح',
        closeText: 'إغلاق',
        loadingText: 'جار التحميل…',
        noOptionsText: 'لا يوجد خيارات',
        openText: 'فتح',
      },
    },
    MuiAlert: {
      defaultProps: {
        closeText: 'إغلاق',
      },
    },
    MuiPagination: {
      defaultProps: {
        'aria-label': 'التنقل عبر الصفحات',
        getItemAriaLabel: (type, page, selected) => {
          if (type === 'page') {
            return `${selected ? '' : 'انتقل إلى '} صفحة ${page}`;
          }
          if (type === 'first') {
            return 'انتقل إلى الصفحة الأولى';
          }
          if (type === 'last') {
            return 'انتقل إلى الصفحة الأخيرة';
          }
          if (type === 'next') {
            return 'انتقل إلى الصفحة التالية';
          }
          // if (type === 'previous') {
          return 'انتقل إلى الصفحة السابقة';
        },
      },
    },
  },
};
