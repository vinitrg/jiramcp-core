/**
 * Basic Usage Example
 * Demonstrates how to set up and use the JIRA client
 */

import { createClient } from 'jiramcp-core';

async function main() {
  try {
    // Create client from environment variables
    const jira = createClient();

    // Test connection
    console.log('Testing connection...');
    const connected = await jira.testConnection();

    if (!connected) {
      console.error('Failed to connect to JIRA');
      return;
    }

    console.log('Connected successfully!');

    // Get current user
    const user = await jira.getCurrentUser();
    console.log(`Logged in as: ${user.displayName} (${user.emailAddress})`);

    // Get server info
    const serverInfo = await jira.getServerInfo();
    console.log(`JIRA Version: ${serverInfo.version}`);
    console.log(`Server Title: ${serverInfo.serverTitle}`);

    // Get a specific issue
    console.log('\nFetching issue...');
    const issueKey = 'PROJ-123'; // Replace with your issue key

    const issue = await jira.getIssue(issueKey);
    console.log(`\nIssue: ${issue.key}`);
    console.log(`Summary: ${issue.fields.summary}`);
    console.log(`Status: ${issue.fields.status.name}`);
    console.log(`Type: ${issue.fields.issuetype.name}`);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

main();
