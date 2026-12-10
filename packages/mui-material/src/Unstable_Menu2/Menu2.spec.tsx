import * as React from 'react';
import { expectType } from '@mui/types';
import type { Menu as BaseMenu } from '@base-ui/react/menu';
import type { BaseUIEvent } from '@base-ui/react/types';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import SvgIcon from '@mui/material/SvgIcon';
import type {
  Menu2Actions,
  Menu2ChangeEventDetails,
  Menu2ChangeEventReason,
  Menu2Props,
} from '@mui/material/Unstable_Menu2';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';
import type {
  Menu2PopupClassKey,
  Menu2PopupClasses,
  Menu2PopupBackdropState,
  Menu2PopupListState,
  Menu2PopupPortalState,
  Menu2PopupPositionerState,
  Menu2PopupProps,
  Menu2PopupState,
} from '@mui/material/Unstable_Menu2Popup';
import Menu2Popup, {
  getMenu2PopupUtilityClass,
  menu2PopupClasses,
} from '@mui/material/Unstable_Menu2Popup';
import type {
  Menu2SubmenuPopupClassKey,
  Menu2SubmenuPopupClasses,
  Menu2SubmenuPopupListState,
  Menu2SubmenuPopupPortalState,
  Menu2SubmenuPopupPositionerState,
  Menu2SubmenuPopupState,
} from '@mui/material/Unstable_Menu2SubmenuPopup';
import Menu2SubmenuPopup, {
  getMenu2SubmenuPopupUtilityClass,
  menu2SubmenuPopupClasses,
} from '@mui/material/Unstable_Menu2SubmenuPopup';
import type {
  Menu2CheckboxItemChangeEventDetails,
  Menu2CheckboxItemIndicatorState,
  Menu2CheckboxItemOwnerState,
  Menu2CheckboxItemSlotProps,
  Menu2CheckboxItemSlots,
  Menu2CheckboxItemState,
} from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2CheckboxItem, {
  getMenu2CheckboxItemUtilityClass,
  menu2CheckboxItemClasses,
} from '@mui/material/Unstable_Menu2CheckboxItem';
import Menu2Group from '@mui/material/Unstable_Menu2Group';
import type {
  Menu2GroupOwnerState,
  Menu2GroupSlotProps,
  Menu2GroupSlots,
  Menu2GroupState,
} from '@mui/material/Unstable_Menu2Group';
import Menu2GroupLabel from '@mui/material/Unstable_Menu2GroupLabel';
import type {
  Menu2GroupLabelOwnerState,
  Menu2GroupLabelSlotProps,
  Menu2GroupLabelSlots,
  Menu2GroupLabelState,
} from '@mui/material/Unstable_Menu2GroupLabel';
import Menu2Item, { menu2ItemClasses } from '@mui/material/Unstable_Menu2Item';
import type {
  Menu2ItemOwnerState,
  Menu2ItemSlotProps,
  Menu2ItemSlots,
  Menu2ItemState,
} from '@mui/material/Unstable_Menu2Item';
import Menu2LinkItem from '@mui/material/Unstable_Menu2LinkItem';
import type {
  Menu2LinkItemOwnerState,
  Menu2LinkItemSlotProps,
  Menu2LinkItemSlots,
  Menu2LinkItemState,
} from '@mui/material/Unstable_Menu2LinkItem';
import Menu2RadioGroup from '@mui/material/Unstable_Menu2RadioGroup';
import type {
  Menu2RadioGroupChangeEventDetails,
  Menu2RadioGroupOwnerState,
  Menu2RadioGroupProps,
  Menu2RadioGroupSlotProps,
  Menu2RadioGroupSlots,
  Menu2RadioGroupState,
} from '@mui/material/Unstable_Menu2RadioGroup';
import type {
  Menu2RadioItemIndicatorState,
  Menu2RadioItemOwnerState,
  Menu2RadioItemSlotProps,
  Menu2RadioItemSlots,
  Menu2RadioItemState,
} from '@mui/material/Unstable_Menu2RadioItem';
import Menu2RadioItem, {
  getMenu2RadioItemUtilityClass,
  menu2RadioItemClasses,
} from '@mui/material/Unstable_Menu2RadioItem';
import Menu2Separator from '@mui/material/Unstable_Menu2Separator';
import type {
  Menu2SeparatorOwnerState,
  Menu2SeparatorProps,
  Menu2SeparatorSlotProps,
  Menu2SeparatorSlots,
  Menu2SeparatorState,
} from '@mui/material/Unstable_Menu2Separator';
import Menu2Submenu from '@mui/material/Unstable_Menu2Submenu';
import type { Menu2SubmenuChangeEventDetails } from '@mui/material/Unstable_Menu2Submenu';
import Menu2SubmenuTrigger, {
  menu2SubmenuTriggerClasses,
} from '@mui/material/Unstable_Menu2SubmenuTrigger';
import type {
  Menu2SubmenuTriggerOwnerState,
  Menu2SubmenuTriggerSlotProps,
  Menu2SubmenuTriggerSlots,
  Menu2SubmenuTriggerState,
} from '@mui/material/Unstable_Menu2SubmenuTrigger';
import type { Components, ComponentsOverrides } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';
// @ts-expect-error Keep Unstable_Menu2 out of the root barrel, so barrel imports do not load Base UI.
import { Unstable_Menu2 } from '@mui/material';

expectType<Menu2PopupClasses, typeof menu2PopupClasses>(menu2PopupClasses);
expectType<Menu2SubmenuPopupClasses, typeof menu2SubmenuPopupClasses>(menu2SubmenuPopupClasses);
const menuClassKey: Menu2PopupClassKey = 'backdrop';
const submenuClassKey: Menu2SubmenuPopupClassKey = 'root';
getMenu2PopupUtilityClass(menuClassKey);
getMenu2SubmenuPopupUtilityClass(submenuClassKey);

getMenu2CheckboxItemUtilityClass('indicatorIcon');
getMenu2RadioItemUtilityClass('indicatorIcon');
expectType<string, typeof menu2CheckboxItemClasses.indicatorIcon>(
  menu2CheckboxItemClasses.indicatorIcon,
);
expectType<string, typeof menu2RadioItemClasses.indicatorIcon>(menu2RadioItemClasses.indicatorIcon);

<Menu2CheckboxItem icon={<SvgIcon />} checkedIcon={<SvgIcon fontSize="medium" />} />;
<Menu2RadioItem value="one" icon={<span />} checkedIcon={<span />} />;
<Menu2CheckboxItem icon={null} checkedIcon={false} />;
<Menu2RadioItem value="one" icon={null} checkedIcon={false} />;
// @ts-expect-error Icons must be React nodes, not component types.
<Menu2CheckboxItem icon={() => <span />} />;
// @ts-expect-error Icons must be React nodes, not component types.
<Menu2RadioItem value="one" checkedIcon={() => <span />} />;

<Menu2CheckboxItem
  slotProps={{
    indicator: {
      // @ts-expect-error The indicator slot has no nested root slot API.
      slots: { root: 'span' },
    },
  }}
/>;
<Menu2RadioItem
  value="one"
  slotProps={{
    indicator: {
      // @ts-expect-error The indicator slot has no nested root slot API.
      slotProps: { root: { className: 'indicator' } },
    },
  }}
/>;

