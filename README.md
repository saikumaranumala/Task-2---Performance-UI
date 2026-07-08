# Cerebras Perf Intelligence - Task 1

**Live URL:** TODO - add the deployed Vercel/Netlify/Cloudflare Pages URL here before submitting.

A React/Vite dashboard for the performance-visualization portion of the Cerebras AI Engineer, Model Quality and Performance challenge.

This repository is scoped to **Task 1 only**. Task 2 is intentionally not included here.

## What is implemented

- Models A-K from the updated root `perf_data` dataset are embedded and visible on first load.
- Reviewers can inspect the default results without uploading anything.
- Users can upload one or many additional `.xlsx` files, such as a new Model L, and compare them against the defaults.
- Customer/PM view shows profile-specific GO, MARGINAL, and NO-GO signals with throughput and TTFT.
- Engineer view shows batch scaling, total throughput, TTFT, statistics, raw rows, and projection anomaly flags.
- Upload parsing happens in the browser and does not require a rebuild or code change.

## Run

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Regenerate embedded Task 1 data

The committed `src/data/realPerfData.js` file is generated from the first 11 models in the updated perf dataset.

```bash
npm run build:data -- ..\perf_data-20260602T191139Z-3-001\perf_data
```

The generator walks the `.xlsx` tree, parses `Model <X> profile <N>.xlsx`, embeds Models A-K, and preserves the browser upload path for additional models.

## Build

```bash
npm run build
npm run preview
```

## Deploy

This is a static Vite app and can be deployed on a free frontend host.

Recommended Vercel settings:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

After deployment, paste the public URL at the top of this README and into the submission form.

## File format

Uploaded files should follow the challenge naming pattern:

```text
Model <letter> profile <number>.xlsx
Model_<letter>_profile_<number>.xlsx
```

Column names are mapped through aliases in `src/utils/parseXLSX.js`, and rows are normalized in `src/data/transformData.js`.

The parser also handles the shipped workbook shape where the first visible spreadsheet row contains headers, then infers the profile from the workload shape if the filename does not include a profile number.

## Video walkthrough outline

Use this structure for the required five-minute Task 1 video:

1. Problem framing: customers need a go/no-go workload answer; internal engineers need projection sanity checks and anomaly hunting.
2. Cuts: no backend, no authentication, no persistent storage, no Task 2 code in this repo.
3. Framework choice: Vite + React for a static deploy, client-side XLSX parsing, Recharts for comparison views.
4. Data assumptions: uploaded files follow the challenge workbook/column contract; unknown models should work without hard-coded model letters.
5. More time: add production measurements beside projections, exportable reports, stronger anomaly models, and richer cost modeling.
6. Model/profile read: explain the size hints and profile use-case descriptions shown in the app.
