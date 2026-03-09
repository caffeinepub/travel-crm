import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe, LogOut, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Lead } from "../backend.d";
import { Category, Status } from "../backend.d";
import { LeadCard } from "../components/LeadCard";
import { LeadForm } from "../components/LeadForm";
import {
  useAllLeads,
  useCreateLead,
  useMyLeads,
  useUpdateLead,
} from "../hooks/useQueries";
import type { LeadFormData } from "../hooks/useQueries";
import { AGENTS } from "../lib/helpers";

interface DashboardPageProps {
  isAdmin: boolean;
  username: string;
  onLeadClick: (id: bigint) => void;
  onLogout: () => void;
}

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: Category.package_, label: "Package" },
  { value: Category.flight, label: "Flight" },
  { value: Category.visa, label: "Visa" },
  { value: Category.hotel, label: "Hotel" },
];

const STATUSES = [
  { value: "all", label: "All" },
  { value: Status.cold, label: "Cold" },
  { value: Status.interested, label: "Interested" },
  { value: Status.travelLater, label: "Travel Later" },
  { value: Status.itineraryShared, label: "Itinerary Shared" },
  { value: Status.confirmed, label: "Confirmed" },
];

export function DashboardPage({
  isAdmin,
  username,
  onLeadClick,
  onLogout,
}: DashboardPageProps) {
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [agentFilter, setAgentFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);

  const allLeadsQuery = useAllLeads();
  const myLeadsQuery = useMyLeads();
  const createLead = useCreateLead();
  const updateLead = useUpdateLead();

  const leadsQuery = isAdmin ? allLeadsQuery : myLeadsQuery;
  const leads = leadsQuery.data ?? [];

  const filtered = leads.filter((l) => {
    if (category !== "all" && l.category !== category) return false;
    if (status !== "all" && l.status !== status) return false;
    if (isAdmin && agentFilter !== "all" && l.assignedTo !== agentFilter)
      return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !l.name.toLowerCase().includes(q) &&
        !l.phone.toLowerCase().includes(q) &&
        !l.destination.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });

  const handleCreate = async (data: LeadFormData) => {
    try {
      await createLead.mutateAsync(data);
      toast.success("Lead added successfully");
    } catch {
      toast.error("Failed to add lead");
      throw new Error("Failed");
    }
  };

  const handleUpdate = async (data: LeadFormData) => {
    if (!editLead) return;
    try {
      await updateLead.mutateAsync({ id: editLead.id, data });
      toast.success("Lead updated");
      setEditLead(null);
    } catch {
      toast.error("Failed to update lead");
      throw new Error("Failed");
    }
  };

  const countByStatus = (s: Status) =>
    leads.filter((l) => l.status === s).length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "oklch(0.42 0.12 200)" }}
            >
              <Globe className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-base hidden sm:block">
              Travel CRM
            </span>
          </div>

          <div className="flex-1 max-w-xs">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-sm"
                data-ocid="dashboard.search_input"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: "oklch(0.42 0.12 200)" }}
              >
                {username.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium">{username}</span>
              {isAdmin && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  Admin
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onLogout}
              data-ocid="nav.button"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-4">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4">
          {[
            { s: Status.cold, label: "Cold", cls: "status-cold" },
            {
              s: Status.interested,
              label: "Interested",
              cls: "status-interested",
            },
            {
              s: Status.travelLater,
              label: "Travel Later",
              cls: "status-travel-later",
            },
            {
              s: Status.itineraryShared,
              label: "Itinerary Shared",
              cls: "status-itinerary",
            },
            {
              s: Status.confirmed,
              label: "Confirmed",
              cls: "status-confirmed",
            },
          ].map(({ s, label, cls }) => (
            <button
              type="button"
              key={s}
              className={`rounded-lg p-2.5 text-left ${cls} cursor-pointer hover:opacity-90 transition-opacity`}
              onClick={() => setStatus(status === s ? "all" : s)}
              data-ocid="dashboard.tab"
            >
              <div className="text-xl font-display font-black">
                {countByStatus(s)}
              </div>
              <div className="text-[11px] font-semibold opacity-80">
                {label}
              </div>
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />

          {/* Category tabs */}
          <div className="flex gap-1 flex-wrap">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  category === c.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-secondary"
                }`}
                data-ocid="dashboard.tab"
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="w-px h-4 bg-border hidden sm:block" />

          {/* Status filter */}
          <div className="flex gap-1 flex-wrap">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s.value}
                onClick={() => setStatus(s.value)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  status === s.value
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:bg-secondary"
                }`}
                data-ocid="dashboard.tab"
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Agent filter (admin only) */}
          {isAdmin && (
            <>
              <div className="w-px h-4 bg-border hidden sm:block" />
              <div className="flex gap-1">
                {["all", ...AGENTS].map((a) => (
                  <button
                    type="button"
                    key={a}
                    onClick={() => setAgentFilter(a)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                      agentFilter === a
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-muted-foreground hover:bg-secondary"
                    }`}
                    data-ocid="dashboard.tab"
                  >
                    {a === "all" ? "All Agents" : a}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="ml-auto">
            <Button
              size="sm"
              onClick={() => setAddOpen(true)}
              data-ocid="lead.open_modal_button"
              className="gap-1"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Lead</span>
            </Button>
          </div>
        </div>

        {/* Lead count */}
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-muted-foreground">
            {filtered.length} lead{filtered.length !== 1 ? "s" : ""}
            {search ? ` matching "${search}"` : ""}
          </p>
        </div>

        {/* Leads grid */}
        {leadsQuery.isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
            data-ocid="leads.loading_state"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-muted-foreground"
            data-ocid="leads.empty_state"
          >
            <Globe className="h-12 w-12 mb-3 opacity-20" />
            <p className="font-display font-bold text-lg">No leads found</p>
            <p className="text-sm mt-1">
              Try changing your filters or add a new lead
            </p>
            <Button
              className="mt-4"
              onClick={() => setAddOpen(true)}
              data-ocid="lead.primary_button"
            >
              <Plus className="mr-2 h-4 w-4" /> Add Lead
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((lead, i) => (
              <LeadCard
                key={lead.id.toString()}
                lead={lead}
                isAdmin={isAdmin}
                index={i + 1}
                onClick={() => onLeadClick(lead.id)}
                onEdit={() => setEditLead(lead)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Add Lead Modal */}
      <LeadForm
        open={addOpen}
        onOpenChange={setAddOpen}
        isAdmin={isAdmin}
        onSubmit={handleCreate}
      />

      {/* Edit Lead Modal */}
      {editLead && (
        <LeadForm
          open={!!editLead}
          onOpenChange={(v) => !v && setEditLead(null)}
          initial={editLead}
          isAdmin={isAdmin}
          onSubmit={handleUpdate}
        />
      )}

      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with ♥ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
