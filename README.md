# jiramcp-core

Shared JIRA API client and utilities for building Model Context Protocol (MCP) servers.

## Overview

`jiramcp-core` is a reusable package that provides:
- Complete JIRA REST API client
- Multiple authentication methods (API token, PAT, basic auth)
- Type utilities and validators
- Error handling and retry logic
- Configuration management
- Common JQL query builders

This package is designed to be shared between multiple MCP servers that interact with JIRA, eliminating code duplication and providing a consistent interface.

## Installation

### For Local Development (npm link)

```bash
# In the jiramcp-core directory
npm install
npm link

# In your MCP server project
npm link jiramcp-core
```

### For Production (npm publish)

```bash
# Publish to npm
npm publish

# Install in your project
npm install jiramcp-core
```

## Quick Start

### 1. Set up environment variables

Create a `.env` file:

```env
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-api-token-here
```

### 2. Use in your code

```javascript
import { createClient } from 'jiramcp-core';

// Create client from environment variables
const jira = createClient();

// Get an issue
const issue = await jira.getIssue('PROJ-123');
console.log(issue.fields.summary);

// Search for issues
const results = await jira.searchIssues('assignee = currentUser()');
console.log(`Found ${results.total} issues`);

// Create a new issue
const newIssue = await jira.createIssue({
  fields: {
    project: { key: 'PROJ' },
    summary: 'New bug report',
    issuetype: { name: 'Bug' },
    description: 'Bug description here'
  }
});
```

## Authentication

### JIRA Cloud (API Token)

```javascript
import { JiraClient, JiraAuth } from 'jiramcp-core';

const auth = JiraAuth.fromApiToken(
  'your-email@example.com',
  'your-api-token'
);

const client = new JiraClient('https://your-domain.atlassian.net', auth);
```

**How to get an API token:**
1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Copy the token

### JIRA Server/Data Center (Personal Access Token)

```javascript
const auth = JiraAuth.fromPersonalAccessToken('your-pat-token');
const client = new JiraClient('https://jira.yourcompany.com', auth);
```

### Basic Auth (Not Recommended)

```javascript
const auth = JiraAuth.fromBasicAuth('username', 'password');
const client = new JiraClient('https://jira.yourcompany.com', auth);
```

## Core Features

### Issue Operations

```javascript
// Get issue
const issue = await jira.getIssue('PROJ-123');

// Search issues with JQL
const results = await jira.searchIssues('project = PROJ AND status = Open');

// Create issue
const newIssue = await jira.createIssue({
  fields: {
    project: { key: 'PROJ' },
    summary: 'New feature request',
    issuetype: { name: 'Story' },
    description: 'Feature description'
  }
});

// Update issue
await jira.updateIssue('PROJ-123', {
  fields: {
    summary: 'Updated summary',
    priority: { name: 'High' }
  }
});

// Add comment
await jira.addComment('PROJ-123', 'This is a comment');

// Transition issue
const transitions = await jira.getTransitions('PROJ-123');
await jira.transitionIssue('PROJ-123', transitions.transitions[0].id);

// Assign issue
await jira.assignIssue('PROJ-123', 'account-id-here');
```

### Project Operations

```javascript
// Get all projects
const projects = await jira.getProjects();

// Get specific project
const project = await jira.getProject('PROJ');

// Get issue types for project
const issueTypes = await jira.getIssueTypes('PROJ');
```

### Agile/Board Operations

```javascript
// Get all boards
const boards = await jira.getBoards();

// Get sprints for a board
const sprints = await jira.getSprints(boardId);

// Get active sprint
const activeSprint = await jira.getActiveSprint(boardId);

// Get sprint issues
const sprintIssues = await jira.getSprintIssues(sprintId);

// Get backlog
const backlog = await jira.getBacklog(boardId);
```

### User Operations

```javascript
// Get current user
const currentUser = await jira.getCurrentUser();

// Search users
const users = await jira.searchUsers('john');
```

## Type Utilities

### Validators

```javascript
import { isValidIssueKey, isValidProjectKey, isValidJQL } from 'jiramcp-core';

isValidIssueKey('PROJ-123'); // true
isValidIssueKey('invalid'); // false

isValidProjectKey('PROJ'); // true
isValidProjectKey('proj'); // false (must be uppercase)

isValidJQL('status = Open'); // true
```

### Builders

```javascript
import { buildIssueData, JQLBuilder } from 'jiramcp-core';

// Build issue creation data
const issueData = buildIssueData({
  projectKey: 'PROJ',
  summary: 'New bug',
  issueType: 'Bug',
  description: 'Bug description',
  priority: 'High'
});

// Use JQL query builders
const myIssues = await jira.searchIssues(JQLBuilder.myIssues());
const highPriorityBugs = await jira.searchIssues(JQLBuilder.highPriorityBugs());
const recentIssues = await jira.searchIssues(JQLBuilder.recentIssues(7)); // Last 7 days
```

