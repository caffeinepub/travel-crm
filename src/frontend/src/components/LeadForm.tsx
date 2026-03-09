import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Category, Status } from "../backend.d";
import type { Lead } from "../backend.d";
import type { LeadFormData } from "../hooks/useQueries";
import { AGENTS, dateToTimestamp, timestampToDateInput } from "../lib/helpers";

interface LeadFormProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Lead;
  isAdmin: boolean;
  onSubmit: (data: LeadFormData) => Promise<void>;
}

const defaultForm = (): LeadFormData => ({
  name: "",
  email: "",
  phone: "",
  travelDate: BigInt(0),
  destination: "",
  budget: BigInt(0),
  pax: BigInt(1),
  childCount: BigInt(0),
  infantCount: BigInt(0),
  category: Category.package_,
  status: Status.cold,
  assignedTo: "",
});

export function LeadForm({
  open,
  onOpenChange,
  initial,
  isAdmin,
  onSubmit,
}: LeadFormProps) {
  const [form, setForm] = useState<LeadFormData>(() =>
    initial
      ? {
          name: initial.name,
          email: initial.email,
          phone: initial.phone,
          travelDate: initial.travelDate,
          destination: initial.destination,
          budget: initial.budget,
          pax: initial.pax,
          childCount: initial.childCount,
          infantCount: initial.infantCount,
          category: initial.category,
          status: initial.status,
          assignedTo: initial.assignedTo,
        }
      : defaultForm(),
  );
  const [loading, setLoading] = useState(false);

  const set = (
    key: keyof LeadFormData,
    value: LeadFormData[keyof LeadFormData],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.destination) return;
    setLoading(true);
    try {
      await onSubmit(form);
      onOpenChange(false);
      setForm(defaultForm());
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        data-ocid="lead.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {initial ? "Edit Lead" : "Add New Lead"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 py-2">
          <div className="col-span-2">
            <Label
              htmlFor="lf-name"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Name *
            </Label>
            <Input
              id="lf-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Guest name"
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-phone"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Phone *
            </Label>
            <Input
              id="lf-phone"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+91 9876543210"
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-email"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Email
            </Label>
            <Input
              id="lf-email"
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="email@example.com"
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-dest"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Destination *
            </Label>
            <Input
              id="lf-dest"
              value={form.destination}
              onChange={(e) => set("destination", e.target.value)}
              placeholder="Bali, Dubai..."
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-date"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Travel Date *
            </Label>
            <Input
              id="lf-date"
              type="date"
              value={timestampToDateInput(form.travelDate)}
              onChange={(e) =>
                set("travelDate", dateToTimestamp(e.target.value))
              }
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-budget"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Budget (₹)
            </Label>
            <Input
              id="lf-budget"
              type="number"
              value={form.budget.toString()}
              onChange={(e) => set("budget", BigInt(e.target.value || "0"))}
              placeholder="50000"
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-pax"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Adults *
            </Label>
            <Input
              id="lf-pax"
              type="number"
              min="1"
              value={form.pax.toString()}
              onChange={(e) => set("pax", BigInt(e.target.value || "1"))}
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-child"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Child (2-11yr)
            </Label>
            <Input
              id="lf-child"
              type="number"
              min="0"
              value={form.childCount.toString()}
              onChange={(e) => set("childCount", BigInt(e.target.value || "0"))}
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label
              htmlFor="lf-infant"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Infant (0-2yr)
            </Label>
            <Input
              id="lf-infant"
              type="number"
              min="0"
              value={form.infantCount.toString()}
              onChange={(e) =>
                set("infantCount", BigInt(e.target.value || "0"))
              }
              className="mt-1"
              data-ocid="lead.input"
            />
          </div>

          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Category *
            </Label>
            <Select
              value={form.category}
              onValueChange={(v) => set("category", v as Category)}
            >
              <SelectTrigger className="mt-1" data-ocid="lead.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Category.package_}>Package</SelectItem>
                <SelectItem value={Category.flight}>Flight</SelectItem>
                <SelectItem value={Category.visa}>Visa</SelectItem>
                <SelectItem value={Category.hotel}>Hotel</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Status *
            </Label>
            <Select
              value={form.status}
              onValueChange={(v) => set("status", v as Status)}
            >
              <SelectTrigger className="mt-1" data-ocid="lead.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={Status.cold}>Cold</SelectItem>
                <SelectItem value={Status.interested}>Interested</SelectItem>
                <SelectItem value={Status.travelLater}>Travel Later</SelectItem>
                <SelectItem value={Status.itineraryShared}>
                  Itinerary Shared
                </SelectItem>
                <SelectItem value={Status.confirmed}>Confirmed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isAdmin && (
            <div className="col-span-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Assign To
              </Label>
              <Select
                value={form.assignedTo || "unassigned"}
                onValueChange={(v) =>
                  set("assignedTo", v === "unassigned" ? "" : v)
                }
              >
                <SelectTrigger className="mt-1" data-ocid="lead.select">
                  <SelectValue placeholder="Select agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {AGENTS.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-ocid="lead.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            data-ocid="lead.submit_button"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initial ? "Save Changes" : "Add Lead"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
