/**
 * Type definitions and validation utilities for JIRA entities
 */

/**
 * Validate JIRA issue key format
 * @param {string} issueKey - Issue key to validate (e.g., 'PROJ-123')
 * @returns {boolean}
 */
export function isValidIssueKey(issueKey) {
  if (!issueKey || typeof issueKey !== 'string') {
    return false;
  }
  // JIRA issue key format: PROJECT-NUMBER (e.g., PROJ-123)
  return /^[A-Z][A-Z0-9]*-\d+$/.test(issueKey);
}

/**
 * Validate JIRA project key format
 * @param {string} projectKey - Project key to validate
 * @returns {boolean}
 */
export function isValidProjectKey(projectKey) {
  if (!projectKey || typeof projectKey !== 'string') {
    return false;
  }
  // Project key: 2-10 uppercase letters
  return /^[A-Z][A-Z0-9]{1,9}$/.test(projectKey);
}

/**
 * Extract project key from issue key
 * @param {string} issueKey - Issue key (e.g., 'PROJ-123')
 * @returns {string|null} Project key or null if invalid
 */
export function extractProjectKey(issueKey) {
  if (!isValidIssueKey(issueKey)) {
    return null;
  }
  return issueKey.split('-')[0];
}

/**
 * Parse JQL query and validate basic syntax
 * @param {string} jql - JQL query string
 * @returns {boolean}
 */
export function isValidJQL(jql) {
  if (!jql || typeof jql !== 'string') {
    return false;
  }
  // Basic validation: check for common JQL keywords
  const jqlKeywords = ['AND', 'OR', 'ORDER BY', 'IN', 'NOT', '=', '!=', '~', '>', '<'];
  const upperJql = jql.toUpperCase();

  // Should contain at least one operator or keyword
  return jqlKeywords.some(keyword => upperJql.includes(keyword)) || jql.includes('=');
}

/**
 * Issue priority levels
 */
export const IssuePriority = {
  HIGHEST: 'Highest',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
  LOWEST: 'Lowest'
};

/**
 * Common issue types
 */
export const IssueType = {
  BUG: 'Bug',
  TASK: 'Task',
  STORY: 'Story',
  EPIC: 'Epic',
  SUBTASK: 'Sub-task'
};

/**
 * Sprint states
 */
export const SprintState = {
  ACTIVE: 'active',
  FUTURE: 'future',
  CLOSED: 'closed'
};

/**
 * Build a basic issue creation object
 * @param {Object} params - Issue parameters
 * @param {string} params.projectKey - Project key
 * @param {string} params.summary - Issue summary
 * @param {string} params.issueType - Issue type (Bug, Task, Story, etc.)
 * @param {string} params.description - Issue description
 * @param {string} params.priority - Issue priority
 * @param {string} params.assignee - Assignee account ID
 * @returns {Object} Issue creation object for JIRA API
 */
export function buildIssueData(params) {
  const { projectKey, summary, issueType, description, priority, assignee } = params;

  if (!projectKey || !summary || !issueType) {
    throw new Error('projectKey, summary, and issueType are required');
  }

  const issueData = {
    fields: {
      project: {
        key: projectKey
      },
      summary,
      issuetype: {
        name: issueType
      }
    }
  };

  if (description) {
    issueData.fields.description = description;
  }

  if (priority) {
    issueData.fields.priority = {
      name: priority
    };
  }

  if (assignee) {
    issueData.fields.assignee = {
      accountId: assignee
    };
  }

  return issueData;
}

/**
 * Build an issue update object
 * @param {Object} updates - Fields to update
 * @returns {Object} Update object for JIRA API
 */
export function buildIssueUpdate(updates) {
  return {
    fields: updates
  };
}

/**
 * Parse issue to extract key information
 * @param {Object} issue - JIRA issue object
 * @returns {Object} Simplified issue data
 */
export function parseIssue(issue) {
  if (!issue || !issue.key) {
    return null;
  }

  return {
    key: issue.key,
    id: issue.id,
    summary: issue.fields?.summary,
    description: issue.fields?.description,
    status: issue.fields?.status?.name,
    issueType: issue.fields?.issuetype?.name,
    priority: issue.fields?.priority?.name,
    assignee: issue.fields?.assignee?.displayName,
    reporter: issue.fields?.reporter?.displayName,
    created: issue.fields?.created,
    updated: issue.fields?.updated,
    projectKey: issue.fields?.project?.key,
    projectName: issue.fields?.project?.name
  };
}

/**
 * Format issue for display
 * @param {Object} issue - JIRA issue object
 * @returns {string} Formatted issue string
 */
export function formatIssue(issue) {
  const parsed = parseIssue(issue);
  if (!parsed) {
    return 'Invalid issue';
  }

  return `[${parsed.key}] ${parsed.summary}
Status: ${parsed.status}
Type: ${parsed.issueType}
Priority: ${parsed.priority || 'None'}
Assignee: ${parsed.assignee || 'Unassigned'}`;
}

/**
 * Common JQL query builders
 */
export const JQLBuilder = {
  /**
   * Get issues assigned to current user
   */
  myIssues: () => 'assignee = currentUser() AND resolution = Unresolved ORDER BY updated DESC',

  /**
   * Get issues by assignee
   */
  issuesByAssignee: (accountId) => `assignee = "${accountId}" AND resolution = Unresolved ORDER BY updated DESC`,

  /**
   * Get issues in project
   */
  projectIssues: (projectKey) => `project = ${projectKey} ORDER BY created DESC`,

  /**
   * Get issues by status
   */
  issuesByStatus: (status) => `status = "${status}" ORDER BY updated DESC`,

  /**
   * Get issues in current sprint
   */
  currentSprintIssues: () => 'sprint in openSprints() ORDER BY rank',

  /**
   * Get issues in backlog
   */
  backlogIssues: (projectKey) => `project = ${projectKey} AND sprint is EMPTY ORDER BY rank`,

  /**
   * Get issues created in last N days
   */
  recentIssues: (days) => `created >= -${days}d ORDER BY created DESC`,

  /**
   * Get bugs with high priority
   */
  highPriorityBugs: () => 'type = Bug AND priority in (Highest, High) AND resolution = Unresolved ORDER BY priority DESC',
};
