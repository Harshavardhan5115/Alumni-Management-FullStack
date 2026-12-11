#!/usr/bin/env bash
set -euo pipefail

# Upload Alumni Management Frontend + Backend + Tests + GitHub Actions Workflow to GitHub
# Usage: ./upload_to_github.sh <YOUR_GITHUB_REPO_URL> [branch]
# Example: ./upload_to_github.sh https://github.com/<username>/Alumni_Project_FullStack.git main

REPO_URL="${1:-}"
BRANCH="${2:-main}"

if [ -z "$REPO_URL" ]; then
  echo "Usage: ./upload_to_github.sh <GITHUB_REPO_URL> [branch]"
  echo "Example: ./upload_to_github.sh https://github.com/your-username/alumni-management.git main"
  exit 1
fi

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_SRC="$(cd "$ROOT_DIR/../Alumni_Project_Backend" && pwd)"

cd "$ROOT_DIR"

echo "1) Syncing Alumni_Project_Backend -> ./backend/ so GitHub Actions has SQL + PHP..."
mkdir -p "$ROOT_DIR/backend"
rsync -a --delete --exclude='.git' --exclude='php_errors.log' "$BACKEND_SRC/" "$ROOT_DIR/backend/"

if [ ! -d "$ROOT_DIR/.git" ]; then
  echo "2) Initializing git repository..."
  git init -b "$BRANCH"
else
  git checkout -B "$BRANCH"
fi

echo "3) Staging project, tests, Excel report, and .github/workflows/ci_test_and_upload.yml..."
git add .

if ! git diff --cached --quiet; then
  git commit -m "Add AlumniConnect full-stack app, Nov/Dec 2026 dataset, Appium/Selenium/Load tests & GitHub Actions CI"
else
  echo "No new changes to commit."
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

echo "4) Pushing to $REPO_URL ($BRANCH)..."
git push -u origin "$BRANCH"

echo "Done! Open the 'Actions' tab on GitHub to run and download APK & Excel artifacts."
