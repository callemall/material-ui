/* eslint-disable no-template-curly-in-string -- test fixtures are source code containing template literals */
import { describe, it } from 'vitest';
import { RuleTester } from 'eslint';
import rule from './requireMinifyError.mjs';

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester();

ruleTester.run('require-minify-error', rule, {
  valid: [
    "throw /* minify-error */ new Error('MUI: Something broke. ' + 'Fix it.');",
    'throw /* minify-error */ new TypeError(`MUI: Unexpected ${value}.`);',
    'throw /* minify-error */ new Error(message);',
    "throw new CustomError('anything');",
    'throw error;',
    "const error = new Error('not thrown, not checked');",
  ],
  invalid: [
    {
      code: "throw new Error('MUI: Context is missing.');",
      output: "throw /* minify-error */ new Error('MUI: Context is missing.');",
      errors: [{ messageId: 'missingMinifyComment' }],
    },
    {
      code: "throw new TypeError(\n  'MUI: Expected a function. ' + 'Pass a function.',\n);",
      output:
        "throw /* minify-error */ new TypeError(\n  'MUI: Expected a function. ' + 'Pass a function.',\n);",
      errors: [{ messageId: 'missingMinifyComment' }],
    },
    {
      code: "throw /* minify-error */ new Error('Context is missing.');",
      output: null,
      errors: [{ messageId: 'missingPrefix' }],
    },
    {
      code: 'throw /* some other comment */ new Error(`Bad ${value}` + "!");',
      output: 'throw /* some other comment */ /* minify-error */ new Error(`Bad ${value}` + "!");',
      errors: [{ messageId: 'missingPrefix' }, { messageId: 'missingMinifyComment' }],
    },
  ],
});
