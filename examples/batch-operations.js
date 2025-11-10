/**
 * Batch Operations Example
 * Demonstrates processing multiple issues efficiently with rate limiting
 */

import {
  createClient,
  batchProcess,
  retry,
  JiraRateLimitError
} from 'jiramcp-core';

async function main() {
  const jira = createClient();

  // ============================================================================
  // BATCH FETCHING ISSUES
  // ============================================================================

  console.log('=== Batch Fetching Issues ===\n');

  // Get a list of issue keys to fetch
  const searchResults = await jira.searchIssues(
    'project = PROJ', // Replace with your project
    { maxResults: 20, fields: ['key'] }
  );

  const issueKeys = searchResults.issues.map(i => i.key);
  console.log(`Fetching ${issueKeys.length} issues...\n`);

  // Batch process with rate limiting
  const issues = await batchProcess(
    issueKeys,
    async (key) => {
      console.log(`Fetching ${key}...`);
      return await jira.getIssue(key);
    },
    {
      batchSize: 5,           // Process 5 at a time
      delayBetweenBatches: 1000  // Wait 1 second between batches
    }
  );

  console.log(`\nFetched ${issues.length} issues successfully!`);

  // ============================================================================
  // BATCH UPDATING ISSUES
  // ============================================================================

  console.log('\n=== Batch Updating Issues ===\n');

  // Example: Add a label to multiple issues
  const issuesToLabel = issues.slice(0, 5); // Just first 5 for example

  console.log(`Adding label to ${issuesToLabel.length} issues...\n`);

  const updateResults = await batchProcess(
    issuesToLabel,
    async (issue) => {
      console.log(`Updating ${issue.key}...`);

      // Get current labels
      const currentLabels = issue.fields.labels || [];

      // Add new label if not present
      if (!currentLabels.includes('batch-updated')) {
        await jira.updateIssue(issue.key, {
          fields: {
            labels: [...currentLabels, 'batch-updated']
          }
        });
        return { key: issue.key, updated: true };
      }

      return { key: issue.key, updated: false };
    },
    {
      batchSize: 3,
      delayBetweenBatches: 2000
    }
  );

  const updated = updateResults.filter(r => r.updated).length;
  console.log(`\nUpdated ${updated} issues`);

  // ============================================================================
  // BATCH OPERATIONS WITH RETRY
  // ============================================================================

  console.log('\n=== Batch Operations with Retry ===\n');

  // Example: Transition multiple issues with retry on failure
  const issuesToTransition = issues.slice(0, 3);

  for (const issue of issuesToTransition) {
    console.log(`Processing ${issue.key}...`);

    try {
      // Get available transitions with retry
      const transitions = await retry(
        () => jira.getTransitions(issue.key),
        {
          maxRetries: 3,
          initialDelay: 1000,
          shouldRetry: (error) => {
            // Retry on rate limits and network errors
            return error instanceof JiraRateLimitError ||
                   error.message.includes('Network error');
          }
        }
      );

      console.log(`  Available transitions: ${transitions.transitions.map(t => t.name).join(', ')}`);

      // Uncomment to actually transition
      // if (transitions.transitions.length > 0) {
      //   await retry(
      //     () => jira.transitionIssue(issue.key, transitions.transitions[0].id),
      //     { maxRetries: 3 }
      //   );
      //   console.log(`  ✓ Transitioned to ${transitions.transitions[0].name}`);
      // }

    } catch (error) {
      console.error(`  ✗ Failed to process ${issue.key}: ${error.message}`);
    }
  }

  // ============================================================================
  // BULK COMMENT ADDITION
  // ============================================================================

  console.log('\n=== Bulk Comment Addition ===\n');

  // Example: Add comment to multiple issues
  const issuesToComment = issues.slice(0, 3);
  const comment = 'This is a bulk update comment from the API';

  console.log(`Adding comment to ${issuesToComment.length} issues...\n`);

  const commentResults = await Promise.allSettled(
    issuesToComment.map(async (issue) => {
      try {
        await jira.addComment(issue.key, comment);
        return { key: issue.key, success: true };
      } catch (error) {
        return { key: issue.key, success: false, error: error.message };
      }
    })
  );

  const successful = commentResults.filter(r => r.status === 'fulfilled' && r.value.success).length;
  const failed = commentResults.length - successful;

  console.log(`Comments added: ${successful} successful, ${failed} failed`);

  commentResults.forEach(result => {
    if (result.status === 'fulfilled') {
      const { key, success, error } = result.value;
      if (success) {
        console.log(`  ✓ ${key}`);
      } else {
        console.log(`  ✗ ${key}: ${error}`);
      }
    }
  });

  // ============================================================================
  // BULK STATUS CHECK
  // ============================================================================

  console.log('\n=== Bulk Status Check ===\n');

  // Group issues by status
  const statusGroups = {};
  issues.forEach(issue => {
    const status = issue.fields.status.name;
    if (!statusGroups[status]) {
      statusGroups[status] = [];
    }
    statusGroups[status].push(issue.key);
  });

  console.log('Issues grouped by status:');
  Object.keys(statusGroups).forEach(status => {
    console.log(`\n${status} (${statusGroups[status].length}):`);
    statusGroups[status].slice(0, 5).forEach(key => {
      console.log(`  - ${key}`);
    });
    if (statusGroups[status].length > 5) {
      console.log(`  ... and ${statusGroups[status].length - 5} more`);
    }
  });

  console.log('\nDone!');
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
