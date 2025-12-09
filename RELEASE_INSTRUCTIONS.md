Release & Deployment Instructions

Overview
- The production build has been created and packaged as `production-build.zip` in the project root.
- This file contains everything in the `dist/` output from Vite.

Quick local release (recommended on your machine)

1. Verify build exists:

```powershell
ls -File production-build.zip
```

2. Run the release helper (PowerShell) to create a `release/build` branch and optionally push:

```powershell
# set remote URL (or pass -RemoteUrl)
$env:RELEASE_REMOTE_URL = "https://github.com/your-org/your-repo.git"
# optional: set S3 bucket
$env:RELEASE_S3_BUCKET = "your-s3-bucket-name"
# run the script and push
pwsh ./scripts/release.ps1 -RemoteUrl $env:RELEASE_REMOTE_URL -Push -CreatePR
```

Notes:
- If `git` is not installed on this environment (it isn't in the current sandbox), run commands on your workstation which has git.
- The script attempts to upload `production-build.zip` to S3 if `RELEASE_S3_BUCKET` is provided and AWS CLI configured.

Manual git commands (copy/paste on your machine):

```powershell
# init and push
git init
git checkout -b release/build
git add .
git commit -m "chore(release): production build and assets"
git remote add origin https://github.com/your-org/your-repo.git
git push -u origin release/build
```

Create PR via GitHub UI or using `gh`:

```powershell
gh pr create --base main --head release/build --title "Release: production build" --body "Automated release build"
```

Deploying the build
- Vercel: connect your GitHub repo and deploy main after merging PR.
- Netlify: drag-and-drop `production-build.zip` in the Netlify site deploy page, or connect repo.
- S3 + CloudFront: upload `production-build.zip` contents to an S3 bucket (public or behind CloudFront).

Security
- Add production env vars in hosting provider (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, etc.).
- Do not commit secrets to the repo.

Troubleshooting
- If `git` not found: install Git from https://git-scm.com/
- If `aws` not found: install AWS CLI and run `aws configure` to set credentials

Contact
- If you want, I can prepare a GitHub Actions workflow to automatically create releases when pushing `release/*` branches. Ask me and I will scaffold it.
