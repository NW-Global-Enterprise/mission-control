import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_SETTINGS } from "@/lib/constants";
import { readAgentStatus } from "@/lib/data";

const SettingsPage = async () => {
  const agentStatus = await readAgentStatus();

  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">Current mission configuration (read-only).</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Agent Configuration</CardTitle>
            <CardDescription>Name, model, and scheduled jobs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Agent: <span className="text-muted-foreground">{agentStatus?.name ?? APP_SETTINGS.agentName}</span></p>
            <p>Model: <span className="text-muted-foreground">{agentStatus?.model ?? APP_SETTINGS.model}</span></p>
            <div>
              <p className="mb-1">Cron Jobs:</p>
              <ul className="space-y-1 pl-4 text-muted-foreground">
                {APP_SETTINGS.cronJobs.map((job) => (
                  <li key={job.name} className="list-disc">{job.name} — {job.schedule}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Integrations</CardTitle>
            <CardDescription>Todoist + Discord routing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Todoist Project ID: <span className="text-muted-foreground">{APP_SETTINGS.todoistProjectId}</span></p>
            <div>
              <p className="mb-1">Discord Channels:</p>
              <ul className="space-y-1 pl-4 text-muted-foreground">
                {APP_SETTINGS.discordChannels.map((channel) => (
                  <li key={channel} className="list-disc">{channel}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Memory Paths</CardTitle>
            <CardDescription>Filesystem locations used by Second Brain.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Memory directory: <span className="text-muted-foreground">{APP_SETTINGS.memoryDirectory}</span></p>
            <div>
              <p className="mb-1">Brain folders:</p>
              <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3 text-muted-foreground">
                {APP_SETTINGS.brainFolders.map((folder) => (
                  <li key={folder} className="rounded border border-border/70 px-2 py-1">{folder}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
