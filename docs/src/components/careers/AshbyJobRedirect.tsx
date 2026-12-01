import * as React from 'react';
import { useRouter } from 'next/router';

/**
 * Ashby links job postings to `https://mui.com/?ashby_jid=<job ID>`. Sends those visitors to the
 * role page, or to the careers page for an unknown job.
 */
export default function AshbyJobRedirect() {
  const router = useRouter();

  React.useEffect(() => {
    const jobId = new URLSearchParams(window.location.search).get('ashby_jid');
    if (!jobId) {
      return;
    }
    import('docs/data/careers/ashbyJobs.json').then(({ default: ashbyJobs }) => {
      const url = (ashbyJobs as Record<string, string>)[jobId.toLowerCase()];
      router.replace(url ?? '/careers/');
    });
  }, [router]);

  return null;
}
