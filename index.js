/**
 * jiramcp-core
 * Shared JIRA API client and utilities for MCP servers
 */

// Import what we need for createClient function
import { JiraClient } from './src/jira-client.js';
import { loadConfig, loadAuthFromEnv } from './src/config.js';

// Core client and authentication
export { JiraClient } from './src/jira-client.js';
export { JiraAuth } from './src/auth.js';

// Configuration utilities
export {
  loadConfig,
  loadAuthFromEnv,
  validateConfig,
  getConfigSummary
} from './src/config.js';

// Error classes
export {
  JiraError,
  JiraAuthError,
  JiraNotFoundError,
  JiraValidationError,
  JiraPermissionError,
  JiraRateLimitError,
  handleJiraError
} from './src/errors.js';

// Type utilities and validators
export {
  isValidIssueKey,
  isValidProjectKey,
  isValidJQL,
  extractProjectKey,
  IssuePriority,
  IssueType,
  SprintState,
  buildIssueData,
  buildIssueUpdate,
  parseIssue,
  formatIssue,
  JQLBuilder
} from './src/types.js';

// Utility functions
export {
  sleep,
  retry,
  batchProcess,
  chunk,
  formatDate,
  parseDate,
  daysBetween,
  sanitizeMarkdown,
  truncate,
  deepMerge,
  createRateLimiter
} from './src/utils.js';

/**
 * Quick start helper - creates a configured JIRA client from environment
 * @returns {JiraClient} Configured JIRA client
 * @throws {Error} If configuration is invalid
 */
export function createClient() {
  const config = loadConfig();
  const auth = loadAuthFromEnv();

  return new JiraClient(config.baseUrl, auth, {
    apiVersion: config.apiVersion
  });
}
