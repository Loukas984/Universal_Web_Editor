import { app } from "electron";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { z } from "zod";
import { defaultProjectSpec, defaultTemplateId } from "../renderer/model/defaultProject";

const ProjectMetaSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  templateId: z.string().optional(),
});

export type ProjectMeta = z.infer<typeof ProjectMetaSchema>;

function userProjectsDir() {
  const dir = path.join(app.getPath("userData"), "projects");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function projectDir(id: string) {
  return path.join(userProjectsDir(), id);
}

function atomicWrite(filePath: string, data: string | Buffer) {
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, filePath);
}

export function listProjects(): ProjectMeta[] {
  const dir = userProjectsDir();
  const entries = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory());
  const metas: ProjectMeta[] = [];
  for (const ent of entries) {
    const metaPath = path.join(dir, ent.name, "meta.json");
    if (!fs.existsSync(metaPath)) continue;
    try {
      const meta = ProjectMetaSchema.parse(JSON.parse(fs.readFileSync(metaPath, "utf-8")));
      metas.push(meta);
    } catch {
      // ignore corrupted meta
    }
  }
  metas.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return metas;
}

export function createProject(name: string, templateId?: string) {
  const id = crypto.randomUUID();
  const pdir = projectDir(id);
  fs.mkdirSync(pdir, { recursive: true });
  fs.mkdirSync(path.join(pdir, "versions"), { recursive: true });

  const now = new Date().toISOString();
  const meta: ProjectMeta = {
    id,
    name: name.trim() || "Nouveau projet",
    createdAt: now,
    updatedAt: now,
    templateId: templateId ?? defaultTemplateId,
  };

  const spec = defaultProjectSpec(meta.name, meta.templateId);

  atomicWrite(path.join(pdir, "meta.json"), Buffer.from(JSON.stringify(meta, null, 2)));
  atomicWrite(path.join(pdir, "project.json"), Buffer.from(JSON.stringify(spec, null, 2)));

  snapshotProject(id, "init");
  return id;
}

export function loadProject(id: string) {
  const pdir = projectDir(id);
  const metaPath = path.join(pdir, "meta.json");
  const projectPath = path.join(pdir, "project.json");
  if (!fs.existsSync(metaPath) || !fs.existsSync(projectPath)) {
    throw new Error("Projet introuvable");
  }
  const meta = ProjectMetaSchema.parse(JSON.parse(fs.readFileSync(metaPath, "utf-8")));
  const spec = JSON.parse(fs.readFileSync(projectPath, "utf-8"));
  return { meta, spec };
}

export function saveProject(id: string, spec: any) {
  const pdir = projectDir(id);
  const metaPath = path.join(pdir, "meta.json");
  const projectPath = path.join(pdir, "project.json");
  const meta = ProjectMetaSchema.parse(JSON.parse(fs.readFileSync(metaPath, "utf-8")));
  meta.updatedAt = new Date().toISOString();
  atomicWrite(projectPath, Buffer.from(JSON.stringify(spec, null, 2)));
  atomicWrite(metaPath, Buffer.from(JSON.stringify(meta, null, 2)));
}

export function renameProject(id: string, name: string) {
  const pdir = projectDir(id);
  const metaPath = path.join(pdir, "meta.json");
  const meta = ProjectMetaSchema.parse(JSON.parse(fs.readFileSync(metaPath, "utf-8")));
  meta.name = name.trim() || meta.name;
  meta.updatedAt = new Date().toISOString();
  atomicWrite(metaPath, Buffer.from(JSON.stringify(meta, null, 2)));
}

export function deleteProject(id: string) {
  const pdir = projectDir(id);
  fs.rmSync(pdir, { recursive: true, force: true });
}

export function snapshotProject(id: string, label?: string) {
  const pdir = projectDir(id);
  const versionDir = path.join(pdir, "versions");
  fs.mkdirSync(versionDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const safeLabel = (label ?? "snapshot").replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 40);
  const target = path.join(versionDir, `${stamp}_${safeLabel}.json`);

  const { meta, spec } = loadProject(id);
  const payload = { meta, spec };
  atomicWrite(target, Buffer.from(JSON.stringify(payload, null, 2)));
}
