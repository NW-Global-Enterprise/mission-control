"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ApprovalItem, ApprovalStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

const statusVariant: Record<ApprovalStatus, "default" | "success" | "danger"> = {
  pending: "default",
  approved: "success",
  rejected: "danger"
};

export const ApprovalQueue = ({ initialItems }: { initialItems: ApprovalItem[] }) => {
  const [items, setItems] = useState<ApprovalItem[]>(initialItems);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pendingItems = useMemo(() => items.filter((item) => item.status === "pending"), [items]);
  const resolvedItems = useMemo(() => items.filter((item) => item.status !== "pending"), [items]);

  const mutateStatus = async (id: string, status: "approved" | "rejected"): Promise<void> => {
    const originalItems = items;

    setWorkingId(id);
    setError(null);
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              resolvedAt: new Date().toISOString()
            }
          : item
      )
    );

    try {
      const response = await fetch(`/api/approvals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error("Failed update");
      }

      const payload = (await response.json()) as { item: ApprovalItem };
      setItems((currentItems) => currentItems.map((item) => (item.id === payload.item.id ? payload.item : item)));
    } catch {
      setItems(originalItems);
      setError("Could not update approval status. Try again.");
    } finally {
      setWorkingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error ? <p className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-red-300">{error}</p> : null}

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Pending Queue ({pendingItems.length})</h3>
        {pendingItems.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">No pending approvals.</CardContent>
          </Card>
        ) : (
          pendingItems.map((item) => (
            <Card key={item.id}>
              <CardContent className="space-y-3 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.type.toUpperCase()} • {formatDateTime(item.createdAt)}</p>
                  </div>
                  <Badge variant={statusVariant[item.status]}>{item.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{item.content}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={workingId === item.id}
                    onClick={() => void mutateStatus(item.id, "approved")}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={workingId === item.id}
                    onClick={() => void mutateStatus(item.id, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Recently Resolved ({resolvedItems.length})</h3>
        {resolvedItems.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex items-center justify-between gap-3 py-4">
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.type.toUpperCase()} • {item.resolvedAt ? formatDateTime(item.resolvedAt) : "--"}</p>
              </div>
              <Badge variant={statusVariant[item.status]}>{item.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
};
