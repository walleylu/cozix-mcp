#!/usr/bin/env node
/**
 * cozix-guard — Zero-dependency AI Open-Data Supply-Chain Guard for CI/CD & PRs
 * Usage:
 *   npx @cozix/guard [paths...] [--commercial-safe] [--require-sha256] [--markdown]
 */

import fs from "node:fs";
import path from "node:path";

const COMMERCIAL_SAFE_RE = /\b(cc0|mit|apache|bsd|isc|unlicense|public domain|ofl|cc-by(?!-nc|-sa))\b/i;
const URL_RE = /https:\/\/(?:huggingface\.co|github\.com|zenodo\.org|archive\.org)\/[^\s"'`<>)\]]+/gi;
const SCAN_EXTS = new Set([".md", ".txt", ".json", ".yaml", ".yml", ".py", ".ts", ".tsx", ".js", ".mjs", ".toml"]);
const IGNORE_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "__pycache__", ".venv"]);

function parseArgs(argv) {
  const opts = {
    paths: [],
    commercialSafe: false,
    requireSha256: false,
    markdown: false,
  };
  for (const arg of argv) {
    if (arg === "--commercial-safe") opts.commercialSafe = true;
    else if (arg === "--require-sha256") opts.requireSha256 = true;
    else if (arg === "--markdown") opts.markdown = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: cozix-guard [paths...] [--commercial-safe] [--require-sha256] [--markdown]\n\n" +
          "Scans files for Hugging Face, GitHub, Zenodo, and Internet Archive model/dataset URLs\n" +
          "and checks live availability (404), commercial-safe licenses, and 64-char LFS SHA-256."
      );
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      opts.paths.push(arg);
    }
  }
  if (opts.paths.length === 0) opts.paths.push(".");
  return opts;
}

function collectFiles(targetPath, out = []) {
  if (!fs.existsSync(targetPath)) return out;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    out.push(targetPath);
    return out;
  }
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) collectFiles(full, out);
    else if (entry.isFile() && SCAN_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

function extractUrls(files) {
  const urlMap = new Map();
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    const matches = text.match(URL_RE) || [];
    for (const raw of matches) {
      const cleaned = raw.replace(/[.,;:!?]+$/, "");
      if (!urlMap.has(cleaned)) urlMap.set(cleaned, file);
    }
  }
  return urlMap;
}

