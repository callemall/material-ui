const ERROR_CONSTRUCTORS = new Set(['Error', 'TypeError']);

/**
 * @param {import('estree').Node | undefined} node
 * @returns {string | null}
 */
function getLeadingMessageText(node) {
  if (!node) {
    return null;
  }
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return node.value;
  }
  if (node.type === 'TemplateLiteral') {
    return node.quasis[0].value.cooked ?? null;
  }
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return getLeadingMessageText(/** @type {import('estree').Expression} */ (node.left));
  }
  return null;
}

/**
 * @type {import('eslint').Rule.RuleModule}
 */
const rule = {
  meta: {
    docs: {
      description:
        'Require errors thrown from public packages to opt into error minification and start with "MUI: ".',
    },
    messages: {
      missingMinifyComment:
        'Annotate thrown errors with `throw /* minify-error */ new {{name}}(...)` so production builds replace the message with an error code. Then run `pnpm extract-error-codes`.',
      missingPrefix:
        'Start the error message with "MUI: " and say what happened, why it is a problem, and how to fix it.',
    },
    fixable: 'code',
    type: 'problem',
    schema: [],
  },
  create(context) {
    const { sourceCode } = context;
    return {
      /** @param {import('estree').ThrowStatement} node */
      ThrowStatement(node) {
        const thrown = node.argument;
        if (
          thrown.type !== 'NewExpression' ||
          thrown.callee.type !== 'Identifier' ||
          !ERROR_CONSTRUCTORS.has(thrown.callee.name)
        ) {
          return;
        }

        const message = getLeadingMessageText(
          /** @type {import('estree').Expression | undefined} */ (thrown.arguments[0]),
        );
        if (message !== null && !message.startsWith('MUI: ')) {
          context.report({ node: thrown, messageId: 'missingPrefix' });
        }

        const annotated = sourceCode
          .getCommentsBefore(thrown)
          .some((comment) => comment.type === 'Block' && comment.value.trim() === 'minify-error');
        if (!annotated) {
          context.report({
            node: thrown,
            messageId: 'missingMinifyComment',
            data: { name: thrown.callee.name },
            fix: (fixer) => fixer.insertTextBefore(thrown, '/* minify-error */ '),
          });
        }
      },
    };
  },
};

export default rule;
