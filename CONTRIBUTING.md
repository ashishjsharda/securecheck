# Contributing to SecureCheck

First off, thank you for considering contributing to SecureCheck! 🎉

## Code of Conduct

This project adheres to ethical security practices. By participating, you are expected to uphold responsible disclosure and ethical testing standards.

## How Can I Contribute?

### 🐛 Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title** and description
- **Steps to reproduce** the behavior
- **Expected behavior** vs actual behavior
- **Environment details** (OS, Node.js version)
- **Sample code** or test URLs (if applicable)

### 💡 Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- Use a clear and descriptive title
- Provide detailed description of the proposed functionality
- Explain why this enhancement would be useful
- List any similar features in other tools

### 🔧 Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Add tests** if you've added code that should be tested
3. **Update documentation** if you've changed functionality
4. **Follow the coding style** used throughout the project
5. **Write clear commit messages**

## Development Process

### Setting Up Development Environment

```bash
# Clone your fork
git clone https://github.com/ashishjsharda/securecheck.git
cd securecheck

# Add upstream remote
git remote add upstream https://github.com/ashishjsharda/securecheck.git

# Create a branch
git checkout -b feature/amazing-feature

# Make your changes
# Test your changes
node securecheck.js https://example.com --verbose

# Commit and push
git add .
git commit -m "Add amazing feature"
git push origin feature/amazing-feature
```

### Adding New Security Checks

New modules should follow this pattern:

```javascript
async checkYourFeature() {
  this.log('Checking your feature...');
  try {
    // 1. Make request or perform check
    const response = await this.makeRequest('/');
    
    // 2. Analyze response
    if (vulnerabilityDetected) {
      // 3. Report vulnerability
      this.addVulnerability(
        'severity',      // critical|high|medium|low|info
        'Category',      // Logical grouping
        'Title',         // Short description
        'Description',   // What the issue is
        'Recommendation' // How to fix it
      );
    }
  } catch (error) {
    this.log(`Error: ${error.message}`);
  }
}
```

### Code Style Guidelines

- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions focused and concise
- Use async/await for asynchronous operations
- Handle errors gracefully
- Log progress in verbose mode

### Testing Your Changes

Before submitting:

```bash
# Test against multiple sites
node securecheck.js https://example.com
node securecheck.js https://github.com
node securecheck.js http://testphp.vulnweb.com

# Test JSON output
node securecheck.js https://example.com --json

# Test verbose mode
node securecheck.js https://example.com --verbose
```

## Module Ideas We'd Love to See

### High Priority
- SQL injection detection (parameterized testing)
- CORS misconfiguration checks
- Subdomain enumeration
- SSRF vulnerability detection
- Authentication bypass testing

### Medium Priority
- Directory traversal detection
- Command injection checks
- XXE vulnerability scanning
- Rate limiting detection
- CSRF token validation

### Nice to Have
- GraphQL security testing
- API endpoint discovery
- WebSocket security checks
- JWT token analysis
- OAuth misconfiguration detection

## Commit Message Format

Use clear, descriptive commit messages:

```
feat: Add SQL injection detection module
fix: Correct SSL certificate expiry calculation
docs: Update README with new examples
refactor: Improve error handling in header checks
test: Add test cases for cookie security checks
style: Format code according to standards
perf: Optimize HTTP request handling
```

## Documentation

When adding features, please update:

- **README.md** - Add to feature list and usage examples
- **Inline comments** - Explain complex logic
- **JSDoc comments** - For public methods (optional but appreciated)

## Security Considerations

This is a security tool, so we take security seriously:

### Do's ✅
- Test only with permission
- Rate limit requests to avoid DoS
- Handle sensitive data carefully
- Follow responsible disclosure practices
- Validate all inputs
- Use secure coding practices

### Don'ts ❌
- Don't include active exploitation code
- Don't add brute force attacks
- Don't add destructive tests
- Don't hardcode credentials or tokens
- Don't ignore rate limiting
- Don't bypass security controls

## Priority Areas for Contribution

We especially welcome contributions in these areas:

1. **New Security Modules** - Add more vulnerability checks
2. **Performance Optimization** - Make scans faster
3. **Better Reporting** - HTML reports, dashboards, charts
4. **CI/CD Integration** - GitHub Actions, GitLab CI examples
5. **Documentation** - Tutorials, guides, videos
6. **Test Coverage** - Unit tests, integration tests
7. **Cross-platform Support** - Windows, Linux, macOS testing

## Questions?

Feel free to:
- Open an issue for discussion
- Join our community discussions
- Reach out to maintainers

## Recognition

Contributors will be:
- Listed in README.md
- Credited in release notes
- Given a shoutout on social media (if desired)

---

Thank you for helping make the web more secure! 🔒