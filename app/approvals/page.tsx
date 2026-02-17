import { ApprovalQueue } from "@/app/approvals/approval-queue";
import { readApprovals } from "@/lib/data";

const ApprovalsPage = async () => {
  const approvals = await readApprovals();

  return (
    <div className="space-y-5">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Approvals</h2>
        <p className="text-sm text-muted-foreground">Moderate outbound content, social drafts, and pull requests.</p>
      </section>
      <ApprovalQueue initialItems={approvals} />
    </div>
  );
};

export default ApprovalsPage;
