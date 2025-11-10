/**
 * Agile/Sprint Operations Example
 * Demonstrates working with boards, sprints, and sprint planning
 */

import { createClient, parseIssue } from 'jiramcp-core';

async function main() {
  const jira = createClient();

  // ============================================================================
  // BOARD OPERATIONS
  // ============================================================================

  console.log('=== Board Operations ===\n');

  // Get all boards
  console.log('Fetching all boards...');
  const boardsData = await jira.getBoards();
  console.log(`Found ${boardsData.total} boards\n`);

  boardsData.values.slice(0, 3).forEach(board => {
    console.log(`- ${board.name} (ID: ${board.id})`);
    console.log(`  Type: ${board.type}`);
  });

  // Use the first board for examples
  const boardId = boardsData.values[0].id;
  const board = await jira.getBoard(boardId);
  console.log(`\nUsing board: ${board.name}`);

  // ============================================================================
  // SPRINT OPERATIONS
  // ============================================================================

  console.log('\n=== Sprint Operations ===\n');

  // Get all sprints
  const sprints = await jira.getSprints(boardId);
  console.log(`Total sprints: ${sprints.total}\n`);

  // Get active sprint
  const activeSprint = await jira.getActiveSprint(boardId);

  if (activeSprint) {
    console.log('Active Sprint:');
    console.log(`- Name: ${activeSprint.name}`);
    console.log(`- State: ${activeSprint.state}`);
    console.log(`- Start: ${activeSprint.startDate}`);
    console.log(`- End: ${activeSprint.endDate}`);

    // Get issues in active sprint
    console.log('\nFetching sprint issues...');
    const sprintIssues = await jira.getSprintIssues(activeSprint.id);

    console.log(`\nTotal issues in sprint: ${sprintIssues.total}`);

    // Categorize by status
    const byStatus = {};
    sprintIssues.issues.forEach(issue => {
      const status = issue.fields.status.name;
      if (!byStatus[status]) byStatus[status] = [];
      byStatus[status].push(issue);
    });

    console.log('\nIssues by Status:');
    Object.keys(byStatus).forEach(status => {
      console.log(`\n${status} (${byStatus[status].length}):`);
      byStatus[status].slice(0, 3).forEach(issue => {
        const parsed = parseIssue(issue);
        console.log(`  - ${parsed.key}: ${parsed.summary}`);
        console.log(`    Assignee: ${parsed.assignee || 'Unassigned'}`);
      });
    });

    // Calculate sprint metrics
    const total = sprintIssues.total;
    const done = byStatus['Done']?.length || 0;
    const inProgress = byStatus['In Progress']?.length || 0;
    const toDo = total - done - inProgress;

    console.log('\nSprint Progress:');
    console.log(`- Total: ${total}`);
    console.log(`- Done: ${done} (${Math.round(done / total * 100)}%)`);
    console.log(`- In Progress: ${inProgress}`);
    console.log(`- To Do: ${toDo}`);

  } else {
    console.log('No active sprint found');
  }

  // ============================================================================
  // BACKLOG OPERATIONS
  // ============================================================================

  console.log('\n=== Backlog Operations ===\n');

  const backlog = await jira.getBacklog(boardId);
  console.log(`Total backlog items: ${backlog.total}`);

  if (backlog.issues.length > 0) {
    console.log('\nTop backlog items:');
    backlog.issues.slice(0, 5).forEach(issue => {
      const parsed = parseIssue(issue);
      console.log(`- ${parsed.key}: ${parsed.summary}`);
      console.log(`  Type: ${parsed.issueType}, Priority: ${parsed.priority || 'None'}`);
    });

    // Check for unestimated items
    const unestimated = backlog.issues.filter(
      issue => !issue.fields.customfield_10016 // Story points field
    );

    console.log(`\nUnestimated items: ${unestimated.length}`);
  }

  // ============================================================================
  // SPRINT PLANNING HELPER
  // ============================================================================

  console.log('\n=== Sprint Planning Helper ===\n');

  // Find high priority items not in a sprint
  const planningQuery = 'sprint is EMPTY AND priority in (Highest, High) ORDER BY priority DESC, created ASC';
  const planningIssues = await jira.searchIssues(planningQuery, { maxResults: 10 });

  console.log('High priority items for next sprint:');
  planningIssues.issues.forEach(issue => {
    const parsed = parseIssue(issue);
    console.log(`\n- ${parsed.key}: ${parsed.summary}`);
    console.log(`  Priority: ${parsed.priority}`);
    console.log(`  Type: ${parsed.issueType}`);
    console.log(`  Created: ${new Date(parsed.created).toLocaleDateString()}`);
  });

  console.log('\nDone!');
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exit(1);
});