async function auditUrl(url, opts) {
  const result = {
    url,
    status: "OK",
    httpStatus: 200,
    license: "n/a",
    sha256: null,
    issues: [],
  };

  const HF_RESERVED_PREFIXES = new Set([
    "docs",
    "spaces",
    "collections",
    "blog",
    "papers",
    "models",
    "datasets",
    "organizations",
    "settings",
    "login",
    "join",
  ]);
  const hfDs = url.match(/^https:\/\/huggingface\.co\/datasets\/([a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+)/i);
  const hfModelRaw = !hfDs ? url.match(/^https:\/\/huggingface\.co\/([a-zA-Z0-9._-]+)\/([a-zA-Z0-9._-]+)/i) : null;
  const hfModel = hfModelRaw && !HF_RESERVED_PREFIXES.has(hfModelRaw[1].toLowerCase())
    ? [hfModelRaw[0], `${hfModelRaw[1]}/${hfModelRaw[2]}`]
    : null;

  if (hfDs || hfModel) {
    const kind = hfDs ? "datasets" : "models";
    const repoId = (hfDs?.[1] || hfModel?.[1]) ?? "";
    try {
      const [metaRes, treeRes] = await Promise.all([
        fetch(`https://huggingface.co/api/${kind}/${repoId}`, {
          headers: { "User-Agent": "cozix-guard/1.0 (+https://cozix.io)" },
          signal: AbortSignal.timeout(7000),
        }),
        fetch(`https://huggingface.co/api/${kind}/${repoId}/tree/main`, {
          headers: { "User-Agent": "cozix-guard/1.0 (+https://cozix.io)" },
          signal: AbortSignal.timeout(7000),
        }),
      ]);
      result.httpStatus = metaRes.status;
      if (metaRes.status === 404 || metaRes.status === 410) {
        result.status = "DEAD";
        result.issues.push(`HTTP ${metaRes.status} (Dead link)`);
        return result;
      }
      if (metaRes.ok) {
        const meta = await metaRes.json().catch(() => ({}));
        const tags = Array.isArray(meta.tags) ? meta.tags : [];
        const licTag = tags.find((t) => typeof t === "string" && t.startsWith("license:"));
        result.license = licTag ? licTag.replace("license:", "") : meta.cardData?.license || "unknown";
        if (opts.commercialSafe && !COMMERCIAL_SAFE_RE.test(String(result.license))) {
          result.status = "FAIL";
          result.issues.push(`Non-commercial or unknown license (${result.license})`);
        }
      }
      if (treeRes.ok) {
        const tree = await treeRes.json().catch(() => []);
        const lfs = Array.isArray(tree)
          ? tree.find((f) => f.lfs?.oid && /^[a-f0-9]{64}$/i.test(f.lfs.oid))
          : null;
        result.sha256 = lfs?.lfs?.oid?.toLowerCase() || null;
      }
      if (opts.requireSha256 && !result.sha256) {
        result.status = "FAIL";
        result.issues.push("Missing 64-char LFS SHA-256");
      }
    } catch (err) {
      result.status = "WARN";
      result.httpStatus = 0;
      result.issues.push(`Probe error: ${err instanceof Error ? err.message : "timeout"}`);
    }
    return result;
  }

  // Generic HTTPS HEAD probe for GitHub / Zenodo / Internet Archive
  try {
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      headers: { "User-Agent": "cozix-guard/1.0 (+https://cozix.io)" },
      signal: AbortSignal.timeout(6000),
    });
    result.httpStatus = res.status;
    if (res.status === 404 || res.status === 410 || res.status === 451) {
      result.status = "DEAD";
      result.issues.push(`HTTP ${res.status} (Dead link)`);
    }
  } catch (err) {
    result.status = "WARN";
    result.httpStatus = 0;
    result.issues.push(`Probe error: ${err instanceof Error ? err.message : "timeout"}`);
  }
  return result;
}

(async () => {
  const opts = parseArgs(process.argv.slice(2));
  const files = opts.paths.flatMap((p) => collectFiles(p));
  const urlMap = extractUrls(files);

  if (urlMap.size === 0) {
    console.log("cozix-guard: No Hugging Face, GitHub, Zenodo, or Internet Archive URLs found.");
    process.exit(0);
  }

  const urls = Array.from(urlMap.keys()).slice(0, 100);
  const results = [];
  for (let i = 0; i < urls.length; i += 6) {
    const batch = urls.slice(i, i + 6);
    const batchRes = await Promise.all(batch.map((u) => auditUrl(u, opts)));
    results.push(...batchRes);
  }

  const failures = results.filter((r) => r.status === "DEAD" || r.status === "FAIL");

  if (opts.markdown) {
    console.log("### COZIX Guard — AI Open-Data Supply-Chain Audit\n");
    console.log("| Status | HTTP | License | SHA-256 | URL | Notes |");
    console.log("| :--- | :---: | :--- | :--- | :--- | :--- |");
    for (const r of results) {
      const sha = r.sha256 ? `\`${r.sha256.slice(0, 10)}...\`` : "—";
      console.log(`| **${r.status}** | ${r.httpStatus} | ${r.license} | ${sha} | ${r.url} | ${r.issues.join("; ") || "Verified"} |`);
    }
    console.log("\n_Powered by [COZIX.io Open-Data Safety Sentinel](https://cozix.io/radar)_");
  } else {
    console.log(`\ncozix-guard scanned ${files.length} files, audited ${results.length} external AI data URLs:\n`);
    for (const r of results) {
      const sha = r.sha256 ? ` sha256=${r.sha256.slice(0, 12)}...` : "";
      const note = r.issues.length ? ` -> ${r.issues.join("; ")}` : "";
      console.log(`[${r.status}] (${r.httpStatus}) ${r.url} [license=${r.license}]${sha}${note}`);
    }
    console.log(`\nSummary: ${results.length - failures.length} passed, ${failures.length} failed.`);
  }

  process.exit(failures.length > 0 ? 1 : 0);
})();
