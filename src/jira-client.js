/**
 * JIRA API Client
 * Provides methods for interacting with JIRA REST API
 */

import axios from 'axios';
import { handleJiraError } from './errors.js';

export class JiraClient {
  /**
   * Create a new JIRA client
   * @param {string} baseUrl - JIRA instance URL (e.g., 'https://your-domain.atlassian.net')
   * @param {JiraAuth} auth - Authentication handler
   * @param {Object} options - Additional options
   * @param {string} options.apiVersion - API version ('2' or '3', default: '3')
   */
  constructor(baseUrl, auth, options = {}) {
    if (!baseUrl || !auth) {
      throw new Error('baseUrl and auth are required');
    }

    // Remove trailing slash from baseUrl
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.auth = auth;
    this.apiVersion = options.apiVersion || '3';

    // Create axios instance with default config
    this.axios = axios.create({
      baseURL: `${this.baseUrl}/rest/api/${this.apiVersion}`,
      headers: this.auth.getHeaders(),
      timeout: options.timeout || 30000
    });
  }

  /**
   * Make a GET request to JIRA API
   * @private
   */
  async _get(endpoint, params = {}) {
    try {
      const response = await this.axios.get(endpoint, { params });
      return response.data;
    } catch (error) {
      handleJiraError(error);
    }
  }

  /**
   * Make a POST request to JIRA API
   * @private
   */
  async _post(endpoint, data = {}) {
    try {
      const response = await this.axios.post(endpoint, data);
      return response.data;
    } catch (error) {
      handleJiraError(error);
    }
  }

  /**
   * Make a PUT request to JIRA API
   * @private
   */
  async _put(endpoint, data = {}) {
    try {
      const response = await this.axios.put(endpoint, data);
      return response.data;
    } catch (error) {
      handleJiraError(error);
    }
  }

  /**
   * Make a DELETE request to JIRA API
   * @private
   */
  async _delete(endpoint) {
    try {
      const response = await this.axios.delete(endpoint);
      return response.data;
    } catch (error) {
      handleJiraError(error);
    }
  }

  // ============================================================================
  // ISSUE OPERATIONS
  // ============================================================================

  /**
   * Get an issue by key or ID
   * @param {string} issueKey - Issue key (e.g., 'PROJ-123')
   * @param {Object} options - Query options
   * @param {string[]} options.fields - Fields to return
   * @param {string[]} options.expand - Relations to expand
   * @returns {Promise<Object>} Issue object
   */
  async getIssue(issueKey, options = {}) {
    const params = {};
    if (options.fields) params.fields = options.fields.join(',');
    if (options.expand) params.expand = options.expand.join(',');

    return await this._get(`/issue/${issueKey}`, params);
  }

  /**
   * Search for issues using JQL
   * @param {string} jql - JQL query string
   * @param {Object} options - Query options
   * @param {number} options.startAt - Starting index (pagination)
   * @param {number} options.maxResults - Maximum results to return (default: 50)
   * @param {string[]} options.fields - Fields to return
   * @returns {Promise<Object>} Search results with issues array
   */
  async searchIssues(jql, options = {}) {
    const params = {
      jql,
      startAt: options.startAt || 0,
      maxResults: options.maxResults || 50
    };

    if (options.fields) {
      params.fields = options.fields;
    }

    return await this._post('/search', params);
  }

  /**
   * Create a new issue
   * @param {Object} issueData - Issue creation data
   * @param {Object} issueData.fields - Issue fields
   * @param {string} issueData.fields.project.key - Project key
   * @param {string} issueData.fields.summary - Issue summary
   * @param {Object} issueData.fields.issuetype - Issue type
   * @returns {Promise<Object>} Created issue with key and id
   */
  async createIssue(issueData) {
    return await this._post('/issue', issueData);
  }

  /**
   * Update an existing issue
   * @param {string} issueKey - Issue key
   * @param {Object} updateData - Update data with fields to modify
   * @returns {Promise<void>}
   */
  async updateIssue(issueKey, updateData) {
    return await this._put(`/issue/${issueKey}`, updateData);
  }

  /**
   * Delete an issue
   * @param {string} issueKey - Issue key
   * @returns {Promise<void>}
   */
  async deleteIssue(issueKey) {
    return await this._delete(`/issue/${issueKey}`);
  }

  /**
   * Get transitions available for an issue
   * @param {string} issueKey - Issue key
   * @returns {Promise<Object>} Available transitions
   */
  async getTransitions(issueKey) {
    return await this._get(`/issue/${issueKey}/transitions`);
  }

