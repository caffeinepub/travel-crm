import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { StickyNote, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddNote, useDeleteNote, useNotes } from "../hooks/useQueries";
import { formatDateTime } from "../lib/helpers";

interface NotesTabProps {
  leadId: bigint;
  username: string;
}

export function NotesTab({ leadId, username }: NotesTabProps) {
  const [content, setContent] = useState("");
  const { data: notes, isLoading } = useNotes(leadId);
  const addNote = useAddNote();
  const deleteNote = useDeleteNote();

  const handleAdd = async () => {
    if (!content.trim()) return;
    try {
      await addNote.mutateAsync({
        leadId,
        content: content.trim(),
        createdBy: username,
      });
      setContent("");
      toast.success("Note added");
    } catch {
      toast.error("Failed to add note");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteNote.mutateAsync({ id, leadId });
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          placeholder="Write a note about this lead..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="resize-none min-h-[80px]"
          data-ocid="notes.textarea"
        />
        <Button
          onClick={handleAdd}
          disabled={!content.trim() || addNote.isPending}
          size="sm"
          data-ocid="notes.submit_button"
        >
          Add Note
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="notes.loading_state">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : notes && notes.length > 0 ? (
        <div className="space-y-2">
          {notes.map((note, i) => (
            <div
              key={note.id.toString()}
              className="flex gap-3 p-3 bg-muted/40 rounded-lg border border-border animate-fade-in"
              data-ocid={`notes.item.${i + 1}`}
            >
              <StickyNote className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-muted-foreground">
                    {note.createdBy} · {formatDateTime(note.createdAt)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(note.id)}
                    data-ocid={`notes.delete_button.${i + 1}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="text-center py-8 text-muted-foreground"
          data-ocid="notes.empty_state"
        >
          <StickyNote className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No notes yet. Add your first note above.</p>
        </div>
      )}
    </div>
  );
}
