import type { Metadata } from "next";
import Link from "next/link";

import { getAccount } from "@/lib/account";
import { PLANS } from "@/lib/plans";
import { listProjects } from "@/lib/projects";

import { createProjectAction, deleteProjectAction, updateProjectAction } from "./actions";
import { ProjectForm } from "./project-form";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const account = await getAccount();
  const projects = await listProjects(account.id);
  const plan = PLANS[account.plan];
  const overLimit = projects.length - plan.projectLimit;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl font-black tracking-tight">Projects</h1>
        <div className="flex items-center gap-4">
          <p className="font-bold">
            {plan.name} · {projects.length}/{plan.projectLimit}
          </p>
          {plan.csvExport ? (
            <a className="button-secondary" href="/api/projects/export.csv">
              Export CSV
            </a>
          ) : (
            <Link href="/pricing">Premium adds CSV export</Link>
          )}
        </div>
      </header>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[2fr_3fr]">
        <section className="card">
          <h2 className="mb-4 text-2xl font-black">New project</h2>
          {overLimit >= 0 ? (
            <p role="status">
              {overLimit > 0
                ? `You are ${overLimit} project${overLimit === 1 ? "" : "s"} over your plan limit.`
                : `You have reached your ${plan.projectLimit}-project limit.`}{" "}
              Delete a project or <Link href="/settings/billing">upgrade</Link> to create another.
            </p>
          ) : (
            <ProjectForm action={createProjectAction} />
          )}
        </section>

        <section>
          {projects.length === 0 ? (
            <p className="card text-center text-[var(--ink-muted)]">No projects yet.</p>
          ) : (
            <ul className="space-y-4">
              {projects.map((project) => (
                <li className="card" key={project.id}>
                  <h3 className="text-xl font-black [overflow-wrap:anywhere]">{project.name}</h3>
                  {project.description ? (
                    <p className="mt-2 whitespace-pre-wrap text-[var(--ink-muted)] [overflow-wrap:anywhere]">
                      {project.description}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-[var(--ink-muted)]">
                    Created {project.created_at.toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}
                  </p>
                  <details className="mt-4">
                    <summary className="cursor-pointer font-bold">Edit</summary>
                    <div className="mt-4">
                      <ProjectForm action={updateProjectAction.bind(null, project.id)} project={project} />
                    </div>
                  </details>
                  <details className="mt-2">
                    <summary className="cursor-pointer font-bold text-[var(--danger)]">Delete</summary>
                    <form action={deleteProjectAction.bind(null, project.id)} className="mt-3">
                      <button className="button-danger" type="submit">
                        Delete “{project.name}” permanently
                      </button>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
