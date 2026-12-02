'use client';

import * as React from 'react';
import type { OTPFieldOwnerState } from './OTPField.types';

interface OTPFieldContextValue {
  activeIndex: number;
  setFocusedIndex: (index: number) => void;
  ariaLabel: string | undefined;
  labelledBy: string | undefined;
  describedBy: string | undefined;
  ownerState: OTPFieldOwnerState;
}

// Base UI requires each OTPFieldInput to be inside an OTPField.
const OTPFieldContext = React.createContext<OTPFieldContextValue>(null!);

export const OTPFieldContextProvider = OTPFieldContext.Provider;

export function useOTPFieldContext() {
  return React.useContext(OTPFieldContext);
}
