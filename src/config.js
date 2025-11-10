/**
 * Configuration loading utilities
 * Loads JIRA credentials and settings from environment variables
 */

import dotenv from 'dotenv';
import { JiraAuth } from './auth.js';

// Load environment variables from .env file
dotenv.config();

/**
 * Load JIRA configuration from environment variables
 * @returns {Object} Configuration object
 */
export function loadConfig() {
  const config = {
    baseUrl: process.env.JIRA_BASE_URL,
    email: process.env.JIRA_EMAIL,
    apiToken: process.env.JIRA_API_TOKEN,
    pat: process.env.JIRA_PAT,
    username: process.env.JIRA_USERNAME,
    password: process.env.JIRA_PASSWORD,
    apiVersion: process.env.JIRA_API_VERSION || '3'
  };

  return config;
}

/**
 * Create JiraAuth from environment configuration
 * @returns {JiraAuth} Configured auth handler
 * @throws {Error} If no valid credentials found
 */
export function loadAuthFromEnv() {
  const config = loadConfig();

  // Try different auth methods in order of preference
  if (config.email && config.apiToken) {
    // JIRA Cloud with API token (most common)
    return JiraAuth.fromApiToken(config.email, config.apiToken);
  }

  if (config.pat) {
    // JIRA Server/DC with Personal Access Token
    return JiraAuth.fromPersonalAccessToken(config.pat);
  }

  if (config.username && config.password) {
    // Basic auth (least secure, not recommended)
    return JiraAuth.fromBasicAuth(config.username, config.password);
  }

  throw new Error(
    'No valid JIRA credentials found in environment variables. ' +
    'Please set either JIRA_EMAIL + JIRA_API_TOKEN, JIRA_PAT, or JIRA_USERNAME + JIRA_PASSWORD'
  );
}

/**
 * Validate required configuration
 * @throws {Error} If required config is missing
 */
export function validateConfig() {
  const config = loadConfig();

  if (!config.baseUrl) {
    throw new Error('JIRA_BASE_URL is required');
  }

  // Try to create auth (will throw if invalid)
  loadAuthFromEnv();

  return true;
}

/**
 * Get configuration summary (safe for logging - no secrets)
 * @returns {Object} Safe config summary
 */
export function getConfigSummary() {
  const config = loadConfig();

  return {
    baseUrl: config.baseUrl,
    authType: config.email && config.apiToken ? 'api_token'
      : config.pat ? 'pat'
      : config.username ? 'basic'
      : 'none',
    apiVersion: config.apiVersion
  };
}
