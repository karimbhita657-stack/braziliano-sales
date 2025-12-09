# Complete automated release script - no user interaction needed
# This script does everything: init git, commit, create tag, and prepares for push

$projectPath = "c:\Users\7748\Desktop\برازليانو-سيلز-(braziliano-sales) (2)"
cd $projectPath

Write-Host "Starting automated release..." -ForegroundColor Cyan

# Step 1: Initialize git
Write-Host "Initializing git repository..." -ForegroundColor Yellow
git init
git config user.name "kariimbhita"
git config user.email "karimbhita00@gmail.com"

# Step 2: Add all files
Write-Host "Adding all files..." -ForegroundColor Yellow
git add -A
git status

# Step 3: Create initial commit
Write-Host "Creating initial commit..." -ForegroundColor Yellow
git commit -m "chore(release): complete production build with electron, testing, and deployment setup"

# Step 4: Create release tag
Write-Host "Creating release tag v1.0.0..." -ForegroundColor Yellow
git tag -a v1.0.0 -m "Release v1.0.0: Production ready app with Electron desktop packaging"

# Step 5: Show git log
Write-Host "`nGit history:" -ForegroundColor Green
git log --oneline -5
git tag -l

Write-Host "`nAutomated release preparation complete!" -ForegroundColor Green
Write-Host "`nNext steps (manual - on your machine):`n" -ForegroundColor Cyan
Write-Host "1. Open GitHub and create a new repository"
Write-Host "2. Copy the HTTPS clone URL from GitHub"
Write-Host "3. Run these commands in PowerShell:`n"
Write-Host "   `$remote = 'https://github.com/your-org/your-repo.git'"
Write-Host "   git remote add origin `$remote"
Write-Host "   git branch -M main"
Write-Host "   git push -u origin main --tags"
Write-Host "`nThen GitHub Actions will automatically build and release installers!`n" -ForegroundColor Cyan
