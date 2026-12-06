#!/usr/bin/env bash
# Opens, updates or closes the careers sync PR after docs/scripts/syncCareers.mts ran.
set -euo pipefail
# `cherry-pick-*` is exempt from branch creation restrictions and required
# status checks. `docs-*` is only exempt from the former.
BRANCH=cherry-pick-sync-careers
TITLE='[website] Sync careers from Ashby'
PR_NUMBER="$(gh pr list --head "$BRANCH" --state open --json number --jq '.[0].number')"
# A standalone assignment so that a failing `git status` stops the script: inside `[ -z "$(…)" ]`
# its empty output would read as "no changes" and close a valid PR.
CHANGES="$(git status --porcelain -- docs/data/careers docs/pages/careers docs/public/_redirects)"

if [ -z "$CHANGES" ]; then
  # Ashby is back to what master has, for example a role added by the open PR has
  # closed since. Merging that PR would publish stale roles.
  if [ -n "$PR_NUMBER" ]; then
    gh pr close "$PR_NUMBER" --delete-branch \
      --comment 'Closing: master already matches the Ashby job board.'
  fi
  echo 'No careers changes. Skipping PR.'
  exit 0
fi

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git switch -C "$BRANCH"
git add docs/data/careers docs/pages/careers docs/public/_redirects
git commit --message "$TITLE"
git push --force origin "$BRANCH"

BODY="$(printf 'Automated sync of the [careers page](https://mui.com/careers/) from the [Ashby job board](https://jobs.ashbyhq.com/MUI).\n\n%s' "$SYNC_SUMMARY")"

if [ -n "$PR_NUMBER" ]; then
  gh pr edit "$PR_NUMBER" --body "$BODY"
else
  gh pr create \
    --base master \
    --head "$BRANCH" \
    --title "$TITLE" \
    --body "$BODY" \
    --label website
fi
