import type { Project } from "./projects";

export function projectsCsv(projects: Project[]): string {
  const rows = projects.map((project) =>
    [
      cell(project.name),
      cell(project.description ?? ""),
      project.created_at.toISOString(),
      project.updated_at.toISOString(),
    ].join(","),
  );
  return ["\uFEFFName,Description,Created at,Updated at", ...rows].join("\r\n") + "\r\n";
}

function cell(value: string): string {
  // Spreadsheets execute cells starting with these characters as formulas.
  const safe = /^[\t\r ]*[=+\-@]|^[\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}
