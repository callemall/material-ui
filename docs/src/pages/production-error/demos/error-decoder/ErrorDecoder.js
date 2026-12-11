import * as React from 'react';
import { useRouter } from 'next/router';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import { renderMarkdown } from '@mui/internal-markdown';
import { MarkdownElement } from '@mui/internal-core-docs/MarkdownDocs';
import errorCodes from 'docs/data/errors/error-codes.json';

const ErrorMessageSection = styled('div')({
  // reset display: block from Demo
  display: 'block',
});

const ErrorMessageMarkdown = styled(MarkdownElement)(({ theme }) => ({
  boxShadow: theme.shadows['2'],
  color: theme.palette.error.main,
  padding: theme.spacing(1, 2),
}));

export default function ErrorDecoder() {
  const {
    query: { code, ...query },
  } = useRouter();
  const queryArgs = query['args[]'];
  const args = React.useMemo(
    () => (Array.isArray(queryArgs) ? queryArgs : [queryArgs]),
    [queryArgs],
  );

  const errorMessage = React.useMemo(() => {
    const rawMessage = errorCodes[code];
    if (rawMessage === undefined) {
      return undefined;
    }

    let replacementIndex = -1;
    const readableMessage = rawMessage.replace(/%s/g, () => {
      replacementIndex += 1;
      const dangerousArgument = args[replacementIndex];
      if (dangerousArgument === undefined) {
        return '[missing argument]';
      }
      // String will be injected into innerHTML.
      // We need to escape first
      // https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML#Security_considerations
      const div = document.createElement('div');
      div.innerText = dangerousArgument;
      return div.innerHTML;
    });

    return renderMarkdown(readableMessage);
  }, [args, code]);

  if (errorMessage === undefined) {
    return (
      <Typography>
        When you encounter an error, you&apos;ll receive a link to this page for that
        specific error and we&apos;ll show you the full error text.
      </Typography>
    );
  }

  return (
    <ErrorMessageSection>
      <p>The original text of the error you encountered:</p>
      <ErrorMessageMarkdown renderedMarkdown={errorMessage} />
    </ErrorMessageSection>
  );
}
