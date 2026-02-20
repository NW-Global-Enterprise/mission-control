"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedSection } from "@/components/dashboard/animated-section";
import { 
  Inbox,
  Mail,
  Phone,
  DollarSign,
  Calendar,
  MessageSquare,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp
} from "lucide-react";
import type { Inquiry, InquiryPayload, InquiryStatus } from "@/lib/types";

const statusColors: Record<InquiryStatus, string> = {
  new: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  contacted: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  quoted: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  accepted: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  rejected: "bg-red-500/20 text-red-400 border-red-500/30"
};

const statusIcons = {
  new: Inbox,
  contacted: MessageSquare,
  quoted: DollarSign,
  accepted: CheckCircle,
  rejected: XCircle
};

export default function InquiriesPage() {
  const [data, setData] = useState<InquiryPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchInquiries() {
      try {
        const res = await fetch("/api/inquiries");
        const payload = await res.json();
        setData(payload);
      } catch (error) {
        console.error("Failed to fetch inquiries:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchInquiries();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-muted-foreground">Loading inquiries...</div>
      </div>
    );
  }

  const stats = data?.stats || {
    total: 0,
    new: 0,
    contacted: 0,
    quoted: 0,
    accepted: 0,
    rejected: 0,
    converted: 0
  };

  const inquiries = data?.inquiries || [];

  return (
    <div className="page-transition space-y-8 pb-8 lg:space-y-10">
      {/* Header */}
      <AnimatedSection delay={0.02}>
        <Card className="overflow-hidden border-white/15 bg-gradient-to-br from-card/95 via-card/85 to-card/70 shadow-[0_28px_90px_-48px_rgba(72,140,255,0.45)]">
          <CardHeader className="p-6 md:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge variant="info" className="gap-1 px-3 py-1 text-[11px] uppercase tracking-[0.08em]">
                <Inbox className="h-3 w-3" />
                Client Inquiries
              </Badge>
            </div>
            <CardTitle className="text-2xl font-medium tracking-tight md:text-3xl">
              Revenue Pipeline
            </CardTitle>
            <CardDescription className="mt-2 text-base text-muted-foreground/90">
              Track client inquiries from outreach posts through conversion
            </CardDescription>
          </CardHeader>
        </Card>
      </AnimatedSection>

      {/* Stats Grid */}
      <AnimatedSection delay={0.04}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-white/10 bg-card/50 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Inbox className="h-4 w-4" />
                New
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.new}</div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/50 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <MessageSquare className="h-4 w-4" />
                Contacted
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.contacted}</div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/50 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                Quoted
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stats.quoted}</div>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-card/50 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Converted
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold text-emerald-400">{stats.converted}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.total > 0 ? Math.round((stats.converted / stats.total) * 100) : 0}% conversion
              </p>
            </CardContent>
          </Card>
        </div>
      </AnimatedSection>

      {/* Inquiries List */}
      <AnimatedSection delay={0.06}>
        <Card className="border-white/10 bg-card/50 backdrop-blur">
          <CardHeader>
            <CardTitle>All Inquiries</CardTitle>
            <CardDescription>
              {inquiries.length === 0 ? "No inquiries yet" : `${inquiries.length} total inquiries`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {inquiries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/10 bg-muted/20 p-12 text-center">
                <Inbox className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-medium">No inquiries yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  When Tyler posts outreach on Reddit/X, track responses here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inquiry) => {
                  const StatusIcon = statusIcons[inquiry.status];
                  return (
                    <div
                      key={inquiry.id}
                      className="rounded-lg border border-white/10 bg-card/30 p-4 transition-colors hover:bg-card/50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <h4 className="font-medium">{inquiry.clientName}</h4>
                            <Badge className={statusColors[inquiry.status]}>
                              <StatusIcon className="mr-1 h-3 w-3" />
                              {inquiry.status}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{inquiry.projectType}</p>
                          {inquiry.description && (
                            <p className="mt-2 text-sm">{inquiry.description}</p>
                          )}
                          <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                            {inquiry.contact && (
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {inquiry.contact}
                              </span>
                            )}
                            {inquiry.budget && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                Budget: {inquiry.budget}
                              </span>
                            )}
                            {inquiry.quotedPrice && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                Quoted: ${inquiry.quotedPrice}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(inquiry.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {inquiry.notes && (
                            <p className="mt-2 text-sm italic text-muted-foreground/70">
                              Note: {inquiry.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}
