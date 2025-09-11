# MCP Code Analysis & Quality Server

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)

> **Note**: This project was recently completed and has not undergone extensive testing. Use with caution and report any issues you encounter.

**Developed by**: Chris Bunting

A suite of MCP (Model Context Protocol) servers providing code analysis, dependency management, and complexity analysis capabilities.

## Overview

This project provides three MCP servers that deliver comprehensive code quality analysis:

- **Static Analysis Server**: Code quality and security analysis
- **Dependency Analysis Server**: Dependency management and analysis  
- **Complexity Analyzer Server**: Code complexity assessment

## Features

### Static Analysis Server
- Code quality analysis
- Security vulnerability detection
- Best practices validation
- Multi-language support (JavaScript, TypeScript, Python, Java, C++, Go, Rust)

### Dependency Analysis Server
- Dependency analysis and management
- Package compatibility checking
- Security vulnerability scanning
- Version resolution and conflict detection

### Complexity Analyzer Server
- Code complexity measurement
- Maintainability assessment
- Code structure analysis
- AST-based processing

## Quick Start

### Prerequisites

- Node.js 18.0 or higher
- npm 8.0 or higher

### Installation

Install the MCP Code Analysis servers globally:

```bash
npm install -g mcp-code-analysis-server
```

Or install individual servers:

```bash
npm install -g @mcp-code-analysis/static-analysis-server
npm install -g @mcp-code-analysis/dependency-analysis-server
npm install -g @mcp-code-analysis/complexity-analyzer-server
```

### MCP Configuration

After installation, add the following to your MCP client's configuration file (usually `mcp.json` or similar):

```json
{
  "mcpServers": {
    "static-analysis-server": {
      "command": "npx",
      "args": ["-y", "@mcp-code-analysis/static-analysis-server", "mcp-static-analysis-server"],
      "env": {
        "NODE_ENV": "production"
      }
    },
    "dependency-analysis-server": {
      "command": "npx",
      "args": ["-y", "@mcp-code-analysis/dependency-analysis-server", "mcp-dependency-analysis-server"],
      "env": {
        "NODE_ENV": "production"
      }
    },
    "complexity-analyzer-server": {
      "command": "npx",
      "args": ["-y", "@mcp-code-analysis/complexity-analyzer-server", "mcp-complexity-analyzer-server"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

**Note**: The `-y` flag tells npx to automatically install the package if it's not already available, enabling true "auto-installation" functionality.

### Usage

Once installed and configured, the MCP servers will be automatically available in your MCP client. Each server provides specific tools:

- **Static Analysis Server**: Code quality analysis, security checks, best practices validation
- **Dependency Analysis Server**: Package dependency analysis, compatibility checking, security scanning
- **Complexity Analyzer Server**: Code complexity measurement, maintainability assessment

## Publishing

To publish the package to npm:

```bash
# Build all packages
npm run build

# Publish to npm (make sure you're logged in)
npm publish --workspaces
```

Or publish individual packages:

```bash
cd packages/static-analysis-server
npm publish

cd ../dependency-analysis-server
npm publish

cd ../complexity-analyzer-server
npm publish
```

## Project Structure

```
mcp-code-analyzer/
├── packages/
│   ├── static-analysis-server/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── dependency-analysis-server/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── complexity-analyzer-server/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── combined-reporting/
│   │   └── src/
│   ├── context-aware-analysis/
│   │   └── src/
│   ├── intelligent-prioritizer/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── knowledge-base/
│   │   └── src/
│   ├── progressive-disclosure/
│   │   └── src/
│   ├── quality-dashboard/
│   │   └── src/
│   ├── shared-cache/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── shared-communication/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── shared-config/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── shared-logger/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── shared-plugins/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── shared-types/
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── team-preference-learning/
│       └── src/
├── docker/
│   ├── complexity-analyzer.Dockerfile
│   ├── dependency-analysis.Dockerfile
│   └── static-analysis.Dockerfile
├── docker-compose.yml
├── .gitignore
├── package.json
├── tsconfig.json
├── mcp.json
└── README.md
```

## Development

### Available Scripts

```bash
# Build all packages
npm run build

