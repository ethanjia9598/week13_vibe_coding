# Submission checklist (GitHub + Learn)

## 1) Verify locally
```bash
npm install
cp .env.example .env
npm run db:setup:dev
npm run test:ci
npm run logs:export
```

Note: `docs/semester_guidelines_and_problems.md` is already included in this repo.
Only rerun `npm run docs:merge` if you still have the original semester workspace available and want to regenerate it (see README).

Confirm these files exist for upload/submission:
- `docs/semester_guidelines_and_problems.md`
- `docs/requirements.md`
- `logs/export.json`
- `logs/export.md`

## 2) Create a GitHub repo
Create a new empty repository on GitHub (no README/license/gitignore), e.g. `microblogging-webapp`.

## 3) Commit + push
From this folder:
```bash
git init
git add .
git commit -m "Microblogging app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## 4) Submit to Learn
- Submit the GitHub repo URL
- Submit `logs/export.json` and `logs/export.md` if Learn requires file uploads
- If Learn requires additional uploads, include `docs/semester_guidelines_and_problems.md`

