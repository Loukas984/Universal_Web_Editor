import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { renderHtml } from "../renderer/engine/renderToHtml";
import { renderCss } from "../renderer/engine/renderToCss";
import { validateA11yAndSeo } from "../renderer/engine/validators/a11y";
import type { ExportTarget } from "../shared/ipcTypes";

function ensureDir(p: string) {
  fs.mkdirSync(p, { recursive: true });
}

function walkSize(dir: string) {
  let files = 0;
  let bytes = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      const r = walkSize(p);
      files += r.files;
      bytes += r.bytes;
    } else {
      files += 1;
      bytes += fs.statSync(p).size;
    }
  }
  return { files, bytes };
}

function writeFile(p: string, data: string | Buffer) {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, data);
}

function copyDir(src: string, dst: string) {
  ensureDir(dst);
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    if (ent.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function makeRobots() {
  return `User-agent: *\nAllow: /\n`;
}

function makeSitemap(baseUrl: string) {
  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url><loc>${baseUrl}</loc><lastmod>${now}</lastmod></url>\n` +
    `</urlset>\n`;
}

function runtimeJs() {
  // Minimal runtime: form validation + smooth anchor scroll + motion-reduce aware animations hook.
  return `(()=>{\n` +
  `  const prefersReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n` +
  `  document.querySelectorAll('a[href^=\"#\"]').forEach(a=>a.addEventListener('click',e=>{\n` +
  `    const id = a.getAttribute('href'); if(!id||id==='#') return;\n` +
  `    const el = document.querySelector(id); if(!el) return; e.preventDefault();\n` +
  `    el.scrollIntoView({behavior: prefersReduce?'auto':'smooth', block:'start'});\n` +
  `  }));\n` +
  `  document.querySelectorAll('form[data-uwe-form=\"true\"]').forEach(form=>{\n` +
  `    form.addEventListener('submit',e=>{\n` +
  `      const required = Array.from(form.querySelectorAll('[required]'));\n` +
  `      const invalid = required.filter(i=>!i.value || (i.type==='checkbox' && !i.checked));\n` +
  `      if(invalid.length){ e.preventDefault(); invalid[0].focus(); }\n` +
  `    });\n` +
  `  });\n` +
  `})();\n`;
}

function zipFolderToFile(folderPath: string, zipPath: string) {
  // Minimal ZIP writer (store/deflate) tailored for our export; avoids external deps.
  // Not a full ZIP library, but sufficient for generated assets.
  const files: { rel: string; abs: string }[] = [];
  const collect = (dir: string, prefix="") => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      const rel = path.join(prefix, ent.name).replace(/\\/g, "/");
      if (ent.isDirectory()) collect(p, rel);
      else files.push({ rel, abs: p });
    }
  };
  collect(folderPath);

  const out = fs.openSync(zipPath, "w");
  let offset = 0;
  const central: Buffer[] = [];

  const writeBuf = (b: Buffer) => {
    fs.writeSync(out, b, 0, b.length, offset);
    offset += b.length;
  };

  for (const f of files) {
    const data = fs.readFileSync(f.abs);
    const crc = crc32(data);
    const compressed = zlib.deflateRawSync(data);
    const useDeflate = compressed.length < data.length;
    const body = useDeflate ? compressed : data;
    const method = useDeflate ? 8 : 0;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version
    localHeader.writeUInt16LE(0, 6);  // flags
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10); // time
    localHeader.writeUInt16LE(0, 12); // date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(body.length, 18);
    localHeader.writeUInt32LE(data.length, 22);
    localHeader.writeUInt16LE(Buffer.byteLength(f.rel), 26);
    localHeader.writeUInt16LE(0, 28);

    const nameBuf = Buffer.from(f.rel, "utf-8");
    const localOffset = offset;
    writeBuf(localHeader);
    writeBuf(nameBuf);
    writeBuf(body);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(body.length, 20);
    centralHeader.writeUInt32LE(data.length, 24);
    centralHeader.writeUInt16LE(Buffer.byteLength(f.rel), 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(localOffset, 42);

    central.push(Buffer.concat([centralHeader, nameBuf]));
  }

  const centralStart = offset;
  for (const c of central) writeBuf(c);
  const centralSize = offset - centralStart;

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(central.length, 8);
  end.writeUInt16LE(central.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(centralStart, 16);
  end.writeUInt16LE(0, 20);
  writeBuf(end);

  fs.closeSync(out);
}

function crc32(buf: Buffer) {
  // fast table-based crc32
  const table = crcTable;
  let crc = 0 ^ -1;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

export function exportProjectToTarget(spec: any, target: ExportTarget) {
  const html = renderHtml(spec);
  const css = renderCss(spec);
  const report = validateA11yAndSeo(spec);

  const tmp = path.join(process.cwd(), ".tmp-export", crypto.randomUUID());
  fs.rmSync(tmp, { recursive: true, force: true });
  ensureDir(tmp);

  writeFile(path.join(tmp, "index.html"), html);
  writeFile(path.join(tmp, "assets", "styles.css"), css);
  writeFile(path.join(tmp, "assets", "runtime.js"), runtimeJs());
  writeFile(path.join(tmp, "robots.txt"), makeRobots());
  writeFile(path.join(tmp, "sitemap.xml"), makeSitemap("http://localhost/"));
  writeFile(path.join(tmp, "report.json"), JSON.stringify(report, null, 2));

  // Copy bundled default assets (icons etc.) if present
  const builtAssets = path.join(process.resourcesPath ?? "", "assets");
  if (builtAssets && fs.existsSync(builtAssets)) {
    copyDir(builtAssets, path.join(tmp, "app-assets"));
  }

  if (target.kind === "folder") {
    fs.rmSync(target.outputPath, { recursive: true, force: true });
    copyDir(tmp, target.outputPath);
    const r = walkSize(target.outputPath);
    fs.rmSync(tmp, { recursive: true, force: true });
    return r;
  }

  if (target.kind === "zip") {
    ensureDir(path.dirname(target.outputPath));
    zipFolderToFile(tmp, target.outputPath);
    const st = fs.statSync(target.outputPath);
    fs.rmSync(tmp, { recursive: true, force: true });
    return { files: 1, bytes: st.size };
  }

  throw new Error("ExportTarget invalide");
}
