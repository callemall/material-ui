import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import { Popover } from '@base-ui/react/popover';
import FormControlLabel from '@mui/material/FormControlLabel';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import { useTranslate } from '../../i18n';

const STORAGE_KEY = 'mui-docs-search-products';

const products = [
  { id: 'material-ui', name: 'Material UI', filter: 'productId:material-ui' },
  { id: 'x', name: 'MUI X', filter: 'productCategoryId:x' },
  { id: 'system', name: 'MUI System', filter: 'productId:system' },
  { id: 'toolpad', name: 'Toolpad', filter: 'productCategoryId:toolpad' },
  { id: 'joy-ui', name: 'Joy UI', filter: 'productId:joy-ui' },
  { id: 'base-ui', name: 'MUI Base', filter: 'productId:base-ui' },
];

export function readSearchProducts(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (Array.isArray(stored)) {
      return products.map(({ id }) => id).filter((id) => stored.includes(id));
    }
  } catch {
    // The preference may be unavailable or invalid. Use the default search scope.
  }
  return [];
}

export function writeSearchProducts(selectedProducts: string[]) {
  try {
    if (selectedProducts.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedProducts));
    }
  } catch {
    // Keep the selection for the current page when storage is unavailable.
  }
}

export function getSearchProductFilters(selectedProducts: string[], pageProduct: string) {
  const filters = products
    .filter(({ id }) => selectedProducts.includes(id))
    .map(({ filter }) => filter);

  if (filters.length > 0) {
    return filters.join(' OR ');
  }

  // Keep standalone MUI Base out of the default scope on other sites.
  return pageProduct === 'base-ui' ? undefined : 'NOT productId:base-ui';
}

export interface SearchProductFilterProps {
  selectedProducts: string[];
  onApply: (products: string[]) => void;
}

export function SearchProductFilter({ selectedProducts, onApply }: SearchProductFilterProps) {
  const t = useTranslate();
  const portalRef = React.useRef<HTMLDivElement>(null);
  const actionsRef = React.useRef<Popover.Root.Actions>(null);
  const label = t('algoliaSearchProducts.label');

  function apply(nextProducts: string[]) {
    actionsRef.current?.close();
    onApply(nextProducts);
  }

  return (
    <div ref={portalRef}>
      <Popover.Root
        actionsRef={actionsRef}
        onOpenChange={(open, details) => {
          if (!open && details.reason === 'escape-key') {
            details.event.stopPropagation();
          }
        }}
      >
        <Popover.Trigger render={<Button size="small" startIcon={<FilterListRoundedIcon />} />}>
          {selectedProducts.length === 0
            ? t('algoliaSearchProducts.all')
            : `${label} (${selectedProducts.length})`}
        </Popover.Trigger>
        <Popover.Portal container={portalRef}>
          <Popover.Positioner side="top" align="start" sideOffset={4} style={{ zIndex: 1 }}>
            <Popover.Popup
              render={
                <Box
                  component="form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const formData = new FormData(event.currentTarget);
                    apply(products.map(({ id }) => id).filter((id) => formData.has(id)));
                  }}
                  sx={{
                    minWidth: 208,
                    maxHeight: 'min(20rem, var(--available-height))',
                    overflowY: 'auto',
                    p: 1.5,
                    bgcolor: 'background.paper',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    boxShadow: 4,
                  }}
                />
              }
            >
              <Box component="fieldset" sx={{ border: 0, m: 0, p: 0 }}>
                <Popover.Title
                  render={<Box component="legend" sx={{ typography: 'subtitle2', px: 0 }} />}
                >
                  {label}
                </Popover.Title>
                {products.map(({ id, name }) => (
                  <FormControlLabel
                    key={id}
                    control={
                      <Checkbox
                        name={id}
                        size="small"
                        defaultChecked={selectedProducts.includes(id)}
                      />
                    }
                    label={name}
                    sx={{ display: 'flex', mx: 0 }}
                  />
                ))}
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1 }}>
                <Button size="small" onClick={() => apply([])}>
                  {t('algoliaSearchProducts.clear')}
                </Button>
                <Button size="small" variant="contained" type="submit">
                  {t('algoliaSearchProducts.apply')}
                </Button>
              </Box>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
