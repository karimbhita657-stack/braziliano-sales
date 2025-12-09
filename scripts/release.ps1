<#
PowerShell release helper for braziliano-sales
Usage (run in project root):
  pwsh ./scripts/release.ps1 -RemoteUrl "https://github.com/you/repo.git" -Push

This script will:
 - check for git
 - init repo if missing
 - create branch `release/build`
 - commit current changes
 - push branch to remote (if provided)
 - (optional) create a GitHub PR using `gh` if available
 - (optional) upload `production-build.zip` to S3 if AWS CLI env vars set
#>
param(
    [string]$RemoteUrl = $env:RELEASE_REMOTE_URL,
    [switch]$Push,
    [switch]$CreatePR,
    [string]$S3Bucket = $env:RELEASE_S3_BUCKET
)

function Abort($msg){ Write-Host $msg -ForegroundColor Red; exit 1 }

# Check git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Abort "git is not installed or not in PATH. Please install Git and re-run this script."
}

# Ensure on project root
$repoRoot = Resolve-Path .
Write-Host "Repo root: $repoRoot"

# Init git if necessary
if (-not (Test-Path .git)) {
    git init
    Write-Host "Initialized empty git repository"
}

# Create branch
$branch = "release/build"
try {
    git checkout -B $branch
} catch {
    Write-Host "Failed to create/checkout branch $branch" -ForegroundColor Yellow
}

# Add files and commit
git add -A
$hasChanges = (git status --porcelain)
if ($hasChanges) {
    git commit -m "chore(release): production build and assets"
    Write-Host "Committed changes"
} else {
    Write-Host "No changes to commit"
}

if ($Push) {
    if (-not $RemoteUrl) {
        Abort "No remote URL provided. Set -RemoteUrl or RELEASE_REMOTE_URL env var."
    }
    # Add remote if missing
    $existing = git remote
    if (-not $existing) { git remote add origin $RemoteUrl }
    git push -u origin $branch
    Write-Host "Pushed branch $branch to remote"
    if ($CreatePR) {
        if (Get-Command gh -ErrorAction SilentlyContinue) {
            gh pr create --base main --head $branch --title "Release: production build" --body "Automated release build"
            Write-Host "Pull request created via gh"
        } else {
            Write-Host "GitHub CLI 'gh' not found; please create a PR manually on GitHub"
        }
    }
}

# Optional: upload production-build.zip to S3
$zipPath = Join-Path $repoRoot "production-build.zip"
if (Test-Path $zipPath -and $S3Bucket) {
    if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
        Write-Host "AWS CLI not found. Install and configure AWS CLI to upload to S3." -ForegroundColor Yellow
    } else {
        aws s3 cp $zipPath "s3://$S3Bucket/production-build.zip"
        Write-Host "Uploaded production-build.zip to s3://$S3Bucket/production-build.zip"
    }
} elseif (Test-Path $zipPath) {
    Write-Host "production-build.zip found at $zipPath. To upload, set RELEASE_S3_BUCKET env var or pass -S3Bucket" -ForegroundColor Cyan
} else {
    Write-Host "production-build.zip not found. Build output may be missing." -ForegroundColor Yellow
}

Write-Host "Release helper finished." -ForegroundColor Green