function Menu2Composition() {
  return (
    <Menu2
      modal={false}
      defaultOpen
      onOpenChange={(open, eventDetails) => {
        expectType<boolean, typeof open>(open);
        eventDetails.cancel();
        eventDetails.preventUnmountOnClose();
      }}
    >
      <Menu2Trigger
        openOnHover
        delay={100}
        closeDelay={0}
        render={<button type="button">Options</button>}
      />
      <Menu2Popup
        anchor={null}
        side="bottom"
        align="start"
        sideOffset={4}
        collisionPadding={8}
        keepMounted
        finalFocus
        slots={{ portal: 'div', positioner: 'div', root: 'div', list: 'div' }}
        slotProps={{
          portal: (ownerState) => {
            expectType<Menu2PopupProps['side'], typeof ownerState.side>(ownerState.side);
            // @ts-expect-error Open state belongs to Menu2, not to Popup props.
            ownerState.open;
            // @ts-expect-error Modal behavior belongs to Menu2, not to Popup props.
            ownerState.modal;
            // @ts-expect-error Keyboard looping belongs to Menu2, not to Popup props.
            ownerState.loopFocus;
            return {};
          },
          positioner: (ownerState) => {
            expectType<Menu2PopupProps['align'], typeof ownerState.align>(ownerState.align);
            return {
              ref: React.createRef<HTMLDivElement>(),
              onPointerDown: (event) => {
                expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(
                  event.currentTarget,
                );
                event.preventBaseUIHandler();
              },
            };
          },
          root: {
            elevation: 4,
            onKeyDown: (event) => {
              expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(
                event.currentTarget,
              );
              event.preventBaseUIHandler();
            },
          },
          list: {},
        }}
      >
        <Menu2Group>
          <Menu2GroupLabel>Menu2Group</Menu2GroupLabel>
          <Menu2Item
            nativeButton={false}
            render={(props, state) => {
              expectType<boolean, typeof state.highlighted>(state.highlighted);
              expectType<boolean, typeof state.disabled>(state.disabled);
              expectType<Menu2ItemState, typeof state>(state);
              // @ts-expect-error The render state has no visual props.
              state.divider;
              return <div {...props} data-active={state.highlighted} />;
            }}
          >
            Menu2Item
          </Menu2Item>
          <Menu2LinkItem
            href="/profile"
            render={(props, state) => {
              expectType<boolean, typeof state.highlighted>(state.highlighted);
              expectType<Menu2LinkItemState, typeof state>(state);
              // @ts-expect-error The render state has no visual props.
              state.divider;
              // @ts-expect-error Link items have no disabled state.
              state.disabled;
              return <a {...props} data-active={state.highlighted} />;
            }}
          >
            Profile
          </Menu2LinkItem>
          <Menu2CheckboxItem
            defaultChecked
            render={(props, state) => {
              expectType<boolean, typeof state.checked>(state.checked);
              expectType<boolean, typeof state.highlighted>(state.highlighted);
              expectType<boolean, typeof state.disabled>(state.disabled);
              expectType<Menu2CheckboxItemState, typeof state>(state);
              // @ts-expect-error The render state has no visual props.
              state.divider;
              return <div {...props} data-active={state.checked} />;
            }}
            slotProps={{
              indicator: (ownerState) => {
                expectType<boolean, typeof ownerState.checked>(ownerState.checked);
                expectType<boolean, typeof ownerState.disabled>(ownerState.disabled);
                expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
                return {
                  render: <i />,
                  keepMounted: false,
                  sx: { color: 'primary.main' },
                  ref: (node) => expectType<HTMLSpanElement | null, typeof node>(node),
                };
              },
            }}
            nativeButton={false}
            onCheckedChange={(checked, eventDetails) => {
              expectType<boolean, typeof checked>(checked);
              expectType<Menu2CheckboxItemChangeEventDetails, typeof eventDetails>(eventDetails);
              eventDetails.cancel();
            }}
          >
            Checkbox
          </Menu2CheckboxItem>
          <Menu2RadioGroup
            defaultValue="one"
            onValueChange={(value, eventDetails) => {
              expectType<any, typeof value>(value);
              expectType<Menu2RadioGroupChangeEventDetails, typeof eventDetails>(eventDetails);
              eventDetails.cancel();
            }}
          >
            <Menu2RadioItem
              value="one"
              nativeButton={false}
              render={(props, state) => {
                expectType<boolean, typeof state.checked>(state.checked);
                expectType<boolean, typeof state.highlighted>(state.highlighted);
                expectType<boolean, typeof state.disabled>(state.disabled);
                expectType<Menu2RadioItemState, typeof state>(state);
                // @ts-expect-error The render state has no visual props.
                state.divider;
                return <div {...props} data-active={state.checked} />;
              }}
              slotProps={{
                indicator: (ownerState) => {
                  expectType<boolean, typeof ownerState.checked>(ownerState.checked);
                  expectType<boolean, typeof ownerState.disabled>(ownerState.disabled);
                  expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
                  return {
                    render: <i />,
                    keepMounted: false,
                    sx: { color: 'primary.main' },
                    ref: (node) => expectType<HTMLSpanElement | null, typeof node>(node),
                  };
                },
              }}
            >
              One
            </Menu2RadioItem>
          </Menu2RadioGroup>
          <Menu2Separator />
          <Menu2Submenu
            closeParentOnEsc
            actionsRef={React.createRef<Menu2Actions>()}
            onOpenChange={(open, eventDetails) => {
              expectType<boolean, typeof open>(open);
              expectType<Menu2SubmenuChangeEventDetails, typeof eventDetails>(eventDetails);
              eventDetails.cancel();
            }}
          >
            <Menu2SubmenuTrigger openOnHover nativeButton={false}>
              More
            </Menu2SubmenuTrigger>
            <Menu2SubmenuPopup
              slotProps={{
                portal: (ownerState) => {
                  expectType<Menu2PopupProps['side'], typeof ownerState.side>(ownerState.side);
                  // @ts-expect-error Open state belongs to Menu2Submenu, not Popup props.
                  ownerState.open;
                  // @ts-expect-error Disabled state belongs to the explicit submenu trigger.
                  expectType<boolean | undefined, typeof ownerState.disabled>(ownerState.disabled);
                  return {};
                },
                root: { onKeyDown: (event) => event.preventBaseUIHandler() },
                positioner: { onPointerDown: (event) => event.preventBaseUIHandler() },
              }}
              sideOffset={2}
            >
              <Menu2Item>Nested</Menu2Item>
            </Menu2SubmenuPopup>
          </Menu2Submenu>
        </Menu2Group>
      </Menu2Popup>
    </Menu2>
  );
}

function ControlledMenu2Items() {
  const [checked, setChecked] = React.useState(false);
  const [value, setValue] = React.useState('one');

  return (
    <Menu2>
      <Menu2Popup>
        <Menu2CheckboxItem checked={checked} onCheckedChange={setChecked} />
        <Menu2RadioGroup value={value} onValueChange={setValue}>
          <Menu2RadioItem value="one">One</Menu2RadioItem>
        </Menu2RadioGroup>
      </Menu2Popup>
    </Menu2>
  );
}

<Menu2CheckboxItem
  // @ts-expect-error Use onCheckedChange(checked, eventDetails) for selection changes.
  onChange={(_event: Event, _checked: boolean, _eventDetails: unknown) => {}}
/>;
<Menu2RadioGroup
  // @ts-expect-error Use onValueChange(value, eventDetails) for selection changes.
  onChange={(_event: Event, _value: string, _eventDetails: unknown) => {}}
/>;

// The root still accepts a DOM change handler.
<Menu2CheckboxItem
  onChange={(event) => {
    expectType<BaseUIEvent<React.ChangeEvent<HTMLElement>>, typeof event>(event);
  }}
/>;
<Menu2RadioItem
  value="one"
  onChange={(event) => {
    expectType<BaseUIEvent<React.ChangeEvent<HTMLElement>>, typeof event>(event);
  }}
/>;
<Menu2RadioGroup
  onChange={(event) => {
    expectType<BaseUIEvent<React.ChangeEvent<HTMLElement>>, typeof event>(event);
  }}
/>;

// Groups, labels, and separators also type their handlers with Base UI events.
<Menu2Group onKeyDown={(event) => event.preventBaseUIHandler()} />;
<Menu2GroupLabel onClick={(event) => event.preventBaseUIHandler()} />;
<Menu2RadioGroup onKeyDown={(event) => event.preventBaseUIHandler()} />;
<Menu2Separator onClick={(event) => event.preventBaseUIHandler()} />;

// Only the checkbox item and the radio group take uncontrolled defaults.
// @ts-expect-error Radio items get the checked state from the group.
<Menu2RadioItem value="one" defaultChecked />;
// @ts-expect-error Items have no uncontrolled value.
<Menu2Item defaultValue="x" />;
// @ts-expect-error Groups have no uncontrolled value.
<Menu2Group defaultValue="x" />;
// @ts-expect-error Labels have no uncontrolled value.
<Menu2GroupLabel defaultValue="x" />;
// @ts-expect-error Separators have no uncontrolled value.
<Menu2Separator defaultValue="x" />;

