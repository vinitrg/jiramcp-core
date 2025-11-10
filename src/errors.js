/**
 * Custom error classes for JIRA API operations
 */

export class JiraError extends Error {
  constructor(message, statusCode = null, response = null) {
    super(message);
    this.name = 'JiraError';
    this.statusCode = statusCode;
    this.response = response;
  }
}

export class JiraAuthError extends JiraError {
  constructor(message = 'Authentication failed', statusCode = 401, response = null) {
    super(message, statusCode, response);
    this.name = 'JiraAuthError';
  }
}

export class JiraNotFoundError extends JiraError {
  constructor(message = 'Resource not found', statusCode = 404, response = null) {
    super(message, statusCode, response);
    this.name = 'JiraNotFoundError';
  }
}

export class JiraValidationError extends JiraError {
  constructor(message = 'Validation failed', statusCode = 400, response = null) {
    super(message, statusCode, response);
    this.name = 'JiraValidationError';
  }
}

export class JiraPermissionError extends JiraError {
  constructor(message = 'Permission denied', statusCode = 403, response = null) {
    super(message, statusCode, response);
    this.name = 'JiraPermissionError';
  }
}

export class JiraRateLimitError extends JiraError {
  constructor(message = 'Rate limit exceeded', statusCode = 429, response = null) {
    super(message, statusCode, response);
    this.name = 'JiraRateLimitError';
  }
}

/**
 * Parse JIRA API error response and throw appropriate error
 * @param {Error} error - Axios error object
 * @throws {JiraError}
 */
export function handleJiraError(error) {
  if (!error.response) {
    // Network error or no response
    throw new JiraError(
      `Network error: ${error.message}`,
      null,
      null
    );
  }

  const { status, data } = error.response;
  const errorMessage = data?.errorMessages?.join(', ')
    || data?.message
    || error.message
    || 'Unknown error occurred';

  switch (status) {
    case 401:
      throw new JiraAuthError(errorMessage, status, data);
    case 403:
      throw new JiraPermissionError(errorMessage, status, data);
    case 404:
      throw new JiraNotFoundError(errorMessage, status, data);
    case 400:
      throw new JiraValidationError(errorMessage, status, data);
    case 429:
      throw new JiraRateLimitError(errorMessage, status, data);
    default:
      throw new JiraError(errorMessage, status, data);
  }
}