  /**
   * Transition an issue to a new status
   * @param {string} issueKey - Issue key
   * @param {string} transitionId - Transition ID
   * @param {Object} fields - Optional fields to update during transition
   * @returns {Promise<void>}
   */
  async transitionIssue(issueKey, transitionId, fields = {}) {
    const data = {
      transition: { id: transitionId }
    };

    if (Object.keys(fields).length > 0) {
      data.fields = fields;
    }

    return await this._post(`/issue/${issueKey}/transitions`, data);
  }

  /**
   * Add a comment to an issue
   * @param {string} issueKey - Issue key
   * @param {string} comment - Comment text (supports markdown)
   * @returns {Promise<Object>} Created comment
   */
  async addComment(issueKey, comment) {
    const data = {
      body: comment
    };

    return await this._post(`/issue/${issueKey}/comment`, data);
  }

  /**
   * Get comments for an issue
   * @param {string} issueKey - Issue key
   * @returns {Promise<Object>} Comments data
   */
  async getComments(issueKey) {
    return await this._get(`/issue/${issueKey}/comment`);
  }

  /**
   * Assign an issue to a user
   * @param {string} issueKey - Issue key
   * @param {string} accountId - User account ID (use '-1' for automatic, null for unassigned)
   * @returns {Promise<void>}
   */
  async assignIssue(issueKey, accountId) {
    const data = accountId ? { accountId } : { accountId: null };
    return await this._put(`/issue/${issueKey}/assignee`, data);
  }

  // ============================================================================
  // PROJECT OPERATIONS
  // ============================================================================

  /**
   * Get all projects
   * @returns {Promise<Array>} List of projects
   */
  async getProjects() {
    return await this._get('/project');
  }

  /**
   * Get a specific project
   * @param {string} projectKey - Project key
   * @returns {Promise<Object>} Project details
   */
  async getProject(projectKey) {
    return await this._get(`/project/${projectKey}`);
  }

  /**
   * Get issue types for a project
   * @param {string} projectKey - Project key
   * @returns {Promise<Array>} Issue types
   */
  async getIssueTypes(projectKey) {
    const project = await this.getProject(projectKey);
    return project.issueTypes;
  }

  // ============================================================================
  // BOARD OPERATIONS (AGILE/SOFTWARE)
  // ============================================================================

  /**
   * Get all boards
   * @returns {Promise<Object>} Boards data
   */
  async getBoards() {
    // Note: Boards use the agile API
    const response = await this.axios.get('/rest/agile/1.0/board');
    return response.data;
  }

  /**
   * Get a specific board
   * @param {number} boardId - Board ID
   * @returns {Promise<Object>} Board details
   */
  async getBoard(boardId) {
    const response = await this.axios.get(`/rest/agile/1.0/board/${boardId}`);
    return response.data;
  }

  /**
   * Get sprints for a board
   * @param {number} boardId - Board ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Sprints data
   */
  async getSprints(boardId, options = {}) {
    const params = {
      startAt: options.startAt || 0,
      maxResults: options.maxResults || 50
    };

    if (options.state) {
      params.state = options.state; // 'active', 'future', 'closed'
    }

    const response = await this.axios.get(
      `/rest/agile/1.0/board/${boardId}/sprint`,
      { params }
    );
    return response.data;
  }

  /**
   * Get the active sprint for a board
   * @param {number} boardId - Board ID
   * @returns {Promise<Object|null>} Active sprint or null
   */
  async getActiveSprint(boardId) {
    const sprints = await this.getSprints(boardId, { state: 'active' });
    return sprints.values?.[0] || null;
  }

  /**
   * Get issues in a sprint
   * @param {number} sprintId - Sprint ID
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Sprint issues
   */
  async getSprintIssues(sprintId, options = {}) {
    const params = {
      startAt: options.startAt || 0,
      maxResults: options.maxResults || 50
    };

    const response = await this.axios.get(
      `/rest/agile/1.0/sprint/${sprintId}/issue`,
      { params }
    );
    return response.data;
  }

  /**
   * Get backlog issues for a board
   * @param {number} boardId - Board ID
   * @returns {Promise<Object>} Backlog issues
   */
  async getBacklog(boardId) {
    const response = await this.axios.get(
      `/rest/agile/1.0/board/${boardId}/backlog`
    );
    return response.data;
  }

  // ============================================================================
  // USER OPERATIONS
  // ============================================================================

  /**
   * Get current user information
   * @returns {Promise<Object>} Current user data
   */
  async getCurrentUser() {
    return await this._get('/myself');
  }

  /**
   * Search for users
   * @param {string} query - Search query
   * @returns {Promise<Array>} Matching users
   */
  async searchUsers(query) {
    return await this._get('/user/search', { query });
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  /**
   * Test connection and authentication
   * @returns {Promise<boolean>} True if connection successful
   */
  async testConnection() {
    try {
      await this.getCurrentUser();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get server info
   * @returns {Promise<Object>} Server information
   */
  async getServerInfo() {
    return await this._get('/serverInfo');
  }
}