createTheme({
  components: {
    MuiMenu2: {
      defaultProps: { modal: false },
    },
    MuiMenu2Popup: {
      defaultProps: {
        slots: { backdrop: null },
        align: 'start',
      },
      styleOverrides: {
        root: {},
        portal: {},
        positioner: {},
        backdrop: {},
        list: {},
      },
      variants: [
        {
          props: { align: 'start' },
          style: {},
        },
        {
          props: ({ ownerState }) => {
            expectType<Menu2PopupProps['align'], typeof ownerState.align>(ownerState.align);
            return ownerState.align === 'start';
          },
          style: {},
        },
      ],
    },
    MuiMenu2Submenu: {
      defaultProps: {
        defaultOpen: false,
      },
    },
    MuiMenu2SubmenuPopup: {
      variants: [{ props: { align: 'start' }, style: {} }],
      styleOverrides: {
        root: {},
        portal: {},
        positioner: {},
        list: {},
      },
    },
    MuiMenu2SubmenuTrigger: {
      defaultProps: {
        openOnHover: false,
        disableRipple: true,
        slots: { root: 'div' },
        slotProps: { root: { title: 'More actions' } },
      },
      styleOverrides: {
        root: {
          [`&.${menu2SubmenuTriggerClasses.highlighted}`]: { color: 'red' },
          variants: [
            { props: { open: true, highlighted: true }, style: {} },
            {
              props: ({ open, highlighted, ownerState }) => {
                expectType<boolean, typeof open>(open);
                expectType<boolean, typeof highlighted>(highlighted);
                expectType<boolean, typeof ownerState.open>(ownerState.open);
                expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
                return open && !highlighted;
              },
              style: {},
            },
          ],
        },
        indicator: ({ ownerState }) => {
          expectType<boolean, typeof ownerState.open>(ownerState.open);
          expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
          return {};
        },
      },
      variants: [
        { props: { divider: true, open: true, highlighted: true }, style: {} },
        {
          props: ({ open, highlighted, ownerState }) => {
            expectType<boolean | undefined, typeof open>(open);
            expectType<boolean | undefined, typeof highlighted>(highlighted);
            expectType<boolean | undefined, typeof ownerState.open>(ownerState.open);
            return open === true && highlighted !== true;
          },
          style: {},
        },
      ],
    },
    MuiMenu2Item: {
      styleOverrides: {
        root: { [`&.${menu2ItemClasses.highlighted}`]: { color: 'red' } },
        // The shared key also styles the other item parts, so their own fields are optional.
        startAdornment: ({ ownerState }) => {
          expectType<boolean | undefined, typeof ownerState.checked>(ownerState.checked);
          expectType<boolean | undefined, typeof ownerState.disabled>(ownerState.disabled);
          expectType<boolean | undefined, typeof ownerState.open>(ownerState.open);
          return {};
        },
      },
      variants: [
        {
          props: { divider: true, highlighted: true },
          style: {},
        },
        {
          props: { open: true },
          style: {},
        },
        {
          props: ({ highlighted, ownerState }) => {
            expectType<boolean | undefined, typeof highlighted>(highlighted);
            expectType<boolean | undefined, typeof ownerState.highlighted>(ownerState.highlighted);
            return highlighted === true;
          },
          style: {},
        },
      ],
    },

    MuiMenu2CheckboxItem: {
      defaultProps: {
        icon: <SvgIcon />,
        checkedIcon: null,
        slots: { root: 'div' },
        slotProps: {
          root: { title: 'Checkbox' },
          indicator: { keepMounted: false, sx: { color: 'primary.main' } },
        },
      },
      styleOverrides: { indicator: { minWidth: 40 }, indicatorIcon: { opacity: 0.8 } },
      variants: [
        {
          props: { checked: true, highlighted: true },
          style: {},
        },
        {
          props: ({ checked, highlighted, ownerState }) => {
            expectType<boolean | undefined, typeof checked>(checked);
            expectType<boolean | undefined, typeof highlighted>(highlighted);
            expectType<boolean | undefined, typeof ownerState.checked>(ownerState.checked);
            return checked === true && highlighted !== true;
          },
          style: {},
        },
      ],
    },
    MuiMenu2RadioItem: {
      defaultProps: {
        icon: <SvgIcon />,
        checkedIcon: <SvgIcon fontSize="medium" />,
        slots: { root: 'div' },
        slotProps: {
          root: { title: 'Radio' },
          indicator: { keepMounted: false, sx: { color: 'primary.main' } },
        },
      },
      styleOverrides: { indicator: { minWidth: 40 }, indicatorIcon: { opacity: 0.8 } },
      variants: [
        {
          props: { value: 'small', checked: true, highlighted: true },
          style: {},
        },
        {
          props: ({ checked, highlighted, ownerState }) => {
            expectType<boolean | undefined, typeof checked>(checked);
            expectType<boolean | undefined, typeof highlighted>(highlighted);
            expectType<boolean | undefined, typeof ownerState.checked>(ownerState.checked);
            return checked === true && highlighted !== true;
          },
          style: {},
        },
      ],
    },
    MuiMenu2LinkItem: {
      defaultProps: {
        slots: { root: 'a' },
        slotProps: { root: { target: '_blank', rel: 'noopener' } },
      },
      variants: [
        {
          props: { href: '/profile', highlighted: true },
          style: {},
        },
        {
          props: ({ highlighted, ownerState }) => {
            expectType<boolean | undefined, typeof highlighted>(highlighted);
            expectType<boolean | undefined, typeof ownerState.highlighted>(ownerState.highlighted);
            return highlighted === true;
          },
          style: {},
        },
      ],
    },
  },
});

// @ts-expect-error Use the highlighted class selector in the root override.
const highlightedOverride: ComponentsOverrides['MuiMenu2Item'] = { highlighted: {} };
// @ts-expect-error Use the highlighted class selector in the root override.
const highlightedLinkOverride: ComponentsOverrides['MuiMenu2LinkItem'] = { highlighted: {} };
const highlightedCheckboxOverride: ComponentsOverrides['MuiMenu2CheckboxItem'] = {
  // @ts-expect-error Use the highlighted class selector in the root override.
  highlighted: {},
};
// @ts-expect-error Use the highlighted class selector in the root override.
const highlightedRadioOverride: ComponentsOverrides['MuiMenu2RadioItem'] = { highlighted: {} };
const highlightedSubmenuOverride: ComponentsOverrides['MuiMenu2SubmenuTrigger'] = {
  // @ts-expect-error Use the highlighted class selector in the root override.
  highlighted: {},
};
// @ts-expect-error Use a variant that matches the inset prop.
const insetOverride: ComponentsOverrides['MuiMenu2Item'] = { inset: {} };
// @ts-expect-error Use a variant that matches the inset prop.
const insetLinkOverride: ComponentsOverrides['MuiMenu2LinkItem'] = { inset: {} };
// @ts-expect-error Use a variant that matches the inset prop.
const insetCheckboxOverride: ComponentsOverrides['MuiMenu2CheckboxItem'] = { inset: {} };
// @ts-expect-error Use a variant that matches the inset prop.
const insetRadioOverride: ComponentsOverrides['MuiMenu2RadioItem'] = { inset: {} };
// @ts-expect-error Use a variant that matches the inset prop.
const insetSubmenuOverride: ComponentsOverrides['MuiMenu2SubmenuTrigger'] = { inset: {} };

const customThemeComponents: Components<{ customToken: string }> = {
  MuiMenu2Popup: {
    styleOverrides: { root: ({ theme }) => ({ color: theme.customToken }) },
    variants: [{ props: { align: 'start' }, style: ({ theme }) => ({ color: theme.customToken }) }],
  },
  MuiMenu2RadioItem: {
    styleOverrides: {
      root: ({ ownerState, theme }) => {
        expectType<boolean, typeof ownerState.checked>(ownerState.checked);
        expectType<string, typeof theme.customToken>(theme.customToken);
        return { color: theme.customToken };
      },
      indicator: {
        variants: [
          {
            props: ({ checked, ownerState }) => {
              expectType<boolean, typeof checked>(checked);
              expectType<boolean, typeof ownerState.checked>(ownerState.checked);
              return checked;
            },
            style: ({ theme }) => ({ color: theme.customToken }),
          },
        ],
      },
    },
    variants: [{ props: { checked: true }, style: ({ theme }) => ({ color: theme.customToken }) }],
  },
};

createTheme({
  components: {
    MuiMenu2Popup: {
      defaultProps: {
        // @ts-expect-error Invalid popup prop value.
        align: 'invalid',
      },
      styleOverrides: {
        // @ts-expect-error Unknown popup style slot.
        invalid: {},
      },
      variants: [
        {
          // @ts-expect-error Variant props must retain the popup prop types.
          props: { align: 'invalid' },
          style: {},
        },
      ],
    },
    MuiMenu2Item: {
      defaultProps: {
        // @ts-expect-error Divider is a boolean, not a string.
        divider: 'true',
      },
      variants: [
        {
          // @ts-expect-error Highlighted is a boolean, not a string.
          props: { highlighted: 'true' },
          style: {},
        },
      ],
    },
    MuiMenu2RadioItem: {
      variants: [
        {
          // @ts-expect-error Checked is a boolean, not a string.
          props: { checked: 'true' },
          style: {},
        },
      ],
    },
    MuiMenu2LinkItem: {
      variants: [
        {
          // @ts-expect-error Link items have no checked state.
          props: { checked: true },
          style: {},
        },
      ],
    },
    MuiMenu2SubmenuTrigger: {
      styleOverrides: {
        // @ts-expect-error Nested variants also require a boolean open state.
        root: {
          variants: [
            {
              props: { open: 'true' },
              style: {},
            },
          ],
        },
      },
      variants: [
        {
          // @ts-expect-error Open is a boolean, not a string.
          props: { open: 'true' },
          style: {},
        },
      ],
    },
  },
});

const menuRootOverrides: Components['MuiMenu2'] = {
  // @ts-expect-error Renderless roots have no style slots.
  styleOverrides: { root: {} },
};
const menuRootVariants: Components['MuiMenu2'] = {
  // @ts-expect-error Renderless roots have no visual variants.
  variants: [{ props: { open: true }, style: {} }],
};
const submenuRootOverrides: Components['MuiMenu2Submenu'] = {
  // @ts-expect-error Renderless roots have no style slots.
  styleOverrides: { root: {} },
};
const submenuRootVariants: Components['MuiMenu2Submenu'] = {
  // @ts-expect-error Renderless roots have no visual variants.
  variants: [{ props: { open: true }, style: {} }],
};

// @ts-expect-error Disabled state belongs to the submenu trigger.
<Menu2Submenu disabled />;
<Menu2SubmenuTrigger disabled />;

