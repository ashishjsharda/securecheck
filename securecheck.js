// SecureCheck v1.0 - Web Security Testing Library
// Open Source Security Scanner for Basic Vulnerability Detection

const https = require('https');
const http = require('http');
const url = require('url');

class SecureCheck {
  constructor(targetUrl, options = {}) {
    this.targetUrl = targetUrl;
    this.options = {
      timeout: options.timeout || 10000,
      userAgent: options.userAgent || 'SecureCheck/1.0 Security Scanner',
      followRedirects: options.followRedirects !== false,
      maxRedirects: options.maxRedirects || 3,
      verbose: options.verbose || false
    };
    this.results = {
      url: targetUrl,
      timestamp: new Date().toISOString(),
      vulnerabilities: [],
      summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 }
    };
  }

  // Color codes for terminal output
  get colors() {
    return {
      reset: '\x1b[0m',
      bright: '\x1b[1m',
      red: '\x1b[31m',
      green: '\x1b[32m',
      yellow: '\x1b[33m',
      blue: '\x1b[34m',
      magenta: '\x1b[35m',
      cyan: '\x1b[36m',
      gray: '\x1b[90m',
      bgRed: '\x1b[41m',
      bgGreen: '\x1b[42m'
    };
  }

  log(message) {
    if (this.options.verbose) {
      console.log(`${this.colors.cyan}[SecureCheck]${this.colors.reset} ${message}`);
    }
  }

  addVulnerability(severity, category, title, description, impact, recommendation) {
    this.results.vulnerabilities.push({
      severity,
      category,
      title,
      description,
      impact,
      recommendation
    });
    this.results.summary[severity]++;
  }

  async makeRequest(path = '/', method = 'GET') {
    return new Promise((resolve, reject) => {
      const parsedUrl = url.parse(this.targetUrl + path);
      const protocol = parsedUrl.protocol === 'https:' ? https : http;
      
      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.path,
        method: method,
        headers: {
          'User-Agent': this.options.userAgent
        },
        timeout: this.options.timeout,
        rejectUnauthorized: false
      };

      const req = protocol.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
            certificate: res.socket?.getPeerCertificate ? res.socket.getPeerCertificate() : null
          });
        });
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.end();
    });
  }

  // MODULE 1: HTTP Security Headers Check
  async checkSecurityHeaders() {
    this.log('Checking security headers...');
    try {
      const response = await this.makeRequest('/');
      const headers = response.headers;

      const securityHeaders = {
        'strict-transport-security': {
          severity: 'high',
          title: 'Missing HSTS Header',
          description: 'HTTP Strict Transport Security (HSTS) is not configured',
          impact: 'Without HSTS, users can be vulnerable to man-in-the-middle attacks. Attackers can downgrade HTTPS connections to HTTP and intercept sensitive data like passwords and session tokens.',
          recommendation: 'Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains'
        },
        'content-security-policy': {
          severity: 'high',
          title: 'Missing Content Security Policy',
          description: 'No Content-Security-Policy header found',
          impact: 'Without CSP, your site is more vulnerable to Cross-Site Scripting (XSS) attacks. Attackers can inject malicious scripts that steal user data, hijack sessions, or deface your website.',
          recommendation: 'Implement CSP to prevent XSS attacks. Start with: Content-Security-Policy: default-src \'self\''
        },
        'x-frame-options': {
          severity: 'medium',
          title: 'Missing X-Frame-Options',
          description: 'Site may be vulnerable to clickjacking',
          impact: 'Attackers can embed your site in a hidden iframe and trick users into clicking buttons or links they didn\'t intend to. This can lead to unauthorized actions like money transfers or account changes.',
          recommendation: 'Add header: X-Frame-Options: DENY or SAMEORIGIN'
        },
        'x-content-type-options': {
          severity: 'medium',
          title: 'Missing X-Content-Type-Options',
          description: 'Browser may MIME-sniff responses',
          impact: 'Browsers might interpret files differently than intended, potentially executing malicious code. For example, a text file could be interpreted as JavaScript and executed.',
          recommendation: 'Add header: X-Content-Type-Options: nosniff'
        },
        'referrer-policy': {
          severity: 'low',
          title: 'Missing Referrer-Policy',
          description: 'Referrer information may leak to third parties',
          impact: 'URLs may contain sensitive information (like session IDs or personal data) that could be leaked to third-party sites through the Referer header.',
          recommendation: 'Add header: Referrer-Policy: strict-origin-when-cross-origin'
        },
        'permissions-policy': {
          severity: 'low',
          title: 'Missing Permissions-Policy',
          description: 'Browser features are not restricted',
          impact: 'Third-party scripts or iframes could access device features like camera, microphone, or geolocation without proper restrictions, potentially compromising user privacy.',
          recommendation: 'Add header: Permissions-Policy: geolocation=(), microphone=(), camera=()'
        }
      };

      for (const [headerName, info] of Object.entries(securityHeaders)) {
        if (!headers[headerName]) {
          this.addVulnerability(
            info.severity,
            'HTTP Headers',
            info.title,
            info.description,
            info.impact,
            info.recommendation
          );
        }
      }

      // Check X-Powered-By disclosure
      if (headers['x-powered-by']) {
        this.addVulnerability(
          'low',
          'Information Disclosure',
          'X-Powered-By Header Exposed',
          `Server technology disclosed: ${headers['x-powered-by']}`,
          'Revealing server technology helps attackers identify known vulnerabilities in specific versions of software. They can then target your site with exploits designed for that technology.',
          'Remove X-Powered-By header to reduce information disclosure'
        );
      }

      // Check Server header
      if (headers['server']) {
        this.addVulnerability(
          'info',
          'Information Disclosure',
          'Server Header Exposed',
          `Server information: ${headers['server']}`,
          'While not critical, exposing server information makes it easier for attackers to fingerprint your infrastructure and look for version-specific vulnerabilities.',
          'Consider removing or obfuscating the Server header'
        );
      }

    } catch (error) {
      this.log(`Error checking headers: ${error.message}`);
    }
  }

  // MODULE 2: SSL/TLS Configuration
  async checkSSL() {
    this.log('Checking SSL/TLS configuration...');
    if (!this.targetUrl.startsWith('https://')) {
      this.addVulnerability(
        'critical',
        'SSL/TLS',
        'Site Not Using HTTPS',
        'The website is not using HTTPS encryption',
        'All data transmitted between users and your server is sent in plain text. Attackers can intercept passwords, credit card numbers, personal information, and session cookies. This also hurts SEO and browser trust.',
        'Implement SSL/TLS certificate (free from Let\'s Encrypt) and redirect all HTTP traffic to HTTPS'
      );
      return;
    }

    try {
      const response = await this.makeRequest('/');
      const cert = response.certificate;

      if (cert && cert.valid_to) {
        const expiryDate = new Date(cert.valid_to);
        const daysUntilExpiry = Math.floor((expiryDate - new Date()) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiry < 0) {
          this.addVulnerability(
            'critical',
            'SSL/TLS',
            'SSL Certificate Expired',
            `Certificate expired ${Math.abs(daysUntilExpiry)} days ago`,
            'Browsers will show scary warnings to users, blocking access to your site. All HTTPS protection is lost, making the connection insecure.',
            'Renew SSL certificate immediately using your certificate provider or Let\'s Encrypt'
          );
        } else if (daysUntilExpiry < 30) {
          this.addVulnerability(
            'high',
            'SSL/TLS',
            'SSL Certificate Expiring Soon',
            `Certificate expires in ${daysUntilExpiry} days`,
            'If the certificate expires, users will be unable to access your site and will see browser warnings. Service interruption is imminent.',
            'Renew SSL certificate before expiration. Set up auto-renewal if possible.'
          );
        }
      }
    } catch (error) {
      this.log(`Error checking SSL: ${error.message}`);
    }
  }

  // MODULE 3: Information Disclosure
  async checkInfoDisclosure() {
    this.log('Checking for information disclosure...');
    const sensitivePaths = [
      '/.git/config',
      '/.env',
      '/.env.local',
      '/config.json',
      '/backup.sql',
      '/.DS_Store',
      '/phpinfo.php',
      '/info.php',
      '/server-status',
      '/.htaccess',
      '/web.config'
    ];

    for (const path of sensitivePaths) {
      try {
        const response = await this.makeRequest(path);
        if (response.statusCode === 200) {
          this.addVulnerability(
            'high',
            'Information Disclosure',
            'Sensitive File Exposed',
            `Sensitive file accessible: ${path}`,
            'Exposed files can reveal source code, database credentials, API keys, or system configuration. Attackers can use this information to compromise your entire system.',
            'Remove or restrict access to sensitive files and directories. Add proper .htaccess or web server rules.'
          );
        }
      } catch (error) {
        // File not accessible, which is good
      }
    }

    // Check robots.txt
    try {
      const response = await this.makeRequest('/robots.txt');
      if (response.statusCode === 200 && response.body) {
        const disallowedPaths = response.body.match(/Disallow:\s*(.+)/gi);
        if (disallowedPaths && disallowedPaths.length > 0) {
          this.addVulnerability(
            'info',
            'Information Disclosure',
            'Robots.txt Reveals Directory Structure',
            'Robots.txt may reveal sensitive paths to attackers',
            'While robots.txt is meant for search engines, attackers often use it as a roadmap to find hidden admin panels, backup directories, or sensitive areas of your site.',
            'Review robots.txt and ensure no sensitive information is disclosed. Use proper authentication instead of relying on obscurity.'
          );
        }
      }
    } catch (error) {
      // No robots.txt found
    }
  }

  // MODULE 4: Cookie Security
  async checkCookieSecurity() {
    this.log('Checking cookie security...');
    try {
      const response = await this.makeRequest('/');
      const setCookieHeaders = response.headers['set-cookie'];

      if (setCookieHeaders) {
        const cookies = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
        
        cookies.forEach((cookie, index) => {
          const cookieLower = cookie.toLowerCase();
          
          if (!cookieLower.includes('secure') && this.targetUrl.startsWith('https://')) {
            this.addVulnerability(
              'medium',
              'Cookie Security',
              'Cookie Missing Secure Flag',
              `Cookie #${index + 1} lacks Secure flag`,
              'Cookies without the Secure flag can be transmitted over unencrypted HTTP connections, allowing attackers on the same network (like public WiFi) to steal session cookies and hijack user accounts.',
              'Add Secure flag to all cookies transmitted over HTTPS: Set-Cookie: name=value; Secure'
            );
          }

          if (!cookieLower.includes('httponly')) {
            this.addVulnerability(
              'medium',
              'Cookie Security',
              'Cookie Missing HttpOnly Flag',
              `Cookie #${index + 1} lacks HttpOnly flag`,
              'Without HttpOnly, JavaScript can access cookies via document.cookie. If your site has an XSS vulnerability, attackers can steal session cookies and impersonate users.',
              'Add HttpOnly flag to prevent XSS cookie theft: Set-Cookie: name=value; HttpOnly'
            );
          }

          if (!cookieLower.includes('samesite')) {
            this.addVulnerability(
              'medium',
              'Cookie Security',
              'Cookie Missing SameSite Attribute',
              `Cookie #${index + 1} lacks SameSite attribute`,
              'Without SameSite protection, your site is vulnerable to Cross-Site Request Forgery (CSRF) attacks where malicious sites can make requests using your users\' cookies.',
              'Add SameSite=Strict or SameSite=Lax to prevent CSRF: Set-Cookie: name=value; SameSite=Lax'
            );
          }
        });
      }
    } catch (error) {
      this.log(`Error checking cookies: ${error.message}`);
    }
  }

  // MODULE 5: Basic XSS Detection
  async checkXSS() {
    this.log('Checking for potential XSS vulnerabilities...');
    try {
      const response = await this.makeRequest('/');
      const body = response.body.toLowerCase();

      // Check for inline JavaScript
      if (body.includes('<script>') || body.includes('onclick=') || body.includes('onerror=')) {
        this.addVulnerability(
          'info',
          'XSS',
          'Inline JavaScript Detected',
          'Page contains inline JavaScript which may be vulnerable to XSS',
          'Inline scripts make it harder to prevent XSS attacks. If user input is ever injected into the page without proper sanitization, attackers can execute malicious code in users\' browsers.',
          'Use Content-Security-Policy to restrict inline scripts, move JavaScript to external files, and implement proper input validation and output encoding'
        );
      }

      // Check for common XSS patterns in URL parameters
      const parsedUrl = url.parse(this.targetUrl, true);
      if (Object.keys(parsedUrl.query).length > 0) {
        this.addVulnerability(
          'info',
          'XSS',
          'URL Parameters Detected',
          'Page accepts URL parameters. Ensure proper input validation is in place',
          'URL parameters are a common XSS attack vector. If these parameters are displayed on the page without proper encoding, attackers can craft malicious URLs that execute scripts when users click them.',
          'Validate and sanitize all user inputs, encode outputs properly (use HTML entity encoding), and implement Content-Security-Policy headers'
        );
      }
    } catch (error) {
      this.log(`Error checking XSS: ${error.message}`);
    }
  }

  // Main scan method
  async scan() {
    const c = this.colors;
    console.log(`\n${c.bright}${c.cyan}🔒 SecureCheck v1.0${c.reset} - Starting security scan of ${c.bright}${this.targetUrl}${c.reset}\n`);
    
    const startTime = Date.now();

    await this.checkSecurityHeaders();
    await this.checkSSL();
    await this.checkInfoDisclosure();
    await this.checkCookieSecurity();
    await this.checkXSS();

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`\n${c.green}✅ Scan completed in ${duration}s${c.reset}\n`);
    
    return this.getReport();
  }

  getReport() {
    const { summary, vulnerabilities } = this.results;
    const c = this.colors;
    
    console.log(`${c.bright}═══════════════════════════════════════════════════════${c.reset}`);
    console.log(`${c.bright}${c.cyan}                    SCAN SUMMARY                       ${c.reset}`);
    console.log(`${c.bright}═══════════════════════════════════════════════════════${c.reset}`);
    console.log(`${c.red}🔴 Critical: ${c.bright}${summary.critical}${c.reset}`);
    console.log(`${c.yellow}🟠 High:     ${c.bright}${summary.high}${c.reset}`);
    console.log(`${c.yellow}🟡 Medium:   ${c.bright}${summary.medium}${c.reset}`);
    console.log(`${c.blue}🔵 Low:      ${c.bright}${summary.low}${c.reset}`);
    console.log(`${c.gray}ℹ️  Info:     ${summary.info}${c.reset}`);
    console.log(`${c.bright}═══════════════════════════════════════════════════════${c.reset}\n`);

    if (vulnerabilities.length === 0) {
      console.log(`${c.green}${c.bright}✨ No vulnerabilities detected! Great job!${c.reset}\n`);
    } else {
      console.log(`${c.bright}VULNERABILITIES FOUND:${c.reset}\n`);
      
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
      vulnerabilities.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

      vulnerabilities.forEach((vuln, index) => {
        const severityColors = {
          critical: c.red,
          high: c.yellow,
          medium: c.yellow,
          low: c.blue,
          info: c.gray
        };
        
        const icon = {
          critical: '🔴',
          high: '🟠',
          medium: '🟡',
          low: '🔵',
          info: 'ℹ️'
        }[vuln.severity];

        const color = severityColors[vuln.severity];

        console.log(`${color}${icon} [${vuln.severity.toUpperCase()}] ${c.bright}${vuln.title}${c.reset}`);
        console.log(`${c.gray}   Category: ${vuln.category}${c.reset}`);
        console.log(`   Issue: ${vuln.description}`);
        console.log(`${c.red}   Impact: ${vuln.impact}${c.reset}`);
        console.log(`${c.cyan}   Fix: ${vuln.recommendation}${c.reset}\n`);
      });
    }

    return this.results;
  }

  // Export results to JSON
  exportJSON() {
    return JSON.stringify(this.results, null, 2);
  }
}

// CLI Usage Example
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: node securecheck.js <url> [options]');
    console.log('Options:');
    console.log('  --verbose    Enable verbose logging');
    console.log('  --json       Output results in JSON format');
    console.log('\nExample: node securecheck.js https://example.com --verbose');
    process.exit(1);
  }

  const targetUrl = args[0];
  const verbose = args.includes('--verbose');
  const jsonOutput = args.includes('--json');

  const scanner = new SecureCheck(targetUrl, { verbose });
  
  scanner.scan().then(results => {
    if (jsonOutput) {
      console.log(scanner.exportJSON());
    }
  }).catch(error => {
    const c = scanner.colors;
    console.error(`${c.red}${c.bright}Error: ${error.message}${c.reset}`);
    process.exit(1);
  });
}

// Export for use as a library
module.exports = SecureCheck;