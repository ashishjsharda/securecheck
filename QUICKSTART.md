# 🚀 SecureCheck Quick Start Guide

Get up and running with SecureCheck in 5 minutes!

## Step 1: Installation

### Option A: From NPM (Coming Soon)
```bash
npm install -g securecheck
```

### Option B: From Source (Current)
```bash
# Clone the repository
git clone https://github.com/ashishjsharda/securecheck.git
cd securecheck

# No dependencies needed! Ready to use.
```

## Step 2: Run Your First Scan

```bash
node securecheck.js https://example.com
```

That's it! You'll see a security report in seconds.

## Step 3: Understand the Output

```
🔒 SecureCheck v1.0 - Starting security scan of https://example.com

✅ Scan completed in 1.84s

═══════════════════════════════════════════════════════
                    SCAN SUMMARY                       
═══════════════════════════════════════════════════════
🔴 Critical: 0    ← Immediate action required
🟠 High:     2    ← Should be fixed soon
🟡 Medium:   4    ← Fix when possible
🔵 Low:      3    ← Minor improvements
ℹ️  Info:     2    ← Good to know
═══════════════════════════════════════════════════════
```

### Severity Levels Explained

- **🔴 Critical** - Severe vulnerabilities that could lead to immediate compromise
- **🟠 High** - Significant security issues that should be addressed quickly
- **🟡 Medium** - Important security improvements
- **🔵 Low** - Minor security enhancements
- **ℹ️ Info** - Informational findings and best practices

## Common Use Cases

### 1. Scan Your Website
```bash
node securecheck.js https://yourdomain.com
```

### 2. Scan with Detailed Logs
```bash
node securecheck.js https://yourdomain.com --verbose
```

### 3. Export Results to JSON
```bash
node securecheck.js https://yourdomain.com --json > results.json
```

### 4. Use in a Script
```javascript
const SecureCheck = require('./securecheck');

(async () => {
  const scanner = new SecureCheck('https://yourdomain.com');
  const results = await scanner.scan();
  
  if (results.summary.critical > 0) {
    console.log('⚠️ Critical issues found!');
    process.exit(1);
  }
})();
```

## Next Steps

### Fix Common Issues

**Missing HTTPS?**
```bash
# Get a free SSL certificate from Let's Encrypt
sudo certbot --nginx -d yourdomain.com
```

**Missing Security Headers?**

For **Nginx**, add to your config:
```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Content-Security-Policy "default-src 'self'" always;
```

For **Apache**, add to `.htaccess`:
```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set X-Content-Type-Options "nosniff"
Header always set Content-Security-Policy "default-src 'self'"
```

For **Express.js** (Node.js):
```javascript
const helmet = require('helmet');
app.use(helmet());
```

### Integrate with CI/CD

**GitHub Actions:**
```yaml
- name: Security Scan
  run: |
    npm install -g securecheck
    securecheck https://your-staging-site.com
```

**GitLab CI:**
```yaml
security_scan:
  script:
    - npm install -g securecheck
    - securecheck https://your-staging-site.com
```

### Schedule Regular Scans

**Cron job (Linux/Mac):**
```bash
# Edit crontab
crontab -e

# Add this line to scan daily at 2 AM
0 2 * * * cd /path/to/securecheck && node securecheck.js https://yourdomain.com --json > /var/log/securecheck.json
```

**Windows Task Scheduler:**
1. Open Task Scheduler
2. Create Basic Task
3. Set trigger (e.g., daily)
4. Action: Start a program
5. Program: `node`
6. Arguments: `securecheck.js https://yourdomain.com`

## Troubleshooting

### "Cannot find module" error
```bash
# Make sure you're in the right directory
cd /path/to/securecheck
node securecheck.js https://example.com
```

### "Request timeout" error
```bash
# Increase timeout (in milliseconds)
node securecheck.js https://slow-site.com --timeout 30000
```

### "Permission denied" error
```bash
# Make the file executable (Linux/Mac)
chmod +x securecheck.js
```

## Tips for Best Results

1. **Test in Staging First** - Always test on staging/development environments before production
2. **Schedule Regular Scans** - Security is ongoing, not one-time
3. **Act on Critical Issues** - Don't ignore red flags
4. **Keep Updated** - Pull latest changes regularly
5. **Combine Tools** - Use SecureCheck alongside other security tools

## Getting Help

- 📖 **Full Documentation**: [README.md](https://github.com/ashishjsharda/securecheck#readme)
- 🐛 **Report Issues**: [GitHub Issues](https://github.com/ashishjsharda/securecheck/issues)
- 💬 **Ask Questions**: [GitHub Discussions](https://github.com/ashishjsharda/securecheck/discussions)
- 🤝 **Contribute**: [CONTRIBUTING.md](https://github.com/ashishjsharda/securecheck/blob/main/CONTRIBUTING.md)

## What's Next?

Now that you've run your first scan:

1. ✅ Review all findings
2. ✅ Fix critical and high severity issues
3. ✅ Integrate into your CI/CD pipeline
4. ✅ Schedule regular scans
5. ✅ Share with your team
6. ✅ Star the repo on GitHub!

---

**Ready to make the web more secure? Let's go! 🔒**