// Live state is available to theme customization, not as controlled item props.
// @ts-expect-error Highlighted state is controlled by Base UI.
<Menu2Item highlighted />;
// @ts-expect-error Highlighted state is controlled by Base UI.
<Menu2LinkItem highlighted />;
// @ts-expect-error Highlighted state is controlled by Base UI.
<Menu2CheckboxItem highlighted />;
// @ts-expect-error Highlighted state is controlled by Base UI.
<Menu2RadioItem value="one" highlighted />;
// @ts-expect-error Radio checked state is controlled by its group.
<Menu2RadioItem value="one" checked />;
// @ts-expect-error Highlighted state is controlled by Base UI.
<Menu2SubmenuTrigger highlighted />;
// @ts-expect-error The submenu, not its trigger, controls the open state.
<Menu2SubmenuTrigger open />;
<Menu2CheckboxItem
  checked
  onCheckedChange={(checked) => expectType<boolean, typeof checked>(checked)}
/>;

createTheme({
  components: {
    MuiMenu2Item: {
      defaultProps: {
        // @ts-expect-error Live highlighted state is not a default prop.
        highlighted: true,
      },
      styleOverrides: {
        root: (props) => {
          // @ts-expect-error Live state belongs to ownerState, not the slot's own props.
          props.highlighted satisfies boolean;
          return {};
        },
      },
    },
    MuiMenu2LinkItem: {
      defaultProps: {
        // @ts-expect-error Live highlighted state is not a default prop.
        highlighted: true,
      },
    },
    MuiMenu2CheckboxItem: {
      defaultProps: {
        checked: true,
        // @ts-expect-error Live highlighted state is not a default prop.
        highlighted: true,
      },
    },
    MuiMenu2RadioItem: {
      defaultProps: {
        // @ts-expect-error Radio checked state comes from the group, not a default prop.
        checked: true,
      },
    },
    MuiMenu2SubmenuTrigger: {
      defaultProps: {
        // @ts-expect-error Live open state is not a default prop.
        open: true,
      },
    },
  },
});

<Menu2>
  <Menu2Popup
    slots={{ backdrop: null }}
    slotProps={{ backdrop: { sx: { opacity: 0.5 } } }}
  ></Menu2Popup>
</Menu2>;
// @ts-expect-error Configure the visual backdrop with its slot.
<Menu2Popup backdrop />;
// @ts-expect-error Submenu popups have no backdrop.
<Menu2SubmenuPopup backdrop />;
// @ts-expect-error Submenu popups have no backdrop slot.
<Menu2SubmenuPopup slots={{ backdrop: 'div' }} />;
// @ts-expect-error Submenu popups have no backdrop slot.
<Menu2SubmenuPopup slotProps={{ backdrop: {} }} />;

<Menu2SubmenuPopup slotProps={{ list: { className: 'submenu-list', sx: { py: 0 } } }} />;
<Menu2SubmenuPopup
  slotProps={{ list: (ownerState) => ({ sx: { py: 0 }, 'data-side': ownerState.side }) }}
/>;
<Menu2Popup slotProps={{ list: { render: <ul /> } }} />;
<Menu2Popup
  slotProps={{
    list: {
      render: (props, state) => {
        expectType<Menu2PopupListState, typeof state>(state);
        return <ul {...props} />;
      },
    },
  }}
/>;
<Menu2SubmenuPopup
  slotProps={{
    list: {
      render: (props, state) => {
        expectType<Menu2SubmenuPopupListState, typeof state>(state);
        return <ul {...props} />;
      },
    },
  }}
/>;
// @ts-expect-error The list takes render, not component.
<Menu2Popup slotProps={{ list: { component: 'ul' } }} />;
// @ts-expect-error The list takes render, not component.
<Menu2SubmenuPopup slotProps={{ list: { component: 'ul' } }} />;

<Menu2CheckboxItem
  slotProps={{
    indicator: {
      render: (props, state) => {
        expectType<Menu2CheckboxItemIndicatorState, typeof state>(state);
        expectType<boolean, typeof state.checked>(state.checked);
        return <i {...props} />;
      },
    },
  }}
/>;
<Menu2RadioItem
  value="one"
  slotProps={{
    indicator: {
      render: (props, state) => {
        expectType<Menu2RadioItemIndicatorState, typeof state>(state);
        expectType<boolean, typeof state.checked>(state.checked);
        return <i {...props} />;
      },
    },
  }}
/>;
<Menu2SubmenuTrigger
  slotProps={{
    indicator: {
      render: (props, state) => {
        expectType<Menu2SubmenuTriggerState, typeof state>(state);
        return <i {...props} />;
      },
    },
  }}
/>;
// @ts-expect-error The indicator takes render, not component.
<Menu2CheckboxItem slotProps={{ indicator: { component: 'i' } }} />;
// @ts-expect-error The indicator takes render, not component.
<Menu2RadioItem value="one" slotProps={{ indicator: { component: 'i' } }} />;
// @ts-expect-error The indicator takes render, not component.
<Menu2SubmenuTrigger slotProps={{ indicator: { component: 'i' } }} />;

<Menu2SubmenuTrigger slots={{ indicator: null }}>More</Menu2SubmenuTrigger>;
<Menu2Submenu>
  <Menu2SubmenuTrigger slots={{ indicator: null }}>More</Menu2SubmenuTrigger>
  <Menu2SubmenuPopup>
    <Menu2Item>Nested</Menu2Item>
  </Menu2SubmenuPopup>
</Menu2Submenu>;

// @ts-expect-error Popup positioning uses Base UI side/align names.
<Menu2Popup anchorOrigin={{ vertical: 'top', horizontal: 'left' }} />;
// @ts-expect-error closeParentOnEsc belongs to submenu roots.
<Menu2 closeParentOnEsc />;
// @ts-expect-error Arrow positioning is not part of this popup API.
<Menu2Popup arrowPadding={8} />;
// @ts-expect-error Arrow positioning is not part of this popup API.
<Menu2SubmenuPopup arrowPadding={8} />;
// @ts-expect-error Arrow positioning is not part of this popup API.
<Menu2SubmenuPopup slotProps={{ positioner: { arrowPadding: 8 } }} />;
// @ts-expect-error Set positioning props on the popup, not on the positioner slot.
<Menu2Popup slotProps={{ positioner: { side: 'top' } }} />;

<Menu2Submenu>
  <Menu2SubmenuPopup></Menu2SubmenuPopup>
</Menu2Submenu>;

<Menu2SubmenuTrigger
  render={(props, state) => {
    expectType<boolean, typeof state.open>(state.open);
    expectType<boolean, typeof state.highlighted>(state.highlighted);
    expectType<boolean, typeof state.disabled>(state.disabled);
    expectType<Menu2SubmenuTriggerState, typeof state>(state);
    // @ts-expect-error The render state has no visual props.
    state.divider;
    return <div {...props} data-open={state.open} />;
  }}
  slotProps={{
    indicator: (state) => {
      expectType<boolean, typeof state.open>(state.open);
      expectType<boolean, typeof state.highlighted>(state.highlighted);
      return {
        children: <span>Custom</span>,
        ref: React.createRef<HTMLSpanElement>(),
        sx: { color: 'primary.main' },
      };
    },
  }}
/>;

<Menu2SubmenuTrigger
  // @ts-expect-error Submenu triggers never close the parent on activation.
  closeOnClick
/>;

<Menu2>
  <Menu2Popup
    transitionDuration={{ enter: 200, exit: 150 }}
    slots={{ transition: null }}
  ></Menu2Popup>
</Menu2>;

<Menu2Submenu>
  <Menu2SubmenuPopup
    transitionDuration="auto"
    slotProps={{ transition: { easing: 'linear' } }}
  ></Menu2SubmenuPopup>
</Menu2Submenu>;

<Menu2>
  <Menu2Popup
    slotProps={{
      transition: {
        // @ts-expect-error Base UI owns completion; use onOpenChangeComplete.
        onExited: () => {},
      },
    }}
  ></Menu2Popup>
</Menu2>;

<Menu2>
  <Menu2Popup
    slotProps={{
      transition: {
        // @ts-expect-error Base UI owns the popup mounting lifecycle.
        unmountOnExit: true,
      },
    }}
  ></Menu2Popup>
</Menu2>;

<Menu2Popup render={<section />} />;
<Menu2Popup
  render={(props, state) => {
    expectType<Menu2PopupState, typeof state>(state);
    expectType<boolean, typeof state.open>(state.open);
    return <section {...props} />;
  }}
/>;
<Menu2SubmenuPopup
  render={(props, state) => {
    expectType<Menu2SubmenuPopupState, typeof state>(state);
    return <section {...props} />;
  }}
/>;
// @ts-expect-error Pass an element or a function, not a tag name.
<Menu2Popup render="section" />;
// @ts-expect-error The surface takes render, not a component slot prop.
<Menu2Popup slotProps={{ root: { component: 'section' } }} />;
// @ts-expect-error The surface takes the top-level render only.
<Menu2Popup slotProps={{ root: { render: <section /> } }} />;

<Menu2>
  <Menu2Popup
    slotProps={{
      portal: {
        render: (props, state) => {
          expectType<Menu2PopupPortalState, typeof state>(state);
          return <div {...props} />;
        },
      },
      backdrop: {
        render: (props, state) => {
          expectType<Menu2PopupBackdropState, typeof state>(state);
          expectType<boolean, typeof state.open>(state.open);
          return <div {...props} />;
        },
      },
    }}
  ></Menu2Popup>
