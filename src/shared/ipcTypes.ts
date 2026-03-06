export type ProjectId = string;

export type ExportTarget = {
  kind: "folder" | "zip";
  outputPath: string; // folder path or zip file path
};

export type DialogPick = {
  kind: "folder" | "file";
  title: string;
  defaultPath?: string;
  filters?: { name: string; extensions: string[] }[];
};

export type OpenFilePick = {
  title: string;
  filters?: { name: string; extensions: string[] }[];
};

export type ProjectSummary = {
  id: ProjectId;
  name: string;
  updatedAt: string;
};

export type IpcApi = {
  projects_list(): Promise<ProjectSummary[]>;
  projects_create(name: string, templateId?: string): Promise<ProjectId>;
  projects_load(id: ProjectId): Promise<any>;
  projects_save(id: ProjectId, spec: any): Promise<void>;
  projects_rename(id: ProjectId, name: string): Promise<void>;
  projects_delete(id: ProjectId): Promise<void>;
  projects_snapshot(id: ProjectId, label?: string): Promise<void>;

  dialog_pick(pick: DialogPick): Promise<string | null>;
  dialog_openFile(pick: OpenFilePick): Promise<string | null>;
  file_readDataUrl(filePath: string): Promise<string>;
  export_project(id: ProjectId, target: ExportTarget): Promise<{ files: number; bytes: number }>;
};