# Run all tests
npm run test

# Run linting
npm run lint

# Type checking
npm run type-check

# Development mode
npm run dev

# Clean build artifacts
npm run clean
```

### Testing

Run all tests:
```bash
npm test
```

### Code Quality

This project uses several tools to maintain code quality:

- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting
- **Jest**: Unit testing
- **TypeScript**: Type checking

## Docker

Build and run with Docker:

```bash
# Build images
docker build -t mcp-code-analysis/static-analysis-server -f docker/static-analysis.Dockerfile .
docker build -t mcp-code-analysis/dependency-analysis-server -f docker/dependency-analysis.Dockerfile .
docker build -t mcp-code-analysis/complexity-analyzer-server -f docker/complexity-analyzer.Dockerfile .

# Run containers
docker run mcp-code-analysis/static-analysis-server
docker run mcp-code-analysis/dependency-analysis-server
docker run mcp-code-analysis/complexity-analyzer-server
```

## Release Process

### Automated Release Scripts

This project includes automated release scripts for both Unix/Linux and Windows environments:

#### For Unix/Linux/macOS:
```bash
# Full release (build, test, publish)
./release.sh

# Dry run (test without publishing)
./release.sh --dry-run

# Skip tests
./release.sh --skip-tests
```

#### For Windows (PowerShell):
```powershell
# Full release (build, test, publish)
.\release.ps1

# Dry run (test without publishing)
.\release.ps1 -DryRun

# Skip tests
.\release.ps1 -SkipTests
```

#### Using npm scripts:
```bash
# Unix/Linux release
npm run release:powershell

# Windows PowerShell release
npm run release:powershell

# Dry run
npm run release:dry-run
```

### Release Checklist

Before running the release script, ensure:

1. ✅ All tests pass (`npm test`)
2. ✅ Build succeeds (`npm run build`)
3. ✅ Linting passes (`npm run lint`)
4. ✅ Authenticated with npm (`npm login`)
5. ✅ Version updated in `package.json`
6. ✅ Changelog updated (`CHANGELOG.md`)
7. ✅ Documentation updated (`README.md`)

### Post-Release Steps

After successful release:

1. Create Git tag: `git tag v1.0.1 && git push origin v1.0.1`
2. Create GitHub release with changelog
3. Update any dependent documentation
4. Announce the release

## Release Notes

### Version 1.0.1 (2025-09-10)

**🎉 Initial Production Release**

This is the first production-ready release of the MCP Code Analysis & Quality Server, providing comprehensive code analysis capabilities through three integrated MCP servers.

#### What's New
- **Static Analysis Server**: Multi-language code quality and security analysis
- **Dependency Analysis Server**: Complete dependency management and security scanning
- **Complexity Analyzer Server**: Advanced code complexity assessment
- **Intelligent Prioritizer**: Smart issue prioritization with team learning
- **Shared Infrastructure**: Robust caching, communication, and configuration systems

#### Key Features
- ✅ Full TypeScript implementation with strict typing
- ✅ Multi-language support (JavaScript, TypeScript, Python, Java, C++, Go, Rust)
- ✅ Docker containerization for all servers
- ✅ MCP Protocol compliance
- ✅ Comprehensive testing framework setup
- ✅ ESLint configuration with auto-fix capabilities

#### Known Items
- Some ESLint warnings remain (to be addressed in future patches)
- Test coverage to be expanded in upcoming releases
- Documentation examples to be enhanced

#### Installation
```bash
npm install -g mcp-code-analysis-server
# or
npm install -g @mcp-code-analysis/static-analysis-server
npm install -g @mcp-code-analysis/dependency-analysis-server
npm install -g @mcp-code-analysis/complexity-analyzer-server
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) for the underlying protocol
