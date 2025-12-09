# GitHub Token Setup - Complete Guide

## Quick Setup (2 minutes)

### Step 1: Create GitHub Personal Access Token
1. Go to: https://github.com/settings/tokens?type=beta
2. Click "Generate new token"
3. **Token name:** `braziliano-sales-release`
4. **Expiration:** 90 days (or longer if you prefer)
5. **Repository access:** Select "Only select repositories" → `braziliano-sales`
6. **Permissions needed:**
   - Repository permissions:
     - ✅ Contents (read & write)
     - ✅ Pull requests (read & write)
     - ✅ Workflows (read & write)
7. Click "Generate token"
8. **COPY THE TOKEN** (you won't see it again!)

### Step 2: Set Environment Variable
Open PowerShell and run:
```powershell
$env:GITHUB_TOKEN = "ghp_xxxxxxxxxxxx"
# Replace xxxxxxxxxxxx with your actual token from Step 1

# Verify it's set:
echo $env:GITHUB_TOKEN
```

### Step 3: Run Push Script
```powershell
cd "c:\Users\7748\Desktop\برازليانو-سيلز-(braziliano-sales) (2)"

# Push to GitHub
git push -u origin main
git push origin v1.0.0
```

---

## What Happens Next (Automatic)

Once the push succeeds:

1. **GitHub receives v1.0.0 tag** → Triggers `publish-release` workflow
2. **GitHub Actions builds installers** (~10-15 minutes):
   - `braziliano-sales-1.0.0.exe` (Windows)
   - `braziliano-sales-1.0.0.dmg` (macOS)
   - `braziliano-sales-1.0.0.AppImage` (Linux)
3. **Installers published to Releases tab**
4. **Users can download and install** with auto-updates enabled

---

## Monitor Progress

**GitHub Actions Dashboard:**
https://github.com/karimbhita657-stack/braziliano-sales/actions

**Releases Page:**
https://github.com/karimbhita657-stack/braziliano-sales/releases

---

## Troubleshooting

### "Repository not found"
- Confirm the repository exists at https://github.com/karimbhita657-stack/braziliano-sales
- If not, create it: https://github.com/new?repository_name=braziliano-sales&public=true

### "Permission denied"
- Check GITHUB_TOKEN environment variable is set: `echo $env:GITHUB_TOKEN`
- Verify token has `Contents` write permission
- Token may have expired (check creation date)

### "ref already exists"
- Tag v1.0.0 might already be pushed
- Try: `git push origin v1.0.0 --force` (not recommended, only if needed)

---

## One-Command Solution (if you have a token)

```powershell
$env:GITHUB_TOKEN = "ghp_xxxxxxxxxxxx"; `
cd "c:\Users\7748\Desktop\برازليانو-سيلز-(braziliano-sales) (2)"; `
git push -u origin main; `
git push origin v1.0.0
```

Replace `ghp_xxxxxxxxxxxx` with your actual token.