</Menu2>;
<Menu2SubmenuPopup
  slotProps={{
    portal: {
      render: (props, state) => {
        expectType<Menu2SubmenuPopupPortalState, typeof state>(state);
        return <div {...props} />;
      },
    },
    positioner: {
      render: (props, state) => {
        expectType<Menu2SubmenuPopupPositionerState, typeof state>(state);
        return <div {...props} />;
      },
    },
  }}
/>;
// @ts-expect-error The portal takes render, not component.
<Menu2Popup slotProps={{ portal: { component: 'section' } }} />;
// @ts-expect-error The positioner takes render, not component.
<Menu2Popup slotProps={{ positioner: { component: 'section' } }} />;
// @ts-expect-error The backdrop takes render, not component.
<Menu2Popup slotProps={{ backdrop: { component: 'section' } }} />;
// @ts-expect-error Pass an element or a function, not a tag name.
<Menu2Popup slotProps={{ portal: { render: 'section' } }} />;

<Menu2 open>
  <Menu2Trigger render={<button type="button">Open</button>} />
  <Menu2Popup
    ref={(node) => expectType<HTMLDivElement | null, typeof node>(node)}
    slotProps={{
      portal: (ownerState) => {
        expectType<Menu2PopupProps['align'], typeof ownerState.align>(ownerState.align);
        return {};
      },
    }}
  >
    <Menu2Item>Profile</Menu2Item>
  </Menu2Popup>
</Menu2>;

const controlledMenuProps: Menu2Props = {
  open: true,
  actionsRef: React.createRef<Menu2Actions>(),
  onOpenChange: (open, eventDetails) => {
    expectType<boolean, typeof open>(open);
    expectType<Menu2ChangeEventDetails, typeof eventDetails>(eventDetails);
    expectType<Menu2ChangeEventReason, typeof eventDetails.reason>(eventDetails.reason);
  },
};
const controlledPopupProps: Menu2PopupProps = {
  anchor: React.createRef<HTMLButtonElement>(),
  finalFocus: React.createRef<HTMLButtonElement>(),
  children: <Menu2Item>Profile</Menu2Item>,
};
<Menu2 {...controlledMenuProps}>
  <Menu2Popup {...controlledPopupProps} />
</Menu2>;

// Renderless roots only accept behavior props and children.
// @ts-expect-error Renderless roots have no DOM ref.
<Menu2 ref={React.createRef<HTMLDivElement>()} />;
// @ts-expect-error Surface styles belong to Menu2Popup.
<Menu2 sx={{ padding: 1 }} />;
// @ts-expect-error Surface classes belong to Menu2Popup.
<Menu2 classes={{ root: 'surface' }} />;
// @ts-expect-error Internal slots belong to Menu2Popup.
<Menu2 slots={{ root: 'div' }} />;
// @ts-expect-error Internal slot props belong to Menu2Popup.
<Menu2 slotProps={{ root: { title: 'Menu' } }} />;
// @ts-expect-error HTML attributes belong to Menu2Popup.
<Menu2 id="menu" />;
// @ts-expect-error Positioning belongs to Menu2Popup.
<Menu2 anchor={React.createRef<HTMLButtonElement>()} />;
// @ts-expect-error Focus return belongs to Menu2Popup.
<Menu2 finalFocus />;
// @ts-expect-error Hover opening belongs to Menu2Trigger.
<Menu2 openOnHover />;
// @ts-expect-error Renderless roots have no DOM ref.
<Menu2Submenu ref={React.createRef<HTMLDivElement>()} />;
// @ts-expect-error Surface styles belong to Menu2SubmenuPopup.
<Menu2Submenu sx={{ padding: 1 }} />;
// @ts-expect-error Surface classes belong to Menu2SubmenuPopup.
<Menu2Submenu classes={{ root: 'surface' }} />;
// @ts-expect-error Internal slots belong to Menu2SubmenuPopup.
<Menu2Submenu slots={{ root: 'div' }} />;
// @ts-expect-error Internal slot props belong to Menu2SubmenuPopup.
<Menu2Submenu slotProps={{ root: { title: 'Menu' } }} />;
// @ts-expect-error Open state belongs to the root.
<Menu2Popup open />;
// @ts-expect-error Modal behavior belongs to the root.
<Menu2Popup modal />;
// @ts-expect-error Open state belongs to the root.
<Menu2SubmenuPopup open />;
// @ts-expect-error Modal behavior is not a submenu popup prop.
<Menu2SubmenuPopup modal />;

// @ts-expect-error Detached triggers are not part of the Menu2 API.
<Menu2 handle={{}} />;
// @ts-expect-error Detached trigger IDs are not part of the Menu2 API.
<Menu2 triggerId="profile" />;
// @ts-expect-error Detached trigger IDs are not part of the Menu2 API.
<Menu2 defaultTriggerId="profile" />;
// @ts-expect-error Menu2 children are nodes, not a payload callback.
<Menu2>{() => <Menu2Item>Profile</Menu2Item>}</Menu2>;

// One element per prop: TypeScript reports one excess prop per element.
// @ts-expect-error Menu orientation is not part of this popup API.
<Menu2Popup orientation="horizontal" />;

<Menu2>
  <Menu2Trigger render={<button type="button">Open</button>} />
  <Menu2Popup slotProps={{ portal: { className: 'portal' } }}>
    <Menu2Item>Item</Menu2Item>
  </Menu2Popup>
</Menu2>;

<Menu2>
  <Menu2Popup
    slots={{ positioner: 'div' }}
    slotProps={{
      portal: { ref: React.createRef<HTMLDivElement>(), sx: { zIndex: 1600 } },
      positioner: { sx: { outline: '1px solid' } },
    }}
  ></Menu2Popup>
</Menu2>;

<Menu2Submenu>
  <Menu2SubmenuPopup
    slotProps={{ positioner: { ref: React.createRef<HTMLDivElement>() } }}
  ></Menu2SubmenuPopup>
</Menu2Submenu>;

<Menu2>
  <Menu2Popup
    slotProps={{
      positioner: {
        render: (props, state) => {
          expectType<Menu2PopupPositionerState, typeof state>(state);
          expectType<boolean, typeof state.anchorHidden>(state.anchorHidden);
          return <div {...props} data-side={state.side} />;
        },
      },
    }}
  ></Menu2Popup>
</Menu2>;

<Menu2>
  <Menu2Trigger render={<button type="button">Open</button>} />
  <Menu2Popup>
    <Menu2Submenu>
      <Menu2SubmenuTrigger>More</Menu2SubmenuTrigger>
      {/* @ts-expect-error Menu orientation is not part of this popup API. */}
      <Menu2SubmenuPopup orientation="horizontal">
        <Menu2Item>Item</Menu2Item>
      </Menu2SubmenuPopup>
    </Menu2Submenu>
  </Menu2Popup>
</Menu2>;

// Item, group, label, and separator roots use render.
<Menu2>
  <Menu2Trigger render={<button type="button">Open</button>} />
  <Menu2Popup>
    <Menu2Item ref={(node) => expectType<HTMLElement | null, typeof node>(node)}>Item</Menu2Item>
    <Menu2Item render={<li ref={(node) => expectType<HTMLLIElement | null, typeof node>(node)} />}>
      List item
    </Menu2Item>
    <Menu2Item render={<a href="/anchor" aria-label="Anchor attributes" />}>
      Anchor attributes
    </Menu2Item>
    <Menu2LinkItem
      href="/profile"
      ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
    >
      Link
    </Menu2LinkItem>
    <Menu2CheckboxItem
      ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
      slotProps={{
        indicator: {
          ref: (node) => expectType<HTMLSpanElement | null, typeof node>(node),
        },
      }}
    >
      Checkbox
    </Menu2CheckboxItem>
    <Menu2Separator ref={(node) => expectType<HTMLElement | null, typeof node>(node)} />
    <Menu2Submenu>
      <Menu2SubmenuTrigger
        render={<li ref={(node) => expectType<HTMLLIElement | null, typeof node>(node)} />}
        ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
      >
        More
      </Menu2SubmenuTrigger>
      <Menu2SubmenuPopup>
        <Menu2Item>Nested</Menu2Item>
      </Menu2SubmenuPopup>
    </Menu2Submenu>
  </Menu2Popup>
</Menu2>;

<Menu2>
  <Menu2Trigger render={<button type="button">Open</button>} />
  <Menu2Popup>
    {/* @ts-expect-error Put element-specific attributes on the render element. */}
    <Menu2Item href="/anchor">Item</Menu2Item>
  </Menu2Popup>
</Menu2>;

<Menu2Item render={undefined}>Default item</Menu2Item>;
<Menu2Item
  nativeButton
  render={(props, state) => {
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color satisfies string | undefined;
    // @ts-expect-error Highlighted is a boolean.
    expectType<string, typeof state.highlighted>(state.highlighted);
    return <Button {...props} />;
  }}
>
  Button item
