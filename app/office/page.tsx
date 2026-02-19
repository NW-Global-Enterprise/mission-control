import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const OfficePage = () => {
  return (
    <div className="page-transition space-y-6 pb-8">
      <Card className="overflow-hidden border-white/15 bg-gradient-to-br from-card/95 via-card/85 to-card/70">
        <CardHeader className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                🏢 Pixel Office
              </CardTitle>
              <CardDescription className="mt-1">
                Live workspace — watch the agents at their desks
              </CardDescription>
            </div>
            <Badge variant="info" className="animate-pulse">
              LIVE
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <div className="overflow-hidden rounded-xl border border-white/15 shadow-[0_0_40px_rgba(34,247,255,0.1)]">
        <iframe
          src="https://clawdnw.github.io/pixel-office-demo/"
          className="w-full h-[70vh] min-h-[500px]"
          style={{
            border: "none",
            backgroundColor: "#0a0a0a"
          }}
          title="Pixel Office Demo"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 text-sm">
        <div className="rounded-lg border border-white/10 bg-muted/15 px-4 py-3">
          <p className="text-xs text-muted-foreground">Agents</p>
          <p className="text-lg font-semibold text-cyan-400">3 Active</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-muted/15 px-4 py-3">
          <p className="text-xs text-muted-foreground">Desks</p>
          <p className="text-lg font-semibold text-fuchsia-400">5 Workstations</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-muted/15 px-4 py-3">
          <p className="text-xs text-muted-foreground">Style</p>
          <p className="text-lg font-semibold text-lime-400">Neon Retro</p>
        </div>
        <div className="rounded-lg border border-white/10 bg-muted/15 px-4 py-3">
          <p className="text-xs text-muted-foreground">Frame Rate</p>
          <p className="text-lg font-semibold text-amber-400">60 FPS</p>
        </div>
      </div>
    </div>
  );
};

export default OfficePage;
