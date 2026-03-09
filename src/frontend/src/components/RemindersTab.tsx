import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { AlertTriangle, Bell, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddReminder,
  useDeleteReminder,
  useMarkReminderDone,
  useReminders,
} from "../hooks/useQueries";
import { dateToTimestamp, formatDateTime } from "../lib/helpers";

interface RemindersTabProps {
  leadId: bigint;
}

export function RemindersTab({ leadId }: RemindersTabProps) {
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  const { data: reminders, isLoading } = useReminders(leadId);
  const addReminder = useAddReminder();
  const markDone = useMarkReminderDone();
  const deleteReminder = useDeleteReminder();

  const handleAdd = async () => {
    if (!message.trim() || !date) return;
    try {
      await addReminder.mutateAsync({
        leadId,
        message: message.trim(),
        reminderDate: dateToTimestamp(date),
      });
      setMessage("");
      setDate("");
      toast.success("Reminder set");
    } catch {
      toast.error("Failed to add reminder");
    }
  };

  const handleToggle = async (id: bigint) => {
    try {
      await markDone.mutateAsync({ id, leadId });
    } catch {
      toast.error("Failed to update reminder");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteReminder.mutateAsync({ id, leadId });
      toast.success("Reminder deleted");
    } catch {
      toast.error("Failed to delete reminder");
    }
  };

  const now = Date.now();

  return (
    <div className="space-y-4">
      <div className="p-3 bg-muted/40 rounded-lg border border-border space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <Label
              htmlFor="rm-msg"
              className="text-xs font-semibold text-muted-foreground"
            >
              Message
            </Label>
            <Input
              id="rm-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Follow up call..."
              className="mt-1"
              data-ocid="reminders.input"
            />
          </div>
          <div>
            <Label
              htmlFor="rm-date"
              className="text-xs font-semibold text-muted-foreground"
            >
              Date & Time
            </Label>
            <Input
              id="rm-date"
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1"
              data-ocid="reminders.input"
            />
          </div>
        </div>
        <Button
          onClick={handleAdd}
          disabled={!message.trim() || !date || addReminder.isPending}
          size="sm"
          data-ocid="reminders.submit_button"
        >
          Set Reminder
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="reminders.loading_state">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : reminders && reminders.length > 0 ? (
        <div className="space-y-2">
          {reminders.map((r, i) => {
            const isOverdue = !r.isDone && Number(r.reminderDate) < now;
            return (
              <div
                key={r.id.toString()}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border animate-fade-in",
                  r.isDone
                    ? "bg-muted/20 border-border opacity-60"
                    : isOverdue
                      ? "bg-red-50 border-red-200"
                      : "bg-muted/40 border-border",
                )}
                data-ocid={`reminders.item.${i + 1}`}
              >
                {isOverdue && !r.isDone && (
                  <AlertTriangle className="h-4 w-4 text-destructive flex-shrink-0" />
                )}
                {!isOverdue && (
                  <Bell className="h-4 w-4 text-primary flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      r.isDone && "line-through text-muted-foreground",
                    )}
                  >
                    {r.message}
                  </p>
                  <p
                    className={cn(
                      "text-xs",
                      isOverdue && !r.isDone
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {formatDateTime(r.reminderDate)}
                    {isOverdue && !r.isDone && " · Overdue"}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Switch
                    checked={r.isDone}
                    onCheckedChange={() => handleToggle(r.id)}
                    data-ocid="reminders.switch"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(r.id)}
                    data-ocid={`reminders.delete_button.${i + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="text-center py-8 text-muted-foreground"
          data-ocid="reminders.empty_state"
        >
          <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No reminders yet. Set one above.</p>
        </div>
      )}
    </div>
  );
}