</Menu2Item>;

interface CustomItemRootProps extends React.HTMLAttributes<HTMLDivElement> {
  trackingId: string;
}
const CustomItemRoot = React.forwardRef<HTMLDivElement, CustomItemRootProps>(
  function CustomItemRoot({ trackingId, ...props }, ref) {
    return <div {...props} ref={ref} data-tracking-id={trackingId} />;
  },
);
<Menu2Item render={<CustomItemRoot trackingId="item" ref={React.createRef<HTMLDivElement>()} />}>
  Custom item
</Menu2Item>;
<Menu2Item render={(props) => <CustomItemRoot {...props} trackingId="item" />} />;

const menuItemSlots: Menu2ItemSlots = { root: 'li' };
const menuItemSlotProps: Menu2ItemSlotProps = {
  root: (ownerState) => {
    expectType<Menu2ItemOwnerState, typeof ownerState>(ownerState);
    expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
    expectType<boolean, typeof ownerState.disabled>(ownerState.disabled);
    expectType<boolean, typeof ownerState.disableGutters>(ownerState.disableGutters);
    expectType<boolean, typeof ownerState.divider>(ownerState.divider);
    // The callback receives the props.
    expectType<string | undefined, typeof ownerState.label>(ownerState.label);
    // @ts-expect-error Item state does not include an open state.
    ownerState.open;
    return {
      ref: React.createRef<HTMLDivElement>(),
      title: 'Item',
      'data-highlighted': ownerState.highlighted,
      sx: { px: ownerState.divider ? 1 : 2 },
      onPointerDownCapture: (event) => {
        expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(event.currentTarget);
        event.preventBaseUIHandler();
      },
    };
  },
};
<Menu2Item slots={menuItemSlots} slotProps={menuItemSlotProps} />;
<Menu2Item
  onKeyDown={(event) => {
    expectType<EventTarget & HTMLElement, typeof event.currentTarget>(event.currentTarget);
    if (event.key === 'Enter') {
      event.preventBaseUIHandler();
    }
  }}
  slotProps={{
    root: {
      id: 'custom-item',
      title: 'Item',
      tabIndex: -1,
      'aria-label': 'Item',
      style: { color: 'red' },
      sx: { py: 1 },
      ref: (node) => expectType<HTMLDivElement | null, typeof node>(node),
      onClick: (event) => {
        expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(event.currentTarget);
        expectType<boolean | undefined, typeof event.baseUIHandlerPrevented>(
          event.baseUIHandlerPrevented,
        );
        event.preventBaseUIHandler();
      },
    },
  }}
/>;
<Menu2Item slots={{ root: 'li' }} render={<div />}>
  Replacement root
</Menu2Item>;