### Parsers and Formatters

```javascript
import { parseIssue, formatIssue } from 'jiramcp-core';

const issue = await jira.getIssue('PROJ-123');

// Parse to simplified format
const simplified = parseIssue(issue);
console.log(simplified.summary);

// Format for display
console.log(formatIssue(issue));
// Output:
// [PROJ-123] Bug in login page
// Status: In Progress
// Type: Bug
// Priority: High
// Assignee: John Doe
```

## Utility Functions

### Retry Logic

```javascript
import { retry } from 'jiramcp-core';

// Retry with exponential backoff
const issue = await retry(
  () => jira.getIssue('PROJ-123'),
  {
    maxRetries: 3,
    initialDelay: 1000,
    shouldRetry: (error) => error.statusCode === 429 // Retry on rate limit
  }
);
```

### Batch Processing

```javascript
import { batchProcess } from 'jiramcp-core';

const issueKeys = ['PROJ-1', 'PROJ-2', 'PROJ-3', /* ... many more */];

// Process in batches with rate limiting
const issues = await batchProcess(
  issueKeys,
  (key) => jira.getIssue(key),
  {
    batchSize: 5,
    delayBetweenBatches: 1000
  }
);
```

### Rate Limiting

```javascript
import { createRateLimiter } from 'jiramcp-core';

const rateLimiter = createRateLimiter(10, 60000); // 10 requests per minute

for (const issueKey of issueKeys) {
  await rateLimiter(() => jira.getIssue(issueKey));
}
```

## Error Handling

```javascript
import {
  JiraError,
  JiraAuthError,
  JiraNotFoundError,
  JiraValidationError,
  JiraPermissionError,
  JiraRateLimitError
} from 'jiramcp-core';

try {
  const issue = await jira.getIssue('PROJ-999');
} catch (error) {
  if (error instanceof JiraNotFoundError) {
    console.log('Issue not found');
  } else if (error instanceof JiraAuthError) {
    console.log('Authentication failed');
  } else if (error instanceof JiraRateLimitError) {
    console.log('Rate limit exceeded, try again later');
  } else {
    console.log(`Error: ${error.message}`);
  }
}
```

## Configuration

### Environment Variables

```env
# Required
JIRA_BASE_URL=https://your-domain.atlassian.net

# Authentication (choose one method)
# Method 1: API Token (JIRA Cloud)
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-api-token

# Method 2: Personal Access Token (JIRA Server/DC)
JIRA_PAT=your-personal-access-token

# Method 3: Basic Auth (not recommended)
JIRA_USERNAME=your-username
JIRA_PASSWORD=your-password

# Optional
JIRA_API_VERSION=3  # Default: 3 (use 2 for older JIRA versions)
```

### Loading Configuration

```javascript
import { loadConfig, validateConfig, getConfigSummary } from 'jiramcp-core';

// Load configuration
const config = loadConfig();

// Validate configuration (throws if invalid)
validateConfig();

// Get safe summary (no secrets)
const summary = getConfigSummary();
console.log(summary);
// Output: { baseUrl: '...', authType: 'api_token', apiVersion: '3' }
```

## API Reference

### JiraClient

Main client for JIRA API operations.

**Constructor:**
```javascript
new JiraClient(baseUrl, auth, options)
```

**Methods:**
- Issue: `getIssue`, `searchIssues`, `createIssue`, `updateIssue`, `deleteIssue`, `addComment`, `getComments`, `assignIssue`, `getTransitions`, `transitionIssue`
- Project: `getProjects`, `getProject`, `getIssueTypes`
- Board: `getBoards`, `getBoard`, `getSprints`, `getActiveSprint`, `getSprintIssues`, `getBacklog`
- User: `getCurrentUser`, `searchUsers`
- Utility: `testConnection`, `getServerInfo`

### JiraAuth

Authentication handler supporting multiple auth methods.

**Static Methods:**
- `JiraAuth.fromApiToken(email, apiToken)`
- `JiraAuth.fromPersonalAccessToken(token)`
- `JiraAuth.fromBasicAuth(username, password)`

**Instance Methods:**
- `getHeaders()` - Returns auth headers for requests
- `isValid()` - Validates credentials

## Examples

See the `examples/` directory for complete examples:
- Basic usage
- Creating issues
- Searching and filtering
- Sprint management
- Batch operations

## Contributing

This is a shared package used by multiple MCP servers. When making changes:

1. Update the version in `package.json`
2. Test with all dependent MCP servers
3. Document breaking changes
4. Publish new version

## License

MIT
