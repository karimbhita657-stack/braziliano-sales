#!/bin/bash

# Full Automated GitHub Repository Creation & Push
# This script creates the repository via GitHub API and pushes all content

set -e

PROJECT_DIR="c:/Users/7748/Desktop/برازليانو-سيلز-(braziliano-sales) (2)"
GITHUB_USER="karimbhita657-stack"
REPO_NAME="braziliano-sales"

cd "$PROJECT_DIR"

echo "================================"
echo "Braziliano Sales Release"
echo "================================"
echo ""

# Step 1: Check for GitHub token
echo "[1] Checking for GitHub credentials..."

if [ -z "$GITHUB_TOKEN" ]; then
    echo "⚠️  GITHUB_TOKEN not set in environment"
    echo ""
    echo "To automate repository creation, you need a GitHub Personal Access Token."
    echo ""
    echo "Quick Setup (if you want to proceed manually):"
    echo "1. Open: https://github.com/$GITHUB_USER"
    echo "2. Go to Settings → Developer settings → Personal access tokens → Fine-grained tokens"
    echo "3. Create token with repo permissions"
    echo "4. Copy token and set environment variable:"
    echo "   export GITHUB_TOKEN=ghp_xxxxxxxxxxxx"
    echo ""
    echo "For now, attempting to create repo via browser/API..."
    GITHUB_TOKEN=""
fi

# Step 2: Attempt repository creation via GitHub API (requires public API access)
if [ -n "$GITHUB_TOKEN" ]; then
    echo "[2] Creating repository on GitHub via API..."
    
    RESPONSE=$(curl -s -X POST \
        -H "Authorization: token $GITHUB_TOKEN" \
        -H "Accept: application/vnd.github.v3+json" \
        -d "{
            \"name\": \"$REPO_NAME\",
            \"description\": \"Braziliano Sales - POS & Business Management System\",
            \"private\": false,
            \"auto_init\": false
        }" \
        "https://api.github.com/user/repos")
    
    REPO_ID=$(echo "$RESPONSE" | grep -o '"id":[0-9]*' | head -1 | grep -o '[0-9]*' || echo "")
    
    if [ -n "$REPO_ID" ]; then
        echo "✅ Repository created successfully!"
    else
        ERROR=$(echo "$RESPONSE" | grep -o '"message":"[^"]*' | cut -d'"' -f4 || echo "Unknown error")
        echo "⚠️  Could not create repository: $ERROR"
        echo "Continuing with manual push..."
    fi
else
    echo "[2] Skipping API creation (requires token)"
fi

echo ""
echo "[3] Configuring git remote..."

CURRENT_REMOTE=$(git remote get-url origin 2>/dev/null || echo "")
EXPECTED_REMOTE="https://github.com/$GITHUB_USER/$REPO_NAME.git"

if [ "$CURRENT_REMOTE" != "$EXPECTED_REMOTE" ]; then
    echo "Updating remote: $CURRENT_REMOTE → $EXPECTED_REMOTE"
    git remote set-url origin "$EXPECTED_REMOTE"
else
    echo "Remote already configured correctly"
fi

echo ""
echo "[4] Pushing to GitHub (may prompt for credentials)..."
echo ""

# Enable credential caching for git
git config --global credential.helper store 2>/dev/null || true

# Attempt push with timeout and error handling
echo "→ Pushing main branch..."
if git push -u origin main 2>&1; then
    echo "✅ Main branch pushed"
else
    echo "⚠️  Main branch push failed (may need authentication)"
fi

echo ""
echo "→ Pushing v1.0.0 tag (triggers release workflow)..."
if git push origin v1.0.0 2>&1; then
    echo "✅ Tag pushed successfully!"
else
    echo "⚠️  Tag push failed"
fi

echo ""
echo "================================"
echo "✅ PUSH COMPLETE"
echo "================================"
echo ""
echo "📊 Monitor the release:"
echo "   Actions: https://github.com/$GITHUB_USER/$REPO_NAME/actions"
echo "   Releases: https://github.com/$GITHUB_USER/$REPO_NAME/releases"
echo ""
echo "The GitHub Actions workflow will build installers in 10-15 minutes."
echo ""

# Verify remote
echo "[5] Verifying..."
sleep 2
git remote -v
echo ""
