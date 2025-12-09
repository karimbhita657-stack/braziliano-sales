#!/bin/bash

# GitHub Repository Setup and Push Script
# This script creates the repository and pushes all commits and tags to GitHub

set -e

PROJECT_DIR="c:/Users/7748/Desktop/برازليانو-سيلز-(braziliano-sales) (2)"
GITHUB_USER="karimbhita657-stack"
REPO_NAME="braziliano-sales"
GITHUB_TOKEN="${GITHUB_TOKEN:-}" # Use environment variable if set

cd "$PROJECT_DIR"

echo "================================"
echo "Braziliano Sales - GitHub Setup"
echo "================================"
echo ""

# Check if repository exists on GitHub
echo "[1] Checking if repository exists on GitHub..."
REPO_CHECK=$(curl -s -o /dev/null -w "%{http_code}" "https://api.github.com/repos/$GITHUB_USER/$REPO_NAME")

if [ "$REPO_CHECK" = "404" ]; then
    echo "❌ Repository not found on GitHub"
    echo ""
    echo "MANUAL STEP REQUIRED:"
    echo "====================="
    echo "Please create a new repository on GitHub:"
    echo ""
    echo "1. Go to https://github.com/new"
    echo "2. Repository name: $REPO_NAME"
    echo "3. Description: Braziliano Sales - POS & Business Management System"
    echo "4. Make it PUBLIC"
    echo "5. Do NOT initialize with README, .gitignore, or license"
    echo "6. Click 'Create repository'"
    echo ""
    echo "Then run this script again."
    echo ""
    exit 1
elif [ "$REPO_CHECK" = "200" ]; then
    echo "✅ Repository exists on GitHub"
else
    echo "⚠️  Could not verify repository (HTTP $REPO_CHECK)"
    echo "Continuing anyway..."
fi

echo ""
echo "[2] Pushing local commits to GitHub..."
echo ""

# Verify remote is correctly configured
REMOTE_URL=$(git remote get-url origin 2>/dev/null || echo "")
if [ "$REMOTE_URL" != "https://github.com/$GITHUB_USER/$REPO_NAME.git" ]; then
    echo "Updating remote URL..."
    git remote set-url origin "https://github.com/$GITHUB_USER/$REPO_NAME.git"
fi

# Try to push with git credential helper
echo "Pushing main branch..."
git push -u origin main 2>&1 || {
    echo ""
    echo "⚠️  First push attempt needed authentication"
    echo "Please authenticate in the browser window that opened..."
    sleep 5
    git push -u origin main || true
}

echo ""
echo "[3] Pushing v1.0.0 tag (triggers GitHub Actions release)..."
git push origin v1.0.0 2>&1 || {
    echo ""
    echo "⚠️  Tag push needed authentication"
    echo "Retrying..."
    sleep 5
    git push origin v1.0.0 || true
}

echo ""
echo "[4] Verifying push succeeded..."
sleep 2

MAIN_REMOTE=$(git ls-remote origin refs/heads/main 2>/dev/null | head -c 7)
TAG_REMOTE=$(git ls-remote origin refs/tags/v1.0.0 2>/dev/null | head -c 7)

if [ -n "$MAIN_REMOTE" ] && [ -n "$TAG_REMOTE" ]; then
    echo "✅ SUCCESS! Repository pushed to GitHub"
    echo ""
    echo "📊 Monitor the release here:"
    echo "   GitHub Actions: https://github.com/$GITHUB_USER/$REPO_NAME/actions"
    echo "   Releases: https://github.com/$GITHUB_USER/$REPO_NAME/releases"
    echo ""
    echo "The publish-release workflow will:"
    echo "  1. Build Windows installer (.exe)"
    echo "  2. Build macOS app (.dmg)"
    echo "  3. Build Linux AppImage"
    echo "  4. Publish all to GitHub Releases"
    echo ""
    echo "This takes approximately 10-15 minutes."
else
    echo "⚠️  Could not verify push succeeded"
    echo "Please check manually at: https://github.com/$GITHUB_USER/$REPO_NAME"
fi

echo ""
