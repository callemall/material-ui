import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import OTPField, { OTPFieldInput } from '@mui/material/OTPField';
import { otpFieldInputClasses } from '@mui/material/OTPFieldInput';
import type { OTPFieldInputProps } from '@mui/material/OTPFieldInput';
import describeConformance from '../../test/describeConformance';

const InputInField = React.forwardRef<HTMLInputElement, OTPFieldInputProps>(
  function InputInField(props, ref) {
    return (
      <OTPField length={1} label="Code">
        <OTPFieldInput {...props} ref={ref} />
      </OTPField>
    );
  },
);

describe('<OTPFieldInput />', () => {
  const { render } = createRenderer();

  describeConformance(<InputInField />, () => ({
    classes: otpFieldInputClasses,
    render,
    getRootElement: ({ container }) => container.querySelector('input'),
    refInstanceof: window.HTMLInputElement,
    muiName: 'MuiOTPFieldInput',
    testVariantProps: { type: 'password' },
    skip: ['componentProp'],
  }));

  it('focuses the first input when the label is clicked even if children supply IDs', async () => {
    const { user } = render(
      <OTPField id="pin" label="PIN" length={2}>
        {['first', 'second'].map((id) => (
          // @ts-expect-error OTPField owns the character input IDs.
          <OTPFieldInput key={id} id={id} />
        ))}
      </OTPField>,
    );

    const [first, second] = screen.getAllByRole('textbox');
    await user.click(screen.getByText('PIN'));
    expect(first).toHaveFocus();
    expect(first).to.have.attribute('id', 'pin');
    expect(second).to.have.attribute('id', 'pin-2');
  });

  it('keeps the label, character values, and form entry owned by the field', async () => {
    const { user } = render(
      <form aria-label="Sign in">
        <OTPField id="pin" label="Code" length={2} name="code" defaultValue="01">
          {/* @ts-expect-error Only OTPField accepts a value. */}
          <OTPFieldInput value="9" render={<input id="digit" name="code" value="8" />} />
          {/* @ts-expect-error Only OTPField accepts a form field name. */}
          <OTPFieldInput name="code" />
        </OTPField>
      </form>,
    );

    await user.click(screen.getByText('Code'));
    const first = screen.getByRole('textbox', { name: 'Code' });
    expect(first).toHaveFocus();
    expect(first).to.have.value('0');
    expect(new FormData(screen.getByRole<HTMLFormElement>('form')).getAll('code')).to.deep.equal([
      '01',
    ]);
  });

  it('keeps the first input ref attached while editing and releases it when replaced', async () => {
    const cleanup = vi.fn();
    const inputRef = vi.fn(() => cleanup);
    const nextRef = React.createRef<HTMLInputElement>();
    const { user, rerender, unmount } = render(<OTPField label="Code" inputRef={inputRef} />);
    const first = screen.getByRole('textbox', { name: 'Code' });
    inputRef.mockClear();
    cleanup.mockClear();

    await user.click(first);
    await user.keyboard('01');
    expect(inputRef).not.toHaveBeenCalled();
    expect(cleanup).not.toHaveBeenCalled();

    rerender(<OTPField label="Code" inputRef={nextRef} />);
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(nextRef.current).to.equal(first);
    unmount();
    expect(nextRef.current).to.equal(null);
  });

  it('forwards autofocus, refs, and character state through a custom input render', async () => {
    const inputRef = React.createRef<HTMLInputElement>();
    const firstRef = React.createRef<HTMLInputElement>();
    const { user } = render(
      <form aria-label="Sign in">
        <OTPField label="Code" length={2} name="code" inputRef={inputRef} autoFocus>
          <OTPFieldInput
            ref={firstRef}
            render={(props, state) => <input {...props} data-has-character={state.filled} />}
          />
          <OTPFieldInput />
        </OTPField>
      </form>,
    );

    const first = screen.getByRole('textbox', { name: 'Code' });
    expect(first).to.equal(firstRef.current).and.equal(inputRef.current);
    expect(first).toHaveFocus();

    await user.keyboard('01');
    expect(first).to.have.attribute('data-has-character', 'true');
    expect(first).not.to.have.attribute('data-value');
    expect(new FormData(screen.getByRole<HTMLFormElement>('form')).getAll('code')).to.deep.equal([
      '01',
    ]);
  });
});
