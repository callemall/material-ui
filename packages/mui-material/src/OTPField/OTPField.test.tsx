import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '@base-ui/react/field';
import { act, createRenderer, isJsdom, screen, within } from '@mui/internal-test-utils';
import { useFormControl } from '@mui/material/FormControl';
import { formHelperTextClasses } from '@mui/material/FormHelperText';
import { formLabelClasses } from '@mui/material/FormLabel';
import { inputBaseClasses } from '@mui/material/InputBase';
import { createTheme, StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import type { OTPFieldOwnerState } from '@mui/material/OTPField';
import OTPField, {
  OTPFieldInput,
  OTPFieldSeparator,
  otpFieldClasses as classes,
} from '@mui/material/OTPField';
import describeConformance from '../../test/describeConformance';

describe('<OTPField />', () => {
  const { render, renderToString } = createRenderer();

  describeConformance(<OTPField label="PIN" length={2} />, () => ({
    classes,
    render,
    muiName: 'MuiOTPField',
    refInstanceof: window.HTMLDivElement,
    testVariantProps: { mask: true },
    skip: ['componentProp'],
  }));

  describe('structure', () => {
    it.each([
      [6, undefined],
      [4, 4],
    ])('renders %i character inputs when length is %s', (count, length) => {
      render(<OTPField label="Verification code" length={length} />);

      const group = screen.getByRole('group', { name: 'Verification code' });
      expect(within(group).getAllByRole('textbox')).to.have.lengthOf(count);
    });

    it('applies the group class to the input group', () => {
      render(<OTPField label="Verification code" classes={{ group: 'custom-group' }} />);

      const group = screen.getByRole('group', { name: 'Verification code' });
      expect(group).to.have.class(classes.group).and.have.class('custom-group');
    });
  });

  describe('composition', () => {
    it('highlights only the first empty box when focus is redirected there', async () => {
      const { user } = render(<OTPField label="Code" length={2} />);
      const [first, second] = screen.getAllByRole('textbox');

      await user.click(second);

      expect(first.parentElement).to.have.class(inputBaseClasses.focused);
      expect(second.parentElement).not.to.have.class(inputBaseClasses.focused);
      expect(screen.getByText('Code')).to.have.class(formLabelClasses.focused);
    });

    it.each([true, false])(
      'applies focused={%s} to the edited character and then the first empty character on blur',
      async (focused) => {
        const { user } = render(
          <OTPField label="Code" length={2} defaultValue="1" focused={focused} />,
        );
        const group = screen.getByRole('group');
        const [first, second] = within(group).getAllByRole('textbox');
        const highlightedBoxes = () =>
          Array.from(group.querySelectorAll(`.${inputBaseClasses.focused}`));

        await user.click(first);
        expect(highlightedBoxes()).to.deep.equal(focused ? [first.parentElement] : []);
        await user.tab();
        expect(highlightedBoxes()).to.deep.equal(focused ? [second.parentElement] : []);
      },
    );

    it.skipIf(isJsdom())(
      'highlights the autofocused character in a partially filled code after hydration',
      () => {
        const { hydrate } = renderToString(
          <OTPField label="Code" defaultValue="1" length={2} autoFocus />,
        );
        const [first, second] = screen.getAllByRole<HTMLInputElement>('textbox');
        act(() => first.focus());
        act(() => {
          hydrate();
        });

        expect(first.parentElement).to.have.class(inputBaseClasses.focused);
        expect(second.parentElement).not.to.have.class(inputBaseClasses.focused);
        act(() => first.blur());
      },
    );

    it('shares the field settings and active character with a custom outline slot', () => {
      function CharacterOutline() {
        const field = useFormControl();
        return field?.focused ? <span data-testid="active-outline" data-size={field.size} /> : null;
      }
      const theme = createTheme({
        components: {
          MuiFormControl: { defaultProps: { focused: true } },
          MuiOutlinedInput: { defaultProps: { slots: { notchedOutline: CharacterOutline } } },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <OTPField label="Code" size="small" length={2} defaultValue="1" />
        </ThemeProvider>,
      );

      const outline = screen.getByTestId('active-outline');
      const second = screen.getByRole('textbox', { name: 'Character 2 of 2' });
      expect(second.parentElement).to.contain(outline);
      expect(outline).to.have.attribute('data-size', 'small');
    });

    it('passes the resolved input color and OTP focus handler to a themed input slot', async () => {
      const ThemeInput = React.forwardRef<
        HTMLInputElement,
        React.ComponentPropsWithoutRef<'input'> & { ownerState?: { color?: string } }
      >(function ThemeInput({ ownerState, ...props }, ref) {
        return <input {...props} ref={ref} data-color={ownerState?.color} />;
      });
      const theme = createTheme({
        components: {
          MuiOutlinedInput: { defaultProps: { color: 'secondary', slots: { input: ThemeInput } } },
        },
      });
      const handleFocus = vi.fn();
      const { user } = render(
        <ThemeProvider theme={theme}>
          <OTPField length={2} label="Code" color="success">
            <OTPFieldInput />
            <OTPFieldInput onFocus={handleFocus} />
          </OTPField>
        </ThemeProvider>,
      );
      const [first, second] = screen.getAllByRole('textbox');
      expect(second).to.have.attribute('data-color', 'secondary');
      await user.click(second);
      expect(handleFocus).toHaveBeenCalledWith(expect.objectContaining({ target: second }));
      expect(first).toHaveFocus();
    });

    it('uses the entire code to determine whether the label and helper text are filled', async () => {
      const { user } = render(
        <OTPField label="Code" helperText="Two digits" length={2} defaultValue="1" />,
      );
      const label = screen.getByText('Code');
      const helper = screen.getByText('Two digits');

      expect(label).to.have.class(formLabelClasses.filled);
      expect(helper).to.have.class(formHelperTextClasses.filled);

      await user.click(screen.getByRole('textbox', { name: 'Code' }));
      await user.keyboard('{Backspace}');
      expect(label).not.to.have.class(formLabelClasses.filled);
      expect(helper).not.to.have.class(formHelperTextClasses.filled);
    });

    it.skipIf(isJsdom())('shares the available width between boxes around a separator', () => {
      render(
        <div style={{ width: 240 }}>
          <OTPField label="Code" length={2} fullWidth slotProps={{ group: { style: { gap: 0 } } }}>
            <OTPFieldInput />
            <OTPFieldSeparator style={{ width: 24 }} />
            <OTPFieldInput />
          </OTPField>
        </div>,
      );
      for (const input of screen.getAllByRole('textbox')) {
        expect(input.getBoundingClientRect().width).to.equal((240 - 24) / 2);
      }
    });

    it.skipIf(isJsdom()).each([false, true])(
      'lets the input theme override the full-width box layout with modularCssLayers=%s',
      (modularCssLayers) => {
        const theme = createTheme({
          modularCssLayers,
          components: {
            MuiOutlinedInput: { styleOverrides: { root: { minWidth: 32, flexGrow: 2 } } },
          },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <OTPField label="Code" length={2} fullWidth />
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        const input = screen.getByRole('textbox', { name: 'Code' });
        const boxStyle = getComputedStyle(input.parentElement!);
        expect(boxStyle.minWidth).to.equal('32px');
        expect(boxStyle.flexGrow).to.equal('2');
      },
    );

    it('passes input theme defaults to generated inputs and their root style override', () => {
      let overridePlaceholder: string | undefined;
      const theme = createTheme({
        components: {
          MuiOTPFieldInput: {
            defaultProps: { placeholder: '·' },
            styleOverrides: {
              root: ({ placeholder }) => {
                overridePlaceholder = placeholder;
                return {};
              },
            },
          },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <OTPField label="Code" length={2} />
        </ThemeProvider>,
      );

      for (const input of screen.getAllByRole('textbox')) {
        expect(input).to.have.attribute('placeholder', '·');
      }
      expect(overridePlaceholder).to.equal('·');
    });

    it('preserves the Material root and label when JavaScript passes component', () => {
      const componentProp = { component: 'aside' };
      render(
        <OTPField
          {...componentProp}
          label="PIN"
          error
          render={<section />}
          slotProps={{
            // @ts-expect-error Simulate a JavaScript slot callback.
            label: () => ({ id: 'pin-label', ...componentProp }),
          }}
        />,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group.parentElement?.tagName).to.equal('SECTION');
      const label = screen.getByText('PIN');
      expect(label.tagName).to.equal('LABEL');
      expect(label).to.have.class(formLabelClasses.error);
    });

    it('shares the generated input ID with slot callbacks and the custom group', () => {
      const Group = React.forwardRef(function Group(
        {
          ownerState,
          ...props
        }: React.ComponentPropsWithoutRef<'div'> & { ownerState: OTPFieldOwnerState },
        ref: React.Ref<HTMLDivElement>,
      ) {
        return <div {...props} ref={ref} id={`${ownerState.id}-group`} />;
      });
      render(
        <OTPField
          label="PIN"
          helperText="Two digits"
          length={2}
          slots={{ group: Group }}
          slotProps={{ formHelperText: ({ id }) => ({ id: `${id}-hint` }) }}
        />,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      const first = within(group).getByRole('textbox', { name: 'PIN' });
      expect(group).to.have.attribute('id', `${first.id}-group`);
      expect(first).to.have.attribute('aria-describedby', `${first.id}-hint`);
      expect(first).toHaveAccessibleDescription('Two digits');
      expect(screen.getByText('Two digits')).to.have.class(classes.formHelperText);
    });

    it('preserves field state, label focus, and descriptions through custom render elements', async () => {
      const rootRef = React.createRef<HTMLDivElement>();
      const inputRef = React.createRef<HTMLInputElement>();
      const { user } = render(
        <OTPField
          id="pin"
          ref={rootRef}
          inputRef={inputRef}
          label="PIN"
          helperText="Two digits"
          length={2}
          error
          render={(props, state) => <section {...props} data-complete={state.complete} />}
          slotProps={{
            group: { render: <fieldset /> },
            label: { render: <label /> },
            formHelperText: {
              render: (props, state) => <small {...props} data-length={state.length} />,
            },
          }}
        />,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      const label = screen.getByText('PIN');
      const first = within(group).getByRole('textbox', { name: 'PIN' });
      expect(rootRef.current?.tagName).to.equal('SECTION');
      expect(rootRef.current).to.contain(group);
      expect(first).to.equal(inputRef.current);
      expect(first).to.have.attribute('id', 'pin');
      expect(group.tagName).to.equal('FIELDSET');
      expect(label).to.have.class(formLabelClasses.error);
      expect(screen.getByText('Two digits')).to.have.attribute('data-length', '2');
      expect(first).toHaveAccessibleDescription('Two digits');
      await user.click(label);
      expect(first).toHaveFocus();
      await user.keyboard('12');
      expect(rootRef.current).to.have.attribute('data-complete', 'true');
      expect(rootRef.current).not.to.have.attribute('data-value');
    });

    it('preserves group semantics and the composed inputs when replacing the group host', async () => {
      const groupRef = React.createRef<HTMLDivElement>();
      const { user } = render(
        <OTPField
          label="PIN"
          length={2}
          size="small"
          slots={{ group: 'section' }}
          slotProps={{
            group: ({ size }) => ({
              ref: groupRef,
              render: <aside />,
              className: size === 'small' ? 'compact' : undefined,
              style: { gap: '4px' },
            }),
          }}
        >
          <OTPFieldInput />
          <OTPFieldInput />
        </OTPField>,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group.tagName).to.equal('SECTION');
      expect(groupRef.current).to.equal(group);
      expect(group).to.have.class('compact');
      expect(group.style.gap).to.equal('4px');
      await user.click(within(group).getByRole('textbox', { name: 'PIN' }));
      await user.paste('07');
      expect(group).to.have.attribute('data-complete');
    });

    it('keeps label and helper slot IDs linked to every composed input and the group', async () => {
      const { user } = render(
        <OTPField
          id="pin"
          length={2}
          label="PIN"
          helperText="Two digits"
          required
          slots={{ label: 'label', formHelperText: 'small' }}
          slotProps={{
            label: ({ required }) => ({ id: required ? 'required-label' : 'label' }),
            formHelperText: { id: 'hint' },
          }}
        >
          <OTPFieldInput />
          <OTPFieldInput />
        </OTPField>,
      );
      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group).to.have.attribute('aria-labelledby', 'required-label');
      expect(group).toHaveAccessibleDescription('Two digits');
      expect(screen.getByText('Two digits').tagName).to.equal('SMALL');
      for (const input of within(group).getAllByRole('textbox')) {
        expect(input).to.have.attribute('aria-describedby', 'hint');
        expect(input).toHaveAccessibleDescription('Two digits');
      }
      await user.click(screen.getByText('PIN'));
      expect(within(group).getByRole('textbox', { name: 'PIN' })).toHaveFocus();
    });

    it('links the group and inputs to the IDs on the rendered label and helper text', () => {
      render(
        <OTPField
          label="PIN"
          helperText="Two digits"
          length={2}
          slotProps={{
            label: { render: <label id="pin-label" /> },
            formHelperText: { render: <small id="pin-hint" /> },
          }}
        />,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group).to.have.attribute('aria-labelledby', 'pin-label');
      expect(group).toHaveAccessibleDescription('Two digits');
      for (const input of within(group).getAllByRole('textbox')) {
        expect(input).toHaveAccessibleDescription('Two digits');
      }
    });
  });

  describe('accessibility', () => {
    it.each([
      ['Verification code', 'Verification code'],
      [undefined, 'PIN'],
    ])(
      'names the first character from the field when its aria-label is %s',
      (fieldLabel, groupName) => {
        render(
          <OTPField label="PIN" aria-label={fieldLabel} length={2}>
            <OTPFieldInput aria-label="First digit" />
            <OTPFieldInput />
          </OTPField>,
        );
        const group = screen.getByRole('group', { name: groupName });
        const [first] = within(group).getAllByRole('textbox');
        expect(first).toHaveAccessibleName(groupName);
      },
    );

    it('moves focus in the visual direction of the arrow keys in an RTL theme', async () => {
      const { user } = render(
        <ThemeProvider theme={createTheme({ direction: 'rtl' })}>
          <div dir="rtl">
            <OTPField label="PIN" length={2} defaultValue="12" />
          </div>
        </ThemeProvider>,
      );
      const [first, second] = screen.getAllByRole('textbox');
      await user.click(first);
      await user.keyboard('{ArrowLeft}');
      expect(second).toHaveFocus();
    });

    it('uses the name, description, and direction of the rendered group for its inputs', async () => {
      const { user } = render(
        <React.Fragment>
          <p id="pin-hint">Check your messages.</p>
          <OTPField
            length={2}
            defaultValue="12"
            helperText="Two digits."
            slotProps={{
              group: {
                render: <fieldset aria-label="PIN" aria-describedby="pin-hint" dir="rtl" />,
              },
            }}
          />
        </React.Fragment>,
      );
      const group = screen.getByRole('group', { name: 'PIN' });
      const first = within(group).getByRole('textbox', { name: 'PIN' });
      expect(group).toHaveAccessibleDescription('Check your messages. Two digits.');
      expect(first).toHaveAccessibleDescription('Check your messages. Two digits.');
      await user.click(first);
      await user.keyboard('{ArrowLeft}');
      expect(within(group).getByRole('textbox', { name: 'Character 2 of 2' })).toHaveFocus();
    });

    it('uses getAriaLabel for subsequent inputs unless they provide their own name', () => {
      render(
        <OTPField
          aria-label="Verification code"
          length={3}
          getAriaLabel={(position, length) => `Digit ${position} out of ${length}`}
        >
          <OTPFieldInput />
          <OTPFieldInput />
          <OTPFieldInput aria-label="Check digit" />
        </OTPField>,
      );

      const group = screen.getByRole('group', { name: 'Verification code' });
      const [first, second, third] = within(group).getAllByRole('textbox');
      expect(first).toHaveAccessibleName('Verification code');
      expect(second).toHaveAccessibleName('Digit 2 out of 3');
      expect(third).toHaveAccessibleName('Check digit');
    });

    it('uses the external aria-labelledby on the first input in place of the Material label', () => {
      render(
        <React.Fragment>
          <h2 id="code-label">Recovery code</h2>
          <OTPField label="Code" aria-label="PIN" aria-labelledby="code-label" />
        </React.Fragment>,
      );

      const group = screen.getByRole('group', { name: 'Recovery code' });
      const [first] = within(group).getAllByRole('textbox');
      expect(first).toHaveAccessibleName('Recovery code');
    });

    it('combines field and per-input descriptions', () => {
      render(
        <React.Fragment>
          <span id="code-hint">Use the most recent code.</span>
          <span id="digit-label">Check digit</span>
          <span id="digit-hint">Printed in bold.</span>
          <OTPField
            label="PIN"
            length={2}
            aria-describedby="code-hint"
            helperText="Enter both digits."
          >
            <OTPFieldInput />
            <OTPFieldInput aria-labelledby="digit-label" aria-describedby="digit-hint" />
          </OTPField>
        </React.Fragment>,
      );

      const fieldHint = 'Use the most recent code. Enter both digits.';
      expect(screen.getByRole('group', { name: 'PIN' })).toHaveAccessibleDescription(fieldHint);
      expect(screen.getByRole('textbox', { name: 'PIN' })).toHaveAccessibleDescription(fieldHint);
      expect(screen.getByRole('textbox', { name: 'Check digit' })).toHaveAccessibleDescription(
        `${fieldHint} Printed in bold.`,
      );
    });
  });

  describe('form control state', () => {
    it('reflects inherited disabled state on the label and suppresses aria-invalid on disabled inputs', () => {
      render(
        <Field.Root disabled>
          <OTPField label="Verification code" error required />
        </Field.Root>,
      );

      const label = screen.getByText('Verification code');
      expect(label)
        .to.have.class(formLabelClasses.disabled)
        .and.have.class(formLabelClasses.required);
      for (const input of screen.getAllByRole('textbox')) {
        expect(input).not.to.have.attribute('aria-invalid');
        expect(input.parentElement).to.have.class(inputBaseClasses.disabled);
      }
    });

    it('reflects inherited invalid state on the Material label', () => {
      render(
        <Field.Root invalid>
          <OTPField label="Verification code" />
        </Field.Root>,
      );

      expect(screen.getByText('Verification code')).to.have.class(formLabelClasses.error);
    });

    it('uses the field error state and size when root slot props conflict', () => {
      render(
        <OTPField
          label="Verification code"
          helperText="Try again"
          error
          size="small"
          // @ts-expect-error JavaScript callers can still supply conflicting field state.
          slotProps={{ root: { error: false, size: 'medium' } }}
        />,
      );

      expect(screen.getByText('Verification code')).to.have.class(formLabelClasses.error);
      expect(screen.getByText('Try again'))
        .to.have.class(formHelperTextClasses.error)
        .and.have.class(formHelperTextClasses.sizeSmall);
      screen.getAllByRole('textbox').forEach((input) => {
        expect(input).to.have.attribute('aria-invalid', 'true');
        expect(input.parentElement).to.have.class(inputBaseClasses.error);
      });
    });
  });
});
