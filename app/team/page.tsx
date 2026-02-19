import { TeamView } from "@/app/team/team-view";

const TeamPage = () => {
  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Team</h2>
        <p className="text-sm text-muted-foreground">
          Agent roles, current assignments, and operational status.
        </p>
      </section>

      <TeamView />
    </div>
  );
};

export default TeamPage;
