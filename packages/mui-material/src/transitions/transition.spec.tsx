import { expectType } from '@mui/types';
import type {
  EasingProps,
  TransitionHandlerKeys,
  TransitionHandlerProps,
  TransitionKeys,
  TransitionProps,
} from '@mui/material';
import type * as transitions from '@mui/material/transitions';
import Collapse from '@mui/material/Collapse';

const transition = (
  <Collapse in id="my-id" style={{ margin: 2 }}>
    <div />
  </Collapse>
);

// The transition types are re-exported from the package root.
declare const easingProps: EasingProps;
declare const handlerKeys: TransitionHandlerKeys;
declare const handlerProps: TransitionHandlerProps;
declare const transitionKeys: TransitionKeys;
declare const transitionProps: TransitionProps;
expectType<transitions.EasingProps, typeof easingProps>(easingProps);
expectType<transitions.TransitionHandlerKeys, typeof handlerKeys>(handlerKeys);
expectType<transitions.TransitionHandlerProps, typeof handlerProps>(handlerProps);
expectType<transitions.TransitionKeys, typeof transitionKeys>(transitionKeys);
expectType<transitions.TransitionProps, typeof transitionProps>(transitionProps);
