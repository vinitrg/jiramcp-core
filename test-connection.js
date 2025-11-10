/**
 * Quick connection test script
 * Verifies JIRA credentials and displays basic information
 */

import { createClient, getConfigSummary } from './index.js';

async function testConnection() {
  console.log('=== JIRA Connection Test ===\n');

  // Show configuration (without secrets)
  console.log('Configuration:');
  const configSummary = getConfigSummary();
  console.log(`  URL: ${configSummary.baseUrl}`);
  console.log(`  Auth Type: ${configSummary.authType}`);
  console.log(`  API Version: ${configSummary.apiVersion}`);
  console.log();

  try {
    // Create client
    console.log('Creating JIRA client...');
    const jira = createClient();
    console.log('✓ Client created\n');

    // Test connection
    console.log('Testing connection...');
    const connected = await jira.testConnection();

    if (!connected) {
      console.error('✗ Connection failed - authentication unsuccessful');
      process.exit(1);
    }

    console.log('✓ Connection successful!\n');

    // Get current user info
    console.log('Fetching user information...');
    const user = await jira.getCurrentUser();
    console.log('✓ Logged in successfully!\n');

    console.log('User Information:');
    console.log(`  Name: ${user.displayName}`);
    console.log(`  Email: ${user.emailAddress}`);
    console.log(`  Account ID: ${user.accountId}`);
    console.log(`  Active: ${user.active}`);
    console.log();

    // Get server info
    console.log('Fetching server information...');
    const serverInfo = await jira.getServerInfo();
    console.log('✓ Server info retrieved\n');

    console.log('Server Information:');
    console.log(`  Title: ${serverInfo.serverTitle}`);
    console.log(`  Version: ${serverInfo.version}`);
    console.log(`  Build: ${serverInfo.buildNumber}`);
    console.log();

    // Get projects (just count)
    console.log('Fetching projects...');
    const projects = await jira.getProjects();
    console.log(`✓ Found ${projects.length} projects\n`);

    if (projects.length > 0) {
      console.log('Sample Projects:');
      projects.slice(0, 5).forEach(project => {
        console.log(`  - ${project.key}: ${project.name}`);
      });

      if (projects.length > 5) {
        console.log(`  ... and ${projects.length - 5} more`);
      }
    }

    console.log('\n=== Connection Test Complete ===');
    console.log('✓ All checks passed!');
    console.log('\nYou can now start building your MCP servers!');

  } catch (error) {
    console.error('\n✗ Error occurred:');
    console.error(`  Type: ${error.name}`);
    console.error(`  Message: ${error.message}`);

    if (error.statusCode) {
      console.error(`  Status Code: ${error.statusCode}`);
    }

    console.error('\nTroubleshooting:');
    console.error('  1. Verify your JIRA_BASE_URL is correct');
    console.error('  2. Check that your JIRA_EMAIL matches your Atlassian account');
    console.error('  3. Ensure your JIRA_API_TOKEN is valid and not expired');
    console.error('  4. Confirm you have access to the JIRA instance');

    process.exit(1);
  }
}

testConnection();
