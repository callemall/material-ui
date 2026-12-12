import * as React from 'react';

interface NullableProps {
  element: React.ReactElement | null;
  elementType: React.ElementType | null;
  optionalElement?: React.ReactElement;
}

type NonNullableProps<T> = { [K in keyof T]-?: NonNullable<T[K]> };

export type Props = NullableProps & {
  element: React.ReactElement;
  elementType: React.ElementType;
  optionalElement: React.ReactElement;
} & NonNullableProps<{ mappedElementType?: React.ElementType | null }>;

export default function Component(props: Props): React.JSX.Element;
