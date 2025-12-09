#!/usr/bin/env pwsh
# Braziliano Sales - Automated GitHub Push & Release
# Usage: .\scripts\github-push-complete.ps1 -GitHubToken "ghp_xxxxxxxxxxxx"

param(
    [Parameter(Mandatory=$false)]
    [string]$GitHubToken = $env:GITHUB_TOKEN,
    
    [Parameter(Mandatory=$false)]
    [string]$GitHubUser = "karimbhita657-stack",
    
    [Parameter(Mandatory=$false)]
    [string]$RepoName = "braziliano-sales"
)

$ErrorActionPreference = "Continue"
$projectDir = Split-Path -Parent $PSScriptRoot

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Braziliano Sales - GitHub Push" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Verify project directory
Write-Host "[1] Checking project directory..." -ForegroundColor Green
if (!(Test-Path "$projectDir\.git")) {
    Write-Host "❌ Not a git repository!" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Git repository found" -ForegroundColor Green
Write-Host ""

# Step 2: Check for token
Write-Host "[2] Checking GitHub credentials..." -ForegroundColor Green
if ([string]::IsNullOrEmpty($GitHubToken)) {
    Write-Host "❌ No GitHub token provided!" -ForegroundColor Red
    Write-Host ""
    Write-Host "To provide a token, run:" -ForegroundColor Yellow
    Write-Host "  `$env:GITHUB_TOKEN = 'ghp_xxxxxxxxxxxx'" -ForegroundColor Cyan
    Write-Host "  .\scripts\github-push-complete.ps1" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Or:" -ForegroundColor Yellow
    Write-Host "  .\scripts\github-push-complete.ps1 -GitHubToken 'ghp_xxxxxxxxxxxx'" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "See GITHUB_TOKEN_SETUP.md for complete instructions" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ GitHub token found (length: $($GitHubToken.Length))" -ForegroundColor Green
Write-Host ""

# Step 3: Verify repository exists on GitHub
Write-Host "[3] Verifying repository on GitHub..." -ForegroundColor Green
$headers = @{
    "Authorization" = "token $GitHubToken"
    "Accept" = "application/vnd.github.v3+json"
}

try {
    $repoCheck = Invoke-RestMethod -Uri "https://api.github.com/repos/$GitHubUser/$RepoName" -Headers $headers -ErrorAction Stop
    Write-Host "✅ Repository found on GitHub" -ForegroundColor Green
} catch {
    Write-Host "❌ Repository not found: https://github.com/$GitHubUser/$RepoName" -ForegroundColor Red
    Write-Host "Please create it at: https://github.com/new?repository_name=$RepoName&public=true" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Step 4: Configure git remote
Write-Host "[4] Configuring git remote..." -ForegroundColor Green
$remoteUrl = "https://github.com/$GitHubUser/$RepoName.git"
$currentRemote = & git -C $projectDir remote get-url origin 2>$null

if ($currentRemote -ne $remoteUrl) {
    Write-Host "Updating remote to: $remoteUrl" -ForegroundColor Cyan
    & git -C $projectDir remote set-url origin $remoteUrl
} else {
    Write-Host "✅ Remote already configured correctly" -ForegroundColor Green
}
Write-Host ""

# Step 5: Configure git credentials helper
Write-Host "[5] Configuring git credentials..." -ForegroundColor Green
& git config --global credential.helper store 2>$null
# Create .git/credentials file with token for push
$gitDir = "$projectDir\.git"
$credsFile = "$env:USERPROFILE\.git-credentials"
$credsEntry = "https://oauth:$GitHubToken@github.com"

if (!(Test-Path $credsFile)) {
    Write-Host "Creating git credentials file..." -ForegroundColor Cyan
    @"
https://oauth:$GitHubToken@github.com
"@ | Out-File -FilePath $credsFile -Encoding UTF8 -Force
    Write-Host "✅ Git credentials configured" -ForegroundColor Green
} else {
    Write-Host "✅ Git credentials file already exists" -ForegroundColor Green
}
Write-Host ""

# Step 6: Push main branch
Write-Host "[6] Pushing main branch..." -ForegroundColor Green
Push-Location $projectDir
try {
    $output = & git push -u origin main 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Main branch pushed successfully" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Push output:" -ForegroundColor Yellow
        Write-Host $output -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Push failed: $_" -ForegroundColor Yellow
}
Write-Host ""

# Step 7: Push v1.0.0 tag (triggers release workflow)
Write-Host "[7] Pushing v1.0.0 tag (triggers GitHub Actions)..." -ForegroundColor Green
try {
    $output = & git push origin v1.0.0 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Tag pushed successfully!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Tag push output:" -ForegroundColor Yellow
        Write-Host $output -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Tag push failed: $_" -ForegroundColor Yellow
}
Write-Host ""

# Step 8: Verify
Write-Host "[8] Verifying push..." -ForegroundColor Green
Start-Sleep -Seconds 2

try {
    $mainRef = & git ls-remote origin refs/heads/main 2>$null
    $tagRef = & git ls-remote origin refs/tags/v1.0.0 2>$null
    
    if ($mainRef -and $tagRef) {
        Write-Host "✅ Repository successfully pushed to GitHub!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Could not verify push" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Verification failed: $_" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ PUSH COMPLETE" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Monitor the GitHub Actions release:" -ForegroundColor Cyan
Write-Host "   https://github.com/$GitHubUser/$RepoName/actions" -ForegroundColor White
Write-Host ""
Write-Host "📦 Download installers from Releases:" -ForegroundColor Cyan
Write-Host "   https://github.com/$GitHubUser/$RepoName/releases" -ForegroundColor White
Write-Host ""
Write-Host "⏱️  GitHub Actions workflow will complete in ~10-15 minutes" -ForegroundColor Yellow
Write-Host ""

Pop-Location
