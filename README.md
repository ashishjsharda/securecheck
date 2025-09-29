# 🔒 SecureCheck v1.0

**An open-source security testing library for detecting basic web vulnerabilities**

SecureCheck is a lightweight, easy-to-use Node.js library that scans websites for common security misconfigurations and vulnerabilities. Perfect for developers who want to catch security issues early in the development cycle.

[![GitHub](https://img.shields.io/github/license/ashishjsharda/securecheck)](https://github.com/ashishjsharda/securecheck/blob/main/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/ashishjsharda/securecheck)](https://github.com/ashishjsharda/securecheck/stargazers)
[![GitHub issues](https://img.shields.io/github/issues/ashishjsharda/securecheck)](https://github.com/ashishjsharda/securecheck/issues)

## ⚡ Features

- **HTTP Security Headers Analysis** - Checks for missing or misconfigured security headers
- **SSL/TLS Configuration Testing** - Validates certificate expiry and HTTPS implementation
- **Information Disclosure Detection** - Scans for exposed sensitive files and directories
- **Cookie Security Audit** - Ensures cookies have proper security flags
- **Basic XSS Detection** - Identifies potential cross-site scripting vulnerabilities
- **Fast & Lightweight** - Complete scan in under 2 minutes
- **Modular Architecture** - Easy to extend with custom modules

## 📦 Installation

```bash
npm install securecheck
```

Or clone the repository:

```bash
git clone https://github.com/ashishjsharda/securecheck.git
cd securecheck
npm install
```

## 🚀 Quick Start

### As a CLI Tool

```bash
node securecheck.js https://example.com
```

With verbose logging:

```bash
node securecheck.js https://example.com --verbose
```

Export results as JSON:

```bash
node securecheck.js https://example.com --json > results.json
```

### As a Library

```javascript
const SecureCheck = require('./securecheck');

(async () => {
  const scanner = new SecureCheck('https://example.com', {
    verbose: true,
    timeout: 10000
  });
  
  const results = await scanner.scan();
  
  // Export as JSON
  const jsonResults = scanner.exportJSON();
  console.log(jsonResults);
})();
```

## 📊 Sample Output

```
🔒 SecureCheck v1.0 - Starting security scan of https://example.com

✅ Scan completed in 1.84s

═══════════════════════════════════════════════════════
                    SCAN SUMMARY                       
═══════════════════════════════════════════════════════
🔴 Critical: 0
🟠 High:     2
🟡 Medium:   4
🔵 Low:      3
ℹ️  Info:     2
═══════════════════════════════════════════════════════

VULNERABILITIES FOUND:

🟠 [HIGH] Missing HSTS Header
   Category: HTTP Headers
   Issue: HTTP Strict Transport Security (HSTS) is not configured
   Fix: Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains

🟠 [HIGH] Missing Content Security Policy
   Category: HTTP Headers
   Issue: No Content-Security-Policy header found
   Fix: Implement CSP to prevent XSS attacks
```

## 🔧 Configuration Options

```javascript
const options = {
  timeout: 10000,              // Request timeout in milliseconds (default: 10000)
  userAgent: 'SecureCheck/1.0', // Custom user agent string
  followRedirects: true,       // Follow HTTP redirects (default: true)
  maxRedirects: 3,             // Maximum number of redirects (default: 3)
  verbose: false               // Enable verbose logging (default: false)
};

const scanner = new SecureCheck('https://example.com', options);
```

## 🛡️ Security Checks

### 1. HTTP Security Headers
- Content-Security-Policy
- Strict-Transport-Security (HSTS)
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy
- X-Powered-By (information disclosure)
- Server header (information disclosure)

### 2. SSL/TLS Configuration
- HTTPS enforcement
- Certificate validity
- Certificate expiration warnings

### 3. Information Disclosure
- Exposed sensitive files (.git, .env, config files)
- Directory listing
- robots.txt analysis
- Backup file exposure

### 4. Cookie Security
- Secure flag
- HttpOnly flag
- SameSite attribute

### 5. XSS Detection
- Inline JavaScript detection
- URL parameter analysis

## ⚠️ Ethical Use & Legal Disclaimer

**IMPORTANT:** SecureCheck is designed for testing YOUR OWN websites or websites where you have EXPLICIT PERMISSION to perform security testing.

- ✅ Use on your own projects
- ✅ Use with written authorization
- ✅ Use in development/staging environments
- ❌ DO NOT use on sites without permission
- ❌ DO NOT use for malicious purposes

Unauthorized security testing may be illegal in your jurisdiction. Always obtain proper authorization before scanning any website.

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-check`)
3. Commit your changes (`git commit -am 'Add new security check'`)
4. Push to the branch (`git push origin feature/new-check`)
5. Create a Pull Request

### Adding New Modules

New security checks can be added as methods to the `SecureCheck` class:

```javascript
async checkNewVulnerability() {
  this.log('Checking for new vulnerability...');
  try {
    // Your check logic here
    if (vulnerabilityFound) {
      this.addVulnerability(
        'high',                    // severity: critical, high, medium, low, info
        'Category Name',           // category
        'Vulnerability Title',     // title
        'Description of issue',    // description
        'How to fix it'           // recommendation
      );
    }
  } catch (error) {
    this.log(`Error: ${error.message}`);
  }
}
```

Then add it to the `scan()` method:

```javascript
async scan() {
  // ... existing checks
  await this.checkNewVulnerability();
  // ...
}
```

## 📋 Roadmap

### v1.1 (Next Release)
- [ ] SQL injection detection
- [ ] CORS misconfiguration checks
- [ ] Subdomain enumeration
- [ ] HTML report generation

### v2.0 (Future)
- [ ] Authenticated scanning
- [ ] API endpoint testing
- [ ] OWASP Top 10 full coverage
- [ ] Integration with CI/CD pipelines
- [ ] Web dashboard

## 📝 License

MIT License - see LICENSE file for details

## 👥 Authors

- **Ashish Sharda** - Creator & Lead Developer - [@ashishjsharda](https://github.com/ashishjsharda)

## 🙏 Acknowledgments

- Inspired by OWASP guidelines
- Built with security best practices in mind
- Thanks to the open-source security community

## 📞 Support

- Report bugs: [GitHub Issues](https://github.com/ashishjsharda/securecheck/issues)
- Feature requests: [GitHub Discussions](https://github.com/ashishjsharda/securecheck/discussions)
- Security concerns: ashishjsharda@gmail.com

---

**⭐ If you find SecureCheck useful, please star the repository!**

Made with ❤️ by [Ashish Sharda](https://github.com/ashishjsharda)