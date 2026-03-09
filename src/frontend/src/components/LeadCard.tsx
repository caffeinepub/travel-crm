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
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  IndianRupee,
  MapPin,
  MoreVertical,
  Phone,
  UserCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Lead } from "../backend.d";
import { useAssignLead, useDeleteLead } from "../hooks/useQueries";
import {
  AGENTS,
  categoryClass,
  categoryLabel,
  formatDate,
  statusClass,
  statusLabel,
} from "../lib/helpers";

interface LeadCardProps {
  lead: Lead;
  isAdmin: boolean;
  index: number;
  onClick: () => void;
  onEdit: () => void;
}

export function LeadCard({
  lead,
  isAdmin,
  index,
  onClick,
  onEdit,
}: LeadCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const assignLead = useAssignLead();
  const deleteLead = useDeleteLead();

  const ocid = `lead.item.${index}`;

  const handleAssign = async (agent: string) => {
    try {
      await assignLead.mutateAsync({ leadId: lead.id, username: agent });
      toast.success(`Assigned to ${agent}`);
    } catch {
      toast.error("Failed to assign");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteLead.mutateAsync(lead.id);
      toast.success("Lead deleted");
    } catch {
      toast.error("Failed to delete lead");
    }
  };

  const paxText = [
    `${lead.pax}A`,
    lead.childCount > 0 ? `${lead.childCount}C` : null,
    lead.infantCount > 0 ? `${lead.infantCount}I` : null,
  ]
    .filter(Boolean)
    .join(" + ");

  return (
    <>
      <Card
        className="shadow-card hover:shadow-elevated transition-shadow cursor-pointer group animate-fade-in"
        data-ocid={ocid}
        onClick={onClick}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${categoryClass(lead.category)}`}
                >
                  {categoryLabel(lead.category)}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${statusClass(lead.status)}`}
                >
                  {statusLabel(lead.status)}
                </span>
              </div>
              <h3 className="font-display font-bold text-base mt-2 truncate">
                {lead.name}
              </h3>
              <div className="flex items-center gap-1 mt-0.5 text-muted-foreground">
                <Phone className="h-3 w-3 flex-shrink-0" />
                <span className="text-xs truncate">{lead.phone}</span>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 flex-shrink-0"
                  data-ocid="lead.dropdown_menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                  data-ocid="lead.edit_button"
                >
                  Edit
                </DropdownMenuItem>
                {isAdmin &&
                  AGENTS.map((agent) => (
                    <DropdownMenuItem
                      key={agent}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAssign(agent);
                      }}
                    >
                      Assign to {agent}
                    </DropdownMenuItem>
                  ))}
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteOpen(true);
                  }}
                  data-ocid="lead.delete_button"
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 flex-shrink-0 text-primary" />
              <span className="truncate font-medium">{lead.destination}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 flex-shrink-0 text-primary" />
              <span>{formatDate(lead.travelDate)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="h-3 w-3 flex-shrink-0 text-primary" />
              <span>{paxText}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <IndianRupee className="h-3 w-3 flex-shrink-0 text-primary" />
              <span>
                {lead.budget > 0
                  ? Number(lead.budget).toLocaleString("en-IN")
                  : "—"}
              </span>
            </div>
          </div>

          {lead.assignedTo && (
            <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-border">
              <UserCheck className="h-3 w-3 text-primary" />
              <span className="text-xs text-muted-foreground">
                Assigned:{" "}
                <span className="font-semibold text-foreground">
                  {lead.assignedTo}
                </span>
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent data-ocid="lead.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{lead.name}</strong>? This
              action cannot be undone.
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
    </>
  );
}
