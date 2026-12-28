# FileSure — CIN & LLPIN Checker

A fast, 100% client-side **Corporate Identity Number (CIN)** and **LLP Identification Number (LLPIN)** validator and decoder built for Indian CAs, company secretaries, lawyers, and business owners.

**Live demo:** https://filesure-cin-checker-ruddy.vercel.app/

## Features

- **Bulk Paste & File Upload**: Paste any number of CINs or LLPINs (one per line) or upload `.txt` / `.csv` files.
- **Instant Segment-Level Diagnostics**: Pinpoints exact position-by-position errors (listing status, 5-digit NIC industry code, State/RoC code, incorporation year, company type, and 6-digit RoC serial number, or LLPIN `AAA-1234` format).
- **Comprehensive MCA Code Coverage**:
  - All 28 States & 8 Union Territories
  - Legacy state codes (`OR`, `TG`, `UR`) with notes
  - Decentralized MCA RoC sub-jurisdiction codes (`DC`, `MR`, `ME`, `PN`, `UW`, `WR`)
  - All 10 MCA company type codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`)
  - 2-digit NIC-2008 industry division context
- **Compliance Advisories**: Flags edge cases such as `OPC` incorporated before 2013 or `L` (Listed) paired with `PTC`/`OPC`.
- **Designed for Large Batches**: Deferred parsing, search/filter tabs (`All`, `Valid`, `Invalid`, `Companies`, `LLPs`), pagination (50 per page), **Copy Summary**, and **Export CSV**.
- **Responsive UI**: Clean data table on desktop and dedicated card layout on mobile.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Build

```bash
npm test
npm run build
npm run lint
```

## Deploying

This is a static Vite + React + TypeScript app (`dist/`). Deploy directly to **Vercel**, **Netlify**, or **GitHub Pages** with zero backend configuration:

- **Vercel**: Import the GitHub repo (Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
- **Netlify**: Build command `npm run build`, Publish directory `dist`.
