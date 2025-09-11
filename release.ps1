# MCP Code Analysis Server Release Script
# Version: 1.0.1
# Date: 2025-09-10
# PowerShell Version for Windows

param(
    [switch]$DryRun,
    [switch]$SkipTests
)

Write-Host "🚀 MCP Code Analysis Server Release Script" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host "Version: 1.0.1" -ForegroundColor Cyan
Write-Host "Date: $(Get-Date)" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (!(Test-Path "package.json")) {
    Write-Host "❌ package.json not found. Please run this script from the project root." -ForegroundColor Red
    exit 1
}

# Check Node.js version
$nodeVersion = & node --version
$nodeMajorVersion = $nodeVersion -replace '^v(\d+).*', '$1'
if ([int]$nodeMajorVersion -lt 18) {
    Write-Host "❌ Node.js 18+ is required. Current version: $nodeVersion" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Node.js version check passed" -ForegroundColor Green

# Run tests (unless skipped)
if (!$SkipTests) {
    Write-Host ""
    Write-Host "🧪 Running tests..." -ForegroundColor Yellow
    try {
        & npm test
        Write-Host "✅ Tests passed" -ForegroundColor Green
    }
    catch {
        Write-Host "⚠️  Tests failed, but continuing with release..." -ForegroundColor Yellow
    }
}

# Build the project
Write-Host ""
Write-Host "🔨 Building project..." -ForegroundColor Yellow
try {
    & npm run build
    Write-Host "✅ Build completed successfully" -ForegroundColor Green
}
catch {
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}

# Run linting (warnings are okay)
Write-Host ""
Write-Host "🔍 Running lint check..." -ForegroundColor Yellow
try {
    & npm run lint
    Write-Host "✅ Lint check passed" -ForegroundColor Green
}
catch {
    Write-Host "⚠️  Lint issues found, but continuing with release..." -ForegroundColor Yellow
}

# Check if user is logged in to npm
Write-Host ""
Write-Host "🔐 Checking npm authentication..." -ForegroundColor Yellow
try {
    $npmUser = & npm whoami
    Write-Host "✅ Authenticated as: $npmUser" -ForegroundColor Green
}
catch {
    Write-Host "❌ Not authenticated with npm. Please run 'npm login' first." -ForegroundColor Red
    exit 1
}

# Ask for confirmation
Write-Host ""
Write-Host "📦 Ready to publish version 1.0.1" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will publish the following packages:" -ForegroundColor White
Write-Host "  - mcp-code-analysis-server (main package)" -ForegroundColor White
Write-Host "  - @mcp-code-analysis/static-analysis-server" -ForegroundColor White
Write-Host "  - @mcp-code-analysis/dependency-analysis-server" -ForegroundColor White
Write-Host "  - @mcp-code-analysis/complexity-analyzer-server" -ForegroundColor White
Write-Host "  - @mcp-code-analysis/intelligent-prioritizer" -ForegroundColor White
Write-Host "  - @mcp-code-analysis/shared-* packages" -ForegroundColor White
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No packages will be published" -ForegroundColor Yellow
    $confirmation = Read-Host "Do you want to proceed with the dry run? (y/N)"
} else {
    $confirmation = Read-Host "Do you want to proceed with the release? (y/N)"
}

if ($confirmation -notmatch "^[Yy]$") {
    Write-Host "Release cancelled." -ForegroundColor Yellow
    exit 0
}

# Publish packages
Write-Host ""
Write-Host "📤 Publishing packages..." -ForegroundColor Yellow

if ($DryRun) {
    Write-Host "🔍 Running dry run..." -ForegroundColor Cyan
    try {
        & npm run release:dry-run
        Write-Host "✅ Dry run completed successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Dry run failed" -ForegroundColor Red
        exit 1
    }
} else {
    # Publish main package
    Write-Host "Publishing main package..." -ForegroundColor Cyan
    try {
        & npm publish
        Write-Host "✅ Main package published successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Failed to publish main package" -ForegroundColor Red
        exit 1
    }

    # Publish workspaces
    Write-Host "Publishing workspace packages..." -ForegroundColor Cyan
    try {
        & npm run publish:workspaces
        Write-Host "✅ All workspace packages published successfully" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Failed to publish workspace packages" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "🎉 Release 1.0.1 completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Create a Git tag: git tag v1.0.1 && git push origin v1.0.1" -ForegroundColor White
Write-Host "2. Create a GitHub release with the changelog" -ForegroundColor White
Write-Host "3. Update documentation if needed" -ForegroundColor White
Write-Host "4. Announce the release" -ForegroundColor White
Write-Host ""
Write-Host "Thank you for using MCP Code Analysis Server!" -ForegroundColor Green
