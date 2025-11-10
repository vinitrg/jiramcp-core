# Examples

This directory contains example scripts demonstrating how to use `jiramcp-core`.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and configure your JIRA credentials:
```bash
cp ../.env.example ../.env
```

3. Edit `.env` and add your JIRA details:
```env
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-api-token
```

## Running Examples

### Basic Usage
Learn the fundamentals of connecting to JIRA and fetching issues:
```bash
node examples/basic-usage.js
```

### Search and Create
Demonstrates searching for issues with JQL and creating new issues:
```bash
node examples/search-and-create.js
```

### Agile/Sprint Operations
Work with boards, sprints, and sprint planning:
```bash
node examples/agile-sprint.js
```

### Batch Operations
Process multiple issues efficiently with rate limiting and retry logic:
```bash
node examples/batch-operations.js
```

## Important Notes

- Replace placeholder values (like `'PROJ-123'`, `'PROJ'`) with real values from your JIRA instance
- Some examples create test issues - you may want to review and clean up after running
- Batch operations include rate limiting to avoid hitting JIRA API limits
- Comment operations may send actual comments - uncomment carefully in production

## Customization

Each example can be modified to fit your needs:

- Change JQL queries to match your workflow
- Adjust batch sizes and delays based on your API limits
- Add error handling for your specific use cases
- Combine examples to create more complex workflows

## Next Steps

After running these examples:

1. Review the main [README.md](../README.md) for full API documentation
2. Explore the source code in `src/` to understand implementation details
3. Start building your own MCP server using this core package
