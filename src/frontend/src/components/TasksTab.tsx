import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { CheckSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddTask,
  useDeleteTask,
  useTasks,
  useToggleTask,
} from "../hooks/useQueries";

interface TasksTabProps {
  leadId: bigint;
}

export function TasksTab({ leadId }: TasksTabProps) {
  const [title, setTitle] = useState("");
  const { data: tasks, isLoading } = useTasks(leadId);
  const addTask = useAddTask();
  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();

  const handleAdd = async () => {
    if (!title.trim()) return;
    try {
      await addTask.mutateAsync({ leadId, title: title.trim() });
      setTitle("");
      toast.success("Task added");
    } catch {
      toast.error("Failed to add task");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a task..."
          className="flex-1"
          data-ocid="tasks.input"
        />
        <Button
          onClick={handleAdd}
          disabled={!title.trim() || addTask.isPending}
          size="sm"
          data-ocid="tasks.submit_button"
        >
          Add
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="tasks.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : tasks && tasks.length > 0 ? (
        <div className="space-y-1">
          {tasks.map((task, i) => (
            <div
              key={task.id.toString()}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/40 group animate-fade-in"
              data-ocid={`tasks.item.${i + 1}`}
            >
              <Checkbox
                checked={task.isDone}
                onCheckedChange={() =>
                  toggleTask.mutateAsync({ id: task.id, leadId })
                }
                data-ocid={`tasks.checkbox.${i + 1}`}
              />
              <span
                className={cn(
                  "flex-1 text-sm",
                  task.isDone && "line-through text-muted-foreground",
                )}
              >
                {task.title}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                onClick={() => deleteTask.mutateAsync({ id: task.id, leadId })}
                data-ocid={`tasks.delete_button.${i + 1}`}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="text-center py-8 text-muted-foreground"
          data-ocid="tasks.empty_state"
        >
          <CheckSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No tasks yet. Add one above.</p>
        </div>
      )}
    </div>
  );
}