// @ts-expect-error Use render or slots.root instead of component.
<Menu2Item component="li" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2Item slots={{ root: <div /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2Item slotProps={{ root: { component: 'li' } }} />;
// @ts-expect-error Custom props belong to the render element.
<Menu2Item trackingId="item" render={<CustomItemRoot trackingId="item" />} />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2Item render="li" />;
// @ts-expect-error Omit render to use the default element.
<Menu2Item render={null} />;

<Menu2LinkItem render={undefined} href="/profile" target="_blank" rel="noopener" />;
<Menu2LinkItem
  render={
    <a
      href="/profile"
      aria-label="Profile"
      ref={(node) => expectType<HTMLAnchorElement | null, typeof node>(node)}
      onClick={(event) => {
        expectType<EventTarget & HTMLAnchorElement, typeof event.currentTarget>(
          event.currentTarget,
        );
      }}
    />
  }
>
  Profile
</Menu2LinkItem>;
<Menu2LinkItem
  href="/profile"
  onClick={(event) => {
    expectType<EventTarget & HTMLAnchorElement, typeof event.currentTarget>(event.currentTarget);
    event.preventBaseUIHandler();
  }}
  render={(props, state) => {
    expectType<string | undefined, typeof props.href>(props.href);
    expectType<React.HTMLAttributeAnchorTarget | undefined, typeof props.target>(props.target);
    expectType<boolean, typeof state.highlighted>(state.highlighted);
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <Link {...props} underline={state.highlighted ? 'always' : 'none'} />;
  }}
>
  Profile
</Menu2LinkItem>;

interface RouterLinkProps extends Omit<React.ComponentPropsWithoutRef<'a'>, 'href'> {
  to: string;
}
const RouterLink = React.forwardRef<HTMLAnchorElement, RouterLinkProps>(function RouterLink(
  { to, ...props },
  ref,
) {
  return (
    <a {...props} href={to} ref={ref}>
      {props.children}
    </a>
  );
});
<Menu2LinkItem render={<RouterLink to="/profile" ref={React.createRef<HTMLAnchorElement>()} />} />;
<Menu2LinkItem render={(props) => <RouterLink {...props} to="/profile" />} />;
// @ts-expect-error Router props belong to the render element.
<Menu2LinkItem to="/profile" render={<RouterLink to="/profile" />} />;
const menuLinkItemSlots: Menu2LinkItemSlots = { root: 'a' };
const menuLinkItemSlotProps: Menu2LinkItemSlotProps = {
  root: (ownerState) => {
    expectType<Menu2LinkItemOwnerState, typeof ownerState>(ownerState);
    expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
    // The callback receives the props.
    expectType<string | undefined, typeof ownerState.href>(ownerState.href);
    // @ts-expect-error Link item state does not include an open state.
    ownerState.open;
    return {
      href: '/profile',
      target: '_blank',
      rel: 'noopener',
      'data-highlighted': ownerState.highlighted,
      sx: { px: ownerState.divider ? 1 : 2 },
      ref: React.createRef<HTMLAnchorElement>(),
      onClick: (event) => {
        expectType<EventTarget & HTMLAnchorElement, typeof event.currentTarget>(
          event.currentTarget,
        );
        event.preventBaseUIHandler();
      },
    };
  },
};
<Menu2LinkItem
  slots={menuLinkItemSlots}
  slotProps={menuLinkItemSlotProps}
  render={<a href="/projects">Projects</a>}
/>;
<Menu2LinkItem slotProps={{ root: { href: '/profile', download: true, title: 'Profile' } }} />;
// @ts-expect-error Use render or slots.root to select the link item root.
<Menu2LinkItem component="a" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2LinkItem slots={{ root: <a href="/projects">Projects</a> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2LinkItem slotProps={{ root: { component: 'a' } }} />;
// @ts-expect-error Link items do not support disabled.
<Menu2LinkItem disabled />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2LinkItem render="a" />;
// @ts-expect-error Omit render to use the default anchor.
<Menu2LinkItem render={null} />;

<Menu2CheckboxItem render={undefined}>Default checkbox item</Menu2CheckboxItem>;
<Menu2CheckboxItem
  render={<button type="button" aria-label="Checkbox" ref={React.createRef<HTMLButtonElement>()} />}
>
  Button checkbox item
</Menu2CheckboxItem>;
<Menu2CheckboxItem
  nativeButton
  render={(props, state) => {
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <Button {...props} variant={state.checked ? 'contained' : 'text'} />;
  }}
  icon={<span>Unchecked</span>}
  checkedIcon={<span>Checked</span>}
  slots={{ indicator: 'span' }}
>
  Checkbox item
</Menu2CheckboxItem>;
<Menu2CheckboxItem
  render={<CustomItemRoot trackingId="checkbox" ref={React.createRef<HTMLDivElement>()} />}
/>;
<Menu2CheckboxItem render={(props) => <CustomItemRoot {...props} trackingId="checkbox" />} />;
// @ts-expect-error Custom props belong to the render element.
<Menu2CheckboxItem trackingId="checkbox" />;
const menuCheckboxItemSlots: Menu2CheckboxItemSlots = {
  root: 'li',
  indicator: 'span',
};
const menuCheckboxItemSlotProps: Menu2CheckboxItemSlotProps = {
  root: (ownerState) => {
    expectType<Menu2CheckboxItemOwnerState, typeof ownerState>(ownerState);
    expectType<boolean, typeof ownerState.checked>(ownerState.checked);
    expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
    // The callback receives the props.
    expectType<React.ReactNode, typeof ownerState.icon>(ownerState.icon);
    // @ts-expect-error Checkbox item state does not include an open state.
    ownerState.open;
    return {
      'data-checked': ownerState.checked,
      ref: React.createRef<HTMLDivElement>(),
      sx: { opacity: ownerState.disabled ? 0.5 : 1 },
    };
  },
  indicator: { keepMounted: true },
};
<Menu2CheckboxItem
  slots={menuCheckboxItemSlots}
  slotProps={menuCheckboxItemSlotProps}
  render={<div />}
  onClick={(event) => event.preventBaseUIHandler()}
/>;
<Menu2CheckboxItem
  slotProps={{ root: { title: 'Checkbox', onClick: (event) => event.preventBaseUIHandler() } }}
/>;
// @ts-expect-error Use render or slots.root to select the checkbox item root.
<Menu2CheckboxItem component="li" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2CheckboxItem slots={{ root: <div /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2CheckboxItem slotProps={{ root: { component: 'li' } }} />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2CheckboxItem render="li" />;
// @ts-expect-error Omit render to use the default element.
<Menu2CheckboxItem render={null} />;

<Menu2RadioItem
  value="one"
  render={undefined}
  ref={(node) => {
    expectType<HTMLElement | null, typeof node>(node);
  }}
>
  Default radio item
</Menu2RadioItem>;
<Menu2RadioItem
  value="one"
  render={<button type="button" aria-label="Radio" ref={React.createRef<HTMLButtonElement>()} />}
>
  Button radio item
</Menu2RadioItem>;
<Menu2RadioItem
  value="one"
  nativeButton
  render={(props, state) => {
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <Button {...props} variant={state.checked ? 'contained' : 'text'} />;
  }}
  icon={<span>Unchecked</span>}
  checkedIcon={<span>Checked</span>}
  slots={{ indicator: 'span' }}
>
  Radio item
</Menu2RadioItem>;
<Menu2RadioItem
  value="one"
  render={<CustomItemRoot trackingId="radio" ref={React.createRef<HTMLDivElement>()} />}
/>;
<Menu2RadioItem value="one" render={(props) => <CustomItemRoot {...props} trackingId="radio" />} />;
// @ts-expect-error Custom props belong to the render element.
<Menu2RadioItem value="one" trackingId="radio" />;
const menuRadioItemSlots: Menu2RadioItemSlots = {
  root: 'li',
  indicator: 'span',
};
const menuRadioItemSlotProps: Menu2RadioItemSlotProps = {
  root: (ownerState) => {
    expectType<Menu2RadioItemOwnerState, typeof ownerState>(ownerState);
    expectType<boolean, typeof ownerState.checked>(ownerState.checked);
    expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
    // The callback receives the props.
    expectType<React.ReactNode, typeof ownerState.icon>(ownerState.icon);
    // @ts-expect-error Radio item state does not include an open state.
    ownerState.open;
    return {
      'data-checked': ownerState.checked,
      onPointerDownCapture: (event) => event.preventBaseUIHandler(),
      ref: React.createRef<HTMLDivElement>(),
      sx: { opacity: ownerState.disabled ? 0.5 : 1 },
    };
  },
  indicator: { keepMounted: true },
};
<Menu2RadioItem
  value="one"
  slots={menuRadioItemSlots}
  slotProps={menuRadioItemSlotProps}
  render={<div />}
  onClick={(event) => event.preventBaseUIHandler()}
/>;
<Menu2RadioItem value="one" slotProps={{ root: { title: 'Radio' } }} />;
// @ts-expect-error Use render or slots.root to select the radio item root.
<Menu2RadioItem value="one" component="li" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2RadioItem value="one" slots={{ root: <div /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2RadioItem value="one" slotProps={{ root: { component: 'li' } }} />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2RadioItem value="one" render="li" />;
// @ts-expect-error Omit render to use the default element.
<Menu2RadioItem value="one" render={null} />;

<Menu2SubmenuTrigger render={undefined}>Default submenu trigger</Menu2SubmenuTrigger>;
<Menu2SubmenuTrigger
  render={
    <button type="button" aria-label="More actions" ref={React.createRef<HTMLButtonElement>()} />
  }
/>;
<Menu2SubmenuTrigger
  nativeButton
  render={(props, state) => {
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <Button {...props} variant={state.open ? 'contained' : 'text'} />;
  }}
  slots={{ indicator: 'span' }}
>
  More actions
</Menu2SubmenuTrigger>;
<Menu2SubmenuTrigger
  render={<CustomItemRoot trackingId="submenu" ref={React.createRef<HTMLDivElement>()} />}
/>;
<Menu2SubmenuTrigger render={(props) => <CustomItemRoot {...props} trackingId="submenu" />} />;
// @ts-expect-error Custom props belong to the render element.
<Menu2SubmenuTrigger trackingId="submenu" />;
const menuSubmenuTriggerSlots: Menu2SubmenuTriggerSlots = { root: 'li', indicator: 'span' };
const menuSubmenuTriggerSlotProps: Menu2SubmenuTriggerSlotProps = {
  root: (ownerState) => {
    expectType<Menu2SubmenuTriggerOwnerState, typeof ownerState>(ownerState);
    expectType<boolean, typeof ownerState.open>(ownerState.open);
    expectType<boolean, typeof ownerState.highlighted>(ownerState.highlighted);
    // The callback receives the props.
    expectType<string | undefined, typeof ownerState.label>(ownerState.label);
    // @ts-expect-error The open state is a boolean.
    expectType<string, typeof ownerState.open>(ownerState.open);
    return {
      'data-open': ownerState.open,
      onKeyDown: (event) => event.preventBaseUIHandler(),
      ref: React.createRef<HTMLDivElement>(),
      sx: { opacity: ownerState.disabled ? 0.5 : 1 },
    };
  },
  indicator: { children: 'More' },
};
<Menu2SubmenuTrigger
  slots={menuSubmenuTriggerSlots}
  slotProps={menuSubmenuTriggerSlotProps}
  render={<div />}
  onKeyDown={(event) => event.preventBaseUIHandler()}
/>;
<Menu2SubmenuTrigger slotProps={{ root: { title: 'More actions' } }} />;
// @ts-expect-error Use render or slots.root to select the submenu trigger root.
<Menu2SubmenuTrigger component="li" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2SubmenuTrigger slots={{ root: <div /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2SubmenuTrigger slotProps={{ root: { component: 'li' } }} />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2SubmenuTrigger render="li" />;
// @ts-expect-error Omit render to use the default element.
<Menu2SubmenuTrigger render={null} />;

<Menu2Group
  render={undefined}
  ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
  onChange={(event) => expectType<BaseUIEvent<React.ChangeEvent<HTMLElement>>, typeof event>(event)}
/>;
<Menu2Group
  render={<ul ref={(node) => expectType<HTMLUListElement | null, typeof node>(node)} />}
/>;
<Menu2Group
  render={(props, state) => {
    expectType<Menu2GroupState, typeof state>(state);
    // @ts-expect-error Group render state has no fields.
    state.disabled;
    // @ts-expect-error Groups do not expose item state.
    state.highlighted;
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <CustomItemRoot {...props} trackingId="group" />;
  }}
>
  <Menu2GroupLabel>Projects</Menu2GroupLabel>
  <Menu2Item>Open</Menu2Item>
</Menu2Group>;
<Menu2Group
  render={<CustomItemRoot trackingId="group" ref={React.createRef<HTMLDivElement>()} />}
/>;
// @ts-expect-error Custom props belong to the render element.
<Menu2Group trackingId="group" />;
const menuGroupSlots = { root: 'section' } satisfies Menu2GroupSlots;
const menuGroupSlotProps: Menu2GroupSlotProps = {
  root: (ownerState) => {
    expectType<Menu2GroupOwnerState, typeof ownerState>(ownerState);
    // The callback receives the props.
    expectType<string | undefined, typeof ownerState.title>(ownerState.title);
    // @ts-expect-error Groups have no disabled state.
    ownerState.disabled;
    return {
      title: 'Projects',
      'data-group': 'projects',
      sx: { px: 2 },
      ref: (node) => expectType<HTMLDivElement | null, typeof node>(node),
      onClick: (event) =>
        expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(event.currentTarget),
    };
  },
};
<Menu2Group slots={menuGroupSlots} slotProps={menuGroupSlotProps} render={<section />} />;
<Menu2Group slotProps={{ root: { title: 'Projects', ref: React.createRef<HTMLDivElement>() } }} />;
// @ts-expect-error Use render or slots.root to select the group root.
<Menu2Group component="ul" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2Group slots={{ root: <section /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2Group slotProps={{ root: { component: 'section' } }} />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2Group render="ul" />;
// @ts-expect-error Omit render to use the default element.
<Menu2Group render={null} />;

<Menu2RadioGroup
  render={undefined}
  ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
/>;
<Menu2RadioGroup
  render={<ul ref={(node) => expectType<HTMLUListElement | null, typeof node>(node)} />}
/>;
<Menu2RadioGroup
  disabled
  defaultValue="list"
  render={(props, state) => {
    expectType<Menu2RadioGroupState, typeof state>(state);
    expectType<boolean, typeof state.disabled>(state.disabled);
    // @ts-expect-error Radio group render state does not expose its value.
    state.value;
    // @ts-expect-error Radio group render state does not expose item state.
    state.checked;
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <CustomItemRoot {...props} trackingId="radio-group" data-disabled={state.disabled} />;
  }}
>
  <Menu2RadioItem value="list">List</Menu2RadioItem>
</Menu2RadioGroup>;
<Menu2RadioGroup
  render={<CustomItemRoot trackingId="radio-group" ref={React.createRef<HTMLDivElement>()} />}
/>;
// @ts-expect-error Custom props belong to the render element.
<Menu2RadioGroup trackingId="radio-group" />;
const menuRadioGroupSlots = { root: 'section' } satisfies Menu2RadioGroupSlots;
const menuRadioGroupSlotProps: Menu2RadioGroupSlotProps = {
  root: (ownerState) => {
    expectType<Menu2RadioGroupOwnerState, typeof ownerState>(ownerState);
    expectType<boolean, typeof ownerState.disabled>(ownerState.disabled);
    // @ts-expect-error Disabled is a boolean.
    expectType<string, typeof ownerState.disabled>(ownerState.disabled);
    // The callback receives the props.
    expectType<Menu2RadioGroupProps['onValueChange'], typeof ownerState.onValueChange>(
      ownerState.onValueChange,
    );
    return {
      title: 'Layout',
      'data-disabled': ownerState.disabled,
      sx: { opacity: ownerState.disabled ? 0.5 : 1 },
      ref: (node) => expectType<HTMLDivElement | null, typeof node>(node),
      onClick: (event) =>
        expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(event.currentTarget),
    };
  },
};
<Menu2RadioGroup
  slots={menuRadioGroupSlots}
  slotProps={menuRadioGroupSlotProps}
  render={<section />}
/>;
<Menu2RadioGroup
  slotProps={{ root: { title: 'Layout', ref: React.createRef<HTMLDivElement>() } }}
/>;
// @ts-expect-error Use render or slots.root to select the radio group root.
<Menu2RadioGroup component="ul" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2RadioGroup slots={{ root: <section /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2RadioGroup slotProps={{ root: { component: 'section' } }} />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2RadioGroup render="ul" />;
// @ts-expect-error Omit render to use the default element.
<Menu2RadioGroup render={null} />;

<Menu2GroupLabel
  color="default"
  disableGutters={false}
  inset={false}
  render={undefined}
  ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
>
  Projects
</Menu2GroupLabel>;
<Menu2GroupLabel
  render={
    <p title="Section" ref={(node) => expectType<HTMLParagraphElement | null, typeof node>(node)} />
  }
>
  Projects
</Menu2GroupLabel>;
<Menu2GroupLabel
  color="primary"
  disableGutters
  inset
  sx={{ fontWeight: 700 }}
  render={(props, state) => {
    expectType<Menu2GroupLabelState, typeof state>(state);
    expectType<BaseMenu.GroupLabel.State, typeof state>(state);
    // @ts-expect-error GroupLabel render state has no fields.
    state.disabled;
    // @ts-expect-error Visual props are not part of the render state.
    state.inset;
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <p {...props} />;
  }}
>
  Projects
</Menu2GroupLabel>;
<Menu2GroupLabel color="inherit" render={<div ref={React.createRef<HTMLDivElement>()} />} />;
<Menu2GroupLabel
  render={<CustomItemRoot trackingId="label" ref={React.createRef<HTMLDivElement>()} />}
/>;
<Menu2GroupLabel render={(props) => <CustomItemRoot {...props} trackingId="label" />} />;
// @ts-expect-error Custom props belong to the render element.
<Menu2GroupLabel trackingId="label" />;
const menuGroupLabelSlots = { root: 'p' } satisfies Menu2GroupLabelSlots;
const menuGroupLabelSlotProps: Menu2GroupLabelSlotProps = {
  root: (ownerState) => {
    expectType<Menu2GroupLabelOwnerState, typeof ownerState>(ownerState);
    // The callback receives the props, including the visual props.
    expectType<boolean | undefined, typeof ownerState.inset>(ownerState.inset);
    // @ts-expect-error Labels have no disabled state.
    ownerState.disabled;
    return {
      title: 'Projects',
      'data-label': 'projects',
      sx: { fontWeight: 700 },
      ref: (node) => expectType<HTMLDivElement | null, typeof node>(node),
      onClick: (event) =>
        expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(event.currentTarget),
    };
  },
};
<Menu2GroupLabel slots={menuGroupLabelSlots} slotProps={menuGroupLabelSlotProps} render={<p />} />;
<Menu2GroupLabel
  slotProps={{ root: { title: 'Projects', ref: React.createRef<HTMLDivElement>() } }}
/>;
// @ts-expect-error Use render or slots.root to select the label root.
<Menu2GroupLabel component="p" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2GroupLabel slots={{ root: <p /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2GroupLabel slotProps={{ root: { component: 'p' } }} />;
// @ts-expect-error Visual props belong on Menu2GroupLabel.
<Menu2GroupLabel slotProps={{ root: { disableGutters: true } }} />;
// @ts-expect-error GroupLabel is always non-sticky.
<Menu2GroupLabel disableSticky />;
// @ts-expect-error The label supports only the default, inherit, and primary colors.
<Menu2GroupLabel color="secondary" />;
// @ts-expect-error The gutters option requires a boolean.
<Menu2GroupLabel disableGutters="true" />;
// @ts-expect-error The inset option requires a boolean.
<Menu2GroupLabel inset="true" />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2GroupLabel render="p" />;
// @ts-expect-error Omit render to use the default element.
<Menu2GroupLabel render={null} />;

<Menu2Separator
  render={undefined}
  ref={(node) => expectType<HTMLElement | null, typeof node>(node)}
/>;
<Menu2Separator
  render={<hr ref={(node) => expectType<HTMLHRElement | null, typeof node>(node)} />}
/>;
<Menu2Separator
  orientation="vertical"
  variant="inset"
  flexItem
  textAlign="right"
  render={(props, state) => {
    expectType<Menu2SeparatorState, typeof state>(state);
    expectType<'horizontal' | 'vertical', typeof state.orientation>(state.orientation);
    // @ts-expect-error The separator has no item state.
    state.highlighted;
    // @ts-expect-error Visual props are not part of the render state.
    state.variant;
    // @ts-expect-error Render props omit the legacy HTML color attribute.
    props.color;
    return <Divider {...props} orientation={state.orientation} />;
  }}
/>;
<Menu2Separator absolute variant="middle" textAlign="left" sx={{ my: 2 }} />;
<Menu2Separator
  render={<CustomItemRoot trackingId="separator" ref={React.createRef<HTMLDivElement>()} />}
/>;
<Menu2Separator render={(props) => <CustomItemRoot {...props} trackingId="separator" />} />;
// @ts-expect-error Custom props belong to the render element.
<Menu2Separator trackingId="separator" />;
const menuSeparatorSlots = { root: 'hr' } satisfies Menu2SeparatorSlots;
const menuSeparatorSlotProps: Menu2SeparatorSlotProps = {
  root: (ownerState) => {
    expectType<Menu2SeparatorOwnerState, typeof ownerState>(ownerState);
    expectType<'horizontal' | 'vertical', typeof ownerState.orientation>(ownerState.orientation);
    // @ts-expect-error The separator has no item state.
    ownerState.highlighted;
    // The callback receives the props, including the visual props.
    expectType<Menu2SeparatorProps['variant'], typeof ownerState.variant>(ownerState.variant);
    return {
      title: 'Section end',
      'data-direction': ownerState.orientation,
      sx: { my: ownerState.orientation === 'horizontal' ? 1 : 0 },
      ref: (node) => expectType<HTMLDivElement | null, typeof node>(node),
      onClick: (event) =>
        expectType<EventTarget & HTMLDivElement, typeof event.currentTarget>(event.currentTarget),
    };
  },
};
<Menu2Separator slots={menuSeparatorSlots} slotProps={menuSeparatorSlotProps} render={<hr />} />;
<Menu2Separator
  slotProps={{ root: { title: 'Section end', ref: React.createRef<HTMLDivElement>() } }}
/>;
// @ts-expect-error Use render or slots.root to select the separator root.
<Menu2Separator component="hr" />;
// @ts-expect-error Root slots require a component type, not an element.
<Menu2Separator slots={{ root: <hr /> }} />;
// @ts-expect-error The root slot does not expose a component prop.
<Menu2Separator slotProps={{ root: { component: 'hr' } }} />;
// @ts-expect-error Visual props belong on Menu2Separator.
<Menu2Separator slotProps={{ root: { variant: 'inset' } }} />;
// @ts-expect-error Use a supported Divider variant.
<Menu2Separator variant="outlined" />;
// @ts-expect-error Use a supported Divider text alignment.
<Menu2Separator textAlign="justify" />;
// @ts-expect-error Set color on the render element.
<Menu2Separator color="red" />;
// @ts-expect-error The render prop requires an element or a callback.
<Menu2Separator render="hr" />;
// @ts-expect-error Omit render to use the default element.
<Menu2Separator render={null} />;

createTheme({
  components: {
    MuiMenu2GroupLabel: {
      defaultProps: {
        color: 'primary',
        disableGutters: true,
        inset: true,
      },
    },
    MuiMenu2Separator: {
      defaultProps: {
        absolute: false,
        flexItem: true,
        textAlign: 'left',
        variant: 'inset',
      },
      styleOverrides: {
        root: ({ ownerState }) => {
          expectType<'horizontal' | 'vertical', typeof ownerState.orientation>(
            ownerState.orientation,
          );
          return { marginTop: ownerState.orientation === 'horizontal' ? 8 : 0 };
        },
      },
    },
    MuiMenu2RadioGroup: {
      styleOverrides: {
        root: ({ ownerState }) => {
          expectType<boolean, typeof ownerState.disabled>(ownerState.disabled);
          return { opacity: ownerState.disabled ? 0.6 : 1 };
        },
      },
    },
  },
});
