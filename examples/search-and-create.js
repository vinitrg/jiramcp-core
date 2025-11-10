/**
 * Search and Create Issues Example
 * Demonstrates searching for issues and creating new ones
 */

import {
  createClient,
  JQLBuilder,
  buildIssueData,
  formatIssue
} from 'jiramcp-core';

async function main() {
  const jira = createClient();

  // ============================================================================
  // SEARCHING FOR ISSUES
  // ============================================================================

  console.log('=== Searching for Issues ===\n');

  // Search using built-in JQL queries
  console.log('My open issues:');
  const myIssues = await jira.searchIssues(JQLBuilder.myIssues());

  myIssues.issues.slice(0, 5).forEach(issue => {
    console.log(formatIssue(issue));
    console.log('---');
  });

  // Custom JQL search
  console.log('\nHigh priority bugs:');
  const bugs = await jira.searchIssues(
    'type = Bug AND priority = High AND status != Done',
    { maxResults: 5 }
  );

  console.log(`Found ${bugs.total} high priority bugs`);
  bugs.issues.forEach(issue => {
    console.log(`- ${issue.key}: ${issue.fields.summary}`);
  });

  // Search in specific project
  console.log('\nRecent issues in project:');
  const projectKey = 'PROJ'; // Replace with your project key
  const recentIssues = await jira.searchIssues(
    JQLBuilder.projectIssues(projectKey),
    { maxResults: 3 }
  );

  recentIssues.issues.forEach(issue => {
    console.log(`- ${issue.key}: ${issue.fields.summary}`);
  });

  // ============================================================================
  // CREATING NEW ISSUES
  // ============================================================================

  console.log('\n=== Creating New Issues ===\n');

  // Create a bug report
  console.log('Creating a bug report...');

  const bugData = buildIssueData({
    projectKey: 'PROJ', // Replace with your project key
    summary: 'Example bug report from API',
    issueType: 'Bug',
    description: 'This is a test bug created via the API',
    priority: 'Medium'
  });

  const newBug = await jira.createIssue(bugData);
  console.log(`Created bug: ${newBug.key}`);

  // Create a story
  console.log('Creating a user story...');

  const storyData = {
    fields: {
      project: { key: 'PROJ' }, // Replace with your project key
      summary: 'Example user story from API',
      issuetype: { name: 'Story' },
      description: 'As a user, I want to see an example story',
      priority: { name: 'High' }
    }
  };

  const newStory = await jira.createIssue(storyData);
  console.log(`Created story: ${newStory.key}`);

  // ============================================================================
  // UPDATING ISSUES
  // ============================================================================

  console.log('\n=== Updating Issues ===\n');

  // Add a comment
  console.log(`Adding comment to ${newBug.key}...`);
  await jira.addComment(newBug.key, 'This is an automated comment from the API');
  console.log('Comment added!');

  // Update issue fields
  console.log(`Updating ${newBug.key}...`);
  await jira.updateIssue(newBug.key, {
    fields: {
      priority: { name: 'High' },
      labels: ['api-created', 'test']
    }
  });
  console.log('Issue updated!');

  // Get transitions and move to next status
  const transitions = await jira.getTransitions(newBug.key);
  console.log(`\nAvailable transitions for ${newBug.key}:`);
  transitions.transitions.forEach(t => {
    console.log(`- ${t.name} (ID: ${t.id})`);
  });

  // Uncomment to transition the issue
  // if (transitions.transitions.length > 0) {
  //   await jira.transitionIssue(newBug.key, transitions.transitions[0].id);
  //   console.log(`Transitioned to ${transitions.transitions[0].name}`);
  // }

  console.log('\nDone!');
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
