"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatedSection } from "@/components/dashboard/animated-section";
import { 
  Building2, 
  Mail, 
  Phone, 
  User, 
  Users, 
  Briefcase, 
  Calendar,
  DollarSign,
  ExternalLink,
  Plus,
  Search
} from "lucide-react";

interface Contact {
  id: string;
  name: string;
  email: string;
  company?: string;
  role?: string;
  status: "lead" | "prospect" | "client" | "partner" | "inactive";
  value?: number;
  lastContact?: string;
  source?: string;
  notes?: string;
  tags: string[];
}

// Sample data - in production this would come from Convex
const sampleContacts: Contact[] = [
  {
    id: "c1",
    name: "Alex Finn",
    email: "alex@example.com",
    company: "Creator Buddy",
    role: "Founder",
    status: "partner",
    source: "X/Twitter",
    notes: "OpenClaw thought leader. Mission statement architecture.",
    tags: ["OpenClaw", "AI", "Partnership"]
  },
  {
    id: "c2",
    name: "Matthew Berman",
    email: "matt@example.com",
    company: "Forward Future",
    role: "Creator",
    status: "lead",
    source: "X/Twitter",
    notes: "2.54B tokens invested in OpenClaw. 21 use cases content.",
    tags: ["OpenClaw", "Content", "Research"]
  }
];

const statusColors = {
  lead: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  prospect: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  client: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  partner: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  inactive: "bg-gray-500/20 text-gray-400 border-gray-500/30"
};

export default function CRMPage() {
  const [contacts] = useState<Contact[]>(sampleContacts);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filteredContacts = contacts.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesStatus = filterStatus === "all" || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: contacts.length,
    leads: contacts.filter((c) => c.status === "lead").length,
    prospects: contacts.filter((c) => c.status === "prospect").length,
    clients: contacts.filter((c) => c.status === "client").length,
    partners: contacts.filter((c) => c.status === "partner").length,
    totalValue: contacts.reduce((sum, c) => sum + (c.value ?? 0), 0)
  };

  return (
    <div className="page-transition space-y-8 pb-8 lg:space-y-10">
      {/* Header */}
      <AnimatedSection delay={0.02}>
        <Card className="overflow-hidden border-white/15 bg-gradient-to-br from-card/95 via-card/85 to-card/70 shadow-[0_28px_90px_-48px_rgba(72,140,255,0.45)]">
          <CardHeader className="p-6 md:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge variant="info" className="gap-1 px-3 py-1 text-[11px] uppercase tracking-[0.08em]">
                <Users className="h-3 w-3" />
                CRM
              </Badge>
              <Badge className="border-white/15 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-foreground/90">
                {stats.total} Contacts
              </Badge>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Contact Management</h2>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-[15px]">
                Track leads, prospects, clients, and partners. Every relationship is an asset.
              </p>
            </div>
          </CardHeader>
        </Card>
      </AnimatedSection>

      {/* Stats */}
      <AnimatedSection className="grid gap-4 grid-cols-2 md:grid-cols-5" delay={0.04}>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Leads</p>
            <p className="text-2xl font-semibold text-slate-400">{stats.leads}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Prospects</p>
            <p className="text-2xl font-semibold text-blue-400">{stats.prospects}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Clients</p>
            <p className="text-2xl font-semibold text-emerald-400">{stats.clients}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Partners</p>
            <p className="text-2xl font-semibold text-purple-400">{stats.partners}</p>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Search & Filter */}
      <AnimatedSection delay={0.06}>
        <Card className="border-white/15">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search contacts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-muted/15 py-2 pl-10 pr-4 text-sm outline-none focus:border-indigo-500/50"
                />
              </div>
              <div className="flex gap-1">
                {["all", "lead", "prospect", "client", "partner"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      filterStatus === status
                        ? "bg-indigo-500/20 text-indigo-400"
                        : "bg-muted/15 text-muted-foreground hover:bg-muted/30"
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
              <button className="flex items-center gap-2 rounded-lg bg-indigo-500/20 px-4 py-2 text-xs font-medium text-indigo-400 transition-colors hover:bg-indigo-500/30">
                <Plus className="h-3 w-3" />
                Add Contact
              </button>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Contact List */}
      <AnimatedSection delay={0.08}>
        <div className="space-y-3">
          {filteredContacts.length === 0 ? (
            <Card className="border-white/15">
              <CardContent className="p-8 text-center">
                <Users className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-3 text-sm text-muted-foreground">No contacts found</p>
                <p className="text-xs text-muted-foreground/70">Add your first contact to start building relationships</p>
              </CardContent>
            </Card>
          ) : (
            filteredContacts.map((contact) => (
              <Card key={contact.id} className="border-white/15 transition-all hover:border-white/25">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
                        <User className="h-5 w-5 text-indigo-400" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{contact.name}</h3>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusColors[contact.status]}`}>
                            {contact.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          {contact.company && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {contact.company}
                            </span>
                          )}
                          {contact.role && (
                            <span className="flex items-center gap-1">
                              <Briefcase className="h-3 w-3" />
                              {contact.role}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {contact.email}
                          </span>
                        </div>
                        {contact.notes && (
                          <p className="text-xs text-muted-foreground/70 max-w-lg">{contact.notes}</p>
                        )}
                        <div className="flex flex-wrap gap-1 pt-1">
                          {contact.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-[10px]">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted/15 hover:text-foreground">
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </AnimatedSection>

      {/* Quick Actions */}
      <AnimatedSection delay={0.1}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid gap-2 text-xs md:grid-cols-4">
              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-muted/15 p-3 text-left transition-colors hover:bg-muted/25">
                <Mail className="h-4 w-4 text-indigo-400" />
                <span>Email Selected</span>
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-muted/15 p-3 text-left transition-colors hover:bg-muted/25">
                <Calendar className="h-4 w-4 text-emerald-400" />
                <span>Schedule Follow-up</span>
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-muted/15 p-3 text-left transition-colors hover:bg-muted/25">
                <DollarSign className="h-4 w-4 text-amber-400" />
                <span>Log Deal</span>
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-muted/15 p-3 text-left transition-colors hover:bg-muted/25">
                <Users className="h-4 w-4 text-pink-400" />
                <span>Export Contacts</span>
              </button>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}
