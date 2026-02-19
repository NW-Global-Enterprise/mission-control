import { ActivityFeed } from "@/app/activity/activity-feed";

const ActivityPage = () => {
  return (
    <div className="space-y-5 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Activity</h2>
        <p className="text-sm text-muted-foreground">
          Chronological feed of all system events — task changes, cron runs, builds, and deploys.
        </p>
      </section>

      <ActivityFeed />
    </div>
  );
};

export default ActivityPage;
