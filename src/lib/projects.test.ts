import { describe, expect, it } from "vitest";

import { findOrCreateAccount } from "./account";
import { db } from "./db";
import { createProject, deleteProject, listProjects, parseProjectInput, updateProject } from "./projects";
import { setupTestDatabase } from "./test-database";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

describe("parseProjectInput", () => {
  it("trims values and stores an empty description as null", () => {
    expect(parseProjectInput(form({ name: "  Launch  ", description: "  " }))).toEqual({
      name: "Launch",
      description: null,
    });
  });

  it("rejects missing and oversized fields", () => {
    expect(parseProjectInput(form({ name: "   " }))).toEqual({ error: "Enter a project name." });
    expect(parseProjectInput(form({ name: "x".repeat(101) }))).toHaveProperty("error");
    expect(parseProjectInput(form({ name: "ok", description: "x".repeat(2001) }))).toHaveProperty("error");
  });
});

describe("projects", () => {
  setupTestDatabase();
  const input = { name: "Project", description: null };

  it("enforces the plan limit under concurrent creates", async () => {
    const account = await findOrCreateAccount("user_quota");
    const results = await Promise.all(Array.from({ length: 5 }, () => createProject(account.id, input)));

    expect(results.filter(Boolean)).toHaveLength(3);
    expect(await listProjects(account.id)).toHaveLength(3);
  });

  it("raises the limit with the plan", async () => {
    const account = await findOrCreateAccount("user_pro");
    await db.query("update accounts set plan = 'pro' where id = $1", [account.id]);
    for (let index = 0; index < 25; index++) expect(await createProject(account.id, input)).toBe(true);
    expect(await createProject(account.id, input)).toBe(false);
  });

  it("never reads or changes another account's projects", async () => {
    const owner = await findOrCreateAccount("user_owner");
    const other = await findOrCreateAccount("user_other");
    await createProject(owner.id, input);
    const [project] = await listProjects(owner.id);

    expect(await listProjects(other.id)).toEqual([]);
    expect(await updateProject(other.id, project.id, { name: "Stolen", description: null })).toBe(false);
    await deleteProject(other.id, project.id);
    expect(await listProjects(owner.id)).toMatchObject([{ id: project.id, name: "Project" }]);

    expect(await updateProject(owner.id, project.id, { name: "Renamed", description: "Notes" })).toBe(true);
    expect(await listProjects(owner.id)).toMatchObject([{ name: "Renamed", description: "Notes" }]);
    await deleteProject(owner.id, project.id);
    expect(await listProjects(owner.id)).toEqual([]);
  });
});
