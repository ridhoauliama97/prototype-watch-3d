import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(root, "public");
const outDir = path.join(root, "_site");

const rawBasePath = process.env.BASE_PATH ?? "/prototype-watch-3d";
const basePath = rawBasePath === "" ? "" : `/${rawBasePath.replace(/^\/+|\/+$/g, "")}`;
if (!basePath) throw new Error("BASE_PATH must be a non-empty path such as /prototype-watch-3d");

const replaceExactlyOnce = (text, search, replacement, label) => {
  const first = text.indexOf(search);
  if (first === -1) throw new Error(`Missing anchor for ${label}`);
  if (text.indexOf(search, first + search.length) !== -1) throw new Error(`Duplicate anchor for ${label}`);
  return text.slice(0, first) + replacement + text.slice(first + search.length);
};

const hrefRoot = JSON.stringify(`${basePath}/`);

function rewriteWatchBundle(source) {
  let output = source;
  output = replaceExactlyOnce(
    output,
    't.pathname="/"+i+"/watch/"',
    `t.pathname=${hrefRoot}+i+"/watch/"`,
    "language watch path",
  );
  output = replaceExactlyOnce(
    output,
    'new URL("/"+Gn+"/watch/",wa)',
    `new URL(${hrefRoot}+Gn+"/watch/",wa)`,
    "shared watch URL",
  );
  output = replaceExactlyOnce(
    output,
    'new URL("/"+Gn+"/",wa)',
    `new URL(${hrefRoot}+Gn+"/",wa)`,
    "hosted collection URL",
  );
  output = replaceExactlyOnce(
    output,
    'new URL("/"+Gn+"/",location.origin)',
    `new URL(${hrefRoot}+Gn+"/",location.origin)`,
    "collection URL",
  );
  return output;
}

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const baseSegment = escapeRegExp(basePath.slice(1));

function rewriteHtml(source, relativePath) {
  let output = source;
  output = output.replace(/(\b(?:href|src|content)=["'])\/(?!\/)/g, `$1${basePath}/`);
  output = output.replace(/(\bcontent=["'][^"']*?\burl=)\/(?!\/)/g, `$1${basePath}/`);
  output = output.replace(/("src"\s*:\s*")\/(?!\/)/g, `$1${basePath}/`);
  output = output.replace(/(location\.replace\(["'])\/(?!\/)/g, `$1${basePath}/`);

  const unresolved = [
    new RegExp(`(?:href|src)=["']/(?!${baseSegment}/|/)`),
    new RegExp(`\\burl=/(?!${baseSegment}/|/)`),
    new RegExp(`"src"\\s*:\\s*"/(?!${baseSegment}/|/)`),
    new RegExp(`location\\.replace\\(["']/(?!${baseSegment}/|/)`),
  ];
  if (unresolved.some(pattern => pattern.test(output))) {
    throw new Error(`Unresolved root-relative URL after base-path rewrite: ${relativePath}`);
  }
  return output;
}

const rewriteCss = source => source.replace(/url\((["']?)\/(?!\/)/g, `url($1${basePath}/`);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.cpSync(sourceDir, outDir, { recursive: true });

const files = [];
const walk = directory => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else files.push(fullPath);
  }
};
walk(outDir);

let htmlCount = 0;
let cssCount = 0;
let watchCount = 0;
for (const filePath of files) {
  const relativePath = path.relative(outDir, filePath).split(path.sep).join("/");
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".html") {
    const source = fs.readFileSync(filePath, "utf8");
    fs.writeFileSync(filePath, rewriteHtml(source, relativePath));
    htmlCount++;
  } else if (extension === ".css") {
    const source = fs.readFileSync(filePath, "utf8");
    fs.writeFileSync(filePath, rewriteCss(source));
    cssCount++;
  } else if (relativePath === "static/watch.js") {
    const source = fs.readFileSync(filePath, "utf8");
    fs.writeFileSync(filePath, rewriteWatchBundle(source));
    watchCount++;
  }
}

if (watchCount !== 1) throw new Error(`Expected to rewrite static/watch.js once, rewrote ${watchCount} files`);
console.log(`Prepared _site for GitHub Pages base ${basePath} (${htmlCount} HTML, ${cssCount} CSS, watch.js patched).`);
