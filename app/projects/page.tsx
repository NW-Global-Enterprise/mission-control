import { ProjectsView } from "@/app/projects/projects-view";
import { readProjects, readTasks } from "@/lib/data";

const ProjectsPage = async () => {
  const [projects, tasks] = await Promise.all([readProjects(), readTasks()]);

  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
        <p className="text-sm text-muted-foreground">
          All active projects, their progress, tasks, and completion criteria.
        </p>
      </section>

      <ProjectsView projects={projects} tasks={tasks} />
    </div>
  );
};

export default ProjectsPage;
