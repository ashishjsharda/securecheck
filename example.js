// SecureCheck v1.0 - Usage Examples
// This file demonstrates various ways to use SecureCheck

const SecureCheck = require('./securecheck');

// Example 1: Basic scan
async function basicScan() {
  console.log('=== Example 1: Basic Scan ===\n');
  
  const scanner = new SecureCheck('https://example.com');
  const results = await scanner.scan();
  
  console.log('\nTotal vulnerabilities found:', results.vulnerabilities.length);
}

// Example 2: Scan with options
async function scanWithOptions() {
  console.log('\n=== Example 2: Scan with Options ===\n');
  
  const scanner = new SecureCheck('https://github.com', {
    verbose: true,
    timeout: 15000,
    userAgent: 'MyCustomScanner/1.0'
  });
  
  await scanner.scan();
}

// Example 3: Export results to JSON
async function exportToJSON() {
  console.log('\n=== Example 3: Export to JSON ===\n');
  
  const scanner = new SecureCheck('https://www.owasp.org');
  await scanner.scan();
  
  const jsonResults = scanner.exportJSON();
  console.log('\nJSON Output (first 500 chars):');
  console.log(jsonResults.substring(0, 500) + '...');
  
  // You could write this to a file:
  // const fs = require('fs');
  // fs.writeFileSync('scan-results.json', jsonResults);
}

// Example 4: Programmatic access to results
async function programmaticAccess() {
  console.log('\n=== Example 4: Programmatic Access ===\n');
  
  const scanner = new SecureCheck('https://example.com', { verbose: false });
  const results = await scanner.scan();
  
  // Access specific severity levels
  console.log('\nCritical issues:', results.summary.critical);
  console.log('High issues:', results.summary.high);
  console.log('Medium issues:', results.summary.medium);
  
  // Filter vulnerabilities by severity
  const criticalVulns = results.vulnerabilities.filter(v => v.severity === 'critical');
  console.log('\nCritical vulnerabilities:');
  criticalVulns.forEach(vuln => {
    console.log(`- ${vuln.title}`);
  });
  
  // Filter by category
  const headerIssues = results.vulnerabilities.filter(v => v.category === 'HTTP Headers');
  console.log('\nHTTP Header issues:', headerIssues.length);
}

// Example 5: Scanning multiple sites
async function scanMultipleSites() {
  console.log('\n=== Example 5: Scanning Multiple Sites ===\n');
  
  const sites = [
    'https://example.com',
    'https://github.com',
    'https://www.wikipedia.org'
  ];
  
  for (const site of sites) {
    console.log(`\n--- Scanning ${site} ---`);
    const scanner = new SecureCheck(site, { verbose: false });
    const results = await scanner.scan();
    
    console.log(`Total issues: ${results.vulnerabilities.length}`);
    console.log(`Critical: ${results.summary.critical}, High: ${results.summary.high}`);
  }
}

// Example 6: Custom alerting based on severity
async function customAlerting() {
  console.log('\n=== Example 6: Custom Alerting ===\n');
  
  const scanner = new SecureCheck('https://example.com', { verbose: false });
  const results = await scanner.scan();
  
  // Alert on critical or high severity issues
  if (results.summary.critical > 0 || results.summary.high > 0) {
    console.log('⚠️  ALERT: Critical or high severity issues detected!');
    console.log('Immediate action required!\n');
    
    const urgentIssues = results.vulnerabilities.filter(
      v => v.severity === 'critical' || v.severity === 'high'
    );
    
    urgentIssues.forEach(issue => {
      console.log(`🚨 ${issue.title}`);
      console.log(`   ${issue.recommendation}\n`);
    });
  } else {
    console.log('✅ No critical or high severity issues found');
  }
}

// Example 7: Integration with CI/CD
async function cicdIntegration() {
  console.log('\n=== Example 7: CI/CD Integration ===\n');
  
  const scanner = new SecureCheck(process.env.DEPLOY_URL || 'https://example.com', {
    verbose: false
  });
  
  const results = await scanner.scan();
  
  // Exit with error code if critical issues found
  if (results.summary.critical > 0) {
    console.error('❌ Build failed: Critical security issues detected');
    process.exit(1);
  }
  
  // Warn if high severity issues found
  if (results.summary.high > 0) {
    console.warn('⚠️  Warning: High severity issues detected');
    // Continue but log warning
  }
  
  console.log('✅ Security scan passed');
  process.exit(0);
}

// Run examples
async function runAllExamples() {
  try {
    await basicScan();
    
    // Uncomment to run other examples:
    // await scanWithOptions();
    // await exportToJSON();
    // await programmaticAccess();
    // await scanMultipleSites();
    // await customAlerting();
    // await cicdIntegration();
    
  } catch (error) {
    console.error('Error running examples:', error.message);
  }
}

// Run if executed directly
if (require.main === module) {
  runAllExamples();
}

module.exports = {
  basicScan,
  scanWithOptions,
  exportToJSON,
  programmaticAccess,
  scanMultipleSites,
  customAlerting,
  cicdIntegration
};