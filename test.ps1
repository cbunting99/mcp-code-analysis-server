# Simple test script
param(
    [switch]$DryRun
)

Write-Host "Testing PowerShell script..." -ForegroundColor Green

if ($DryRun) {
    Write-Host "Dry run mode enabled" -ForegroundColor Yellow
}

Write-Host "Script completed successfully!" -ForegroundColor Green
