/**
 * Authentication handler for JIRA API
 * Supports multiple authentication methods for both Cloud and Server/DC instances
 */

export class JiraAuth {
  constructor(authType, credentials) {
    this.authType = authType;
    this.credentials = credentials;
  }

  /**
   * Create auth for JIRA Cloud using email + API token
   * @param {string} email - User email address
   * @param {string} apiToken - API token from Atlassian account settings
   * @returns {JiraAuth}
   */
  static fromApiToken(email, apiToken) {
    if (!email || !apiToken) {
      throw new Error('Email and API token are required');
    }
    return new JiraAuth('api_token', { email, apiToken });
  }

  /**
   * Create auth for JIRA Server/DC using Personal Access Token
   * @param {string} token - Personal Access Token
   * @returns {JiraAuth}
   */
  static fromPersonalAccessToken(token) {
    if (!token) {
      throw new Error('Personal Access Token is required');
    }
    return new JiraAuth('pat', { token });
  }

  /**
   * Create auth using basic authentication (username + password)
   * Note: Less secure, prefer API tokens when possible
   * @param {string} username - JIRA username
   * @param {string} password - JIRA password
   * @returns {JiraAuth}
   */
  static fromBasicAuth(username, password) {
    if (!username || !password) {
      throw new Error('Username and password are required');
    }
    return new JiraAuth('basic', { username, password });
  }

  /**
   * Get authentication headers for HTTP requests
   * @returns {Object} Headers object with Authorization header
   */
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    switch (this.authType) {
      case 'api_token': {
        // JIRA Cloud: Base64 encode email:token
        const token = Buffer.from(
          `${this.credentials.email}:${this.credentials.apiToken}`
        ).toString('base64');
        headers['Authorization'] = `Basic ${token}`;
        break;
      }

      case 'pat': {
        // JIRA Server/DC: Bearer token
        headers['Authorization'] = `Bearer ${this.credentials.token}`;
        break;
      }

      case 'basic': {
        // Basic auth: Base64 encode username:password
        const token = Buffer.from(
          `${this.credentials.username}:${this.credentials.password}`
        ).toString('base64');
        headers['Authorization'] = `Basic ${token}`;
        break;
      }

      default:
        throw new Error(`Unknown auth type: ${this.authType}`);
    }

    return headers;
  }

  /**
   * Validate that credentials are properly set
   * @returns {boolean}
   */
  isValid() {
    try {
      this.getHeaders();
      return true;
    } catch (error) {
      return false;
    }
  }
}
