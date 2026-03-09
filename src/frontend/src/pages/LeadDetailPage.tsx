import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
  Edit,
  Globe,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { LeadForm } from "../components/LeadForm";
import { NotesTab } from "../components/NotesTab";
import { RemindersTab } from "../components/RemindersTab";
import { TasksTab } from "../components/TasksTab";
import { useDeleteLead, useLead, useUpdateLead } from "../hooks/useQueries";
import type { LeadFormData } from "../hooks/useQueries";
import {
  categoryClass,
  categoryLabel,
  formatDate,
  statusClass,
  statusLabel,
} from "../lib/helpers";

interface LeadDetailPageProps {
  leadId: bigint;
  isAdmin: boolean;
  username: string;
  onBack: () => void;
}

export function LeadDetailPage({
  leadId,
  isAdmin,
  username,
  onBack,
}: LeadDetailPageProps) {
  const { data: lead, isLoading } = useLead(leadId);
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleUpdate = async (data: LeadFormData) => {
    try {
      await updateLead.mutateAsync({ id: leadId, data });
      toast.success("Lead updated");
    } catch {
      toast.error("Failed to update");
      throw new Error("Failed");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteLead.mutateAsync(leadId);
      toast.success("Lead deleted");
      onBack();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const paxText = lead
    ? [
        `${lead.pax} Adult${lead.pax > 1 ? "s" : ""}`,
        lead.childCount > 0
          ? `${lead.childCount} Child${lead.childCount > 1 ? "ren" : ""}`
          : null,
        lead.infantCount > 0
          ? `${lead.infantCount} Infant${lead.infantCount > 1 ? "s" : ""}`
          : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onBack}
            data-ocid="nav.button"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "oklch(0.42 0.12 200)" }}
            >
              <Globe className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-base truncate">
              {isLoading ? "Loading..." : lead?.name}
            </span>
          </div>
          {!isLoading && lead && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
                data-ocid="lead.edit_button"
                className="gap-1"
              >
                <Edit className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 text-destructive hover:text-destructive border-destructive/30 hover:border-destructive"
                onClick={() => setDeleteOpen(true)}
                data-ocid="lead.delete_button"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        {isLoading ? (
          <div className="space-y-3" data-ocid="lead.loading_state">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        ) : lead ? (
          <div className="space-y-4 animate-fade-in">
            {/* Lead info card */}
            <div className="bg-card border border-border rounded-xl p-5 shadow-card">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryClass(lead.category)}`}
                >
                  {categoryLabel(lead.category)}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusClass(lead.status)}`}
                >
                  {statusLabel(lead.status)}
                </span>
              </div>

              <h1 className="font-display font-black text-2xl mb-4">
                {lead.name}
              </h1>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoRow
                  icon={<Phone className="h-4 w-4" />}
                  label="Phone"
                  value={lead.phone}
                />
                <InfoRow
                  icon={<Mail className="h-4 w-4" />}
                  label="Email"
                  value={lead.email || "—"}
                />
                <InfoRow
                  icon={<MapPin className="h-4 w-4" />}
                  label="Destination"
                  value={lead.destination}
                />
                <InfoRow
                  icon={<Calendar className="h-4 w-4" />}
                  label="Travel Date"
                  value={formatDate(lead.travelDate)}
                />
                <InfoRow
                  icon={<Users className="h-4 w-4" />}
                  label="Passengers"
                  value={paxText}
                />
                <InfoRow
                  icon={<IndianRupee className="h-4 w-4" />}
                  label="Budget"
                  value={
                    lead.budget > 0
                      ? `₹${Number(lead.budget).toLocaleString("en-IN")}`
                      : "—"
                  }
                />
                {lead.assignedTo && (
                  <InfoRow
                    icon={<UserCheck className="h-4 w-4" />}
                    label="Assigned To"
                    value={lead.assignedTo}
                  />
                )}
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="notes" className="">
              <TabsList className="w-full">
                <TabsTrigger
                  value="notes"
                  className="flex-1"
                  data-ocid="lead.tab"
                >
                  Notes
                </TabsTrigger>
                <TabsTrigger
                  value="reminders"
                  className="flex-1"
                  data-ocid="lead.tab"
                >
                  Reminders
                </TabsTrigger>
                <TabsTrigger
                  value="tasks"
                  className="flex-1"
                  data-ocid="lead.tab"
                >
                  Tasks
                </TabsTrigger>
              </TabsList>
              <TabsContent value="notes" className="mt-4">
                <NotesTab leadId={lead.id} username={username} />
              </TabsContent>
              <TabsContent value="reminders" className="mt-4">
                <RemindersTab leadId={lead.id} />
              </TabsContent>
              <TabsContent value="tasks" className="mt-4">
                <TasksTab leadId={lead.id} />
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          <div
            className="text-center py-20 text-muted-foreground"
            data-ocid="lead.error_state"
          >
            <p className="font-semibold">Lead not found</p>
            <Button variant="outline" onClick={onBack} className="mt-4">
              Go Back
            </Button>
          </div>
        )}
      </main>

      {lead && (
        <LeadForm
          open={editOpen}
          onOpenChange={setEditOpen}
          initial={lead}
          isAdmin={isAdmin}
          onSubmit={handleUpdate}
        />
      )}

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent data-ocid="lead.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{lead?.name}</strong>?
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="lead.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
              data-ocid="lead.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 text-primary flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
