import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  due_date: string;
  created_at: string;
}

interface TaskCardProps {
  task: Task;
  onUpdateStatus: (id: string, status: string) => void;
  onUpdatePriority: (id: string, priority: string) => void;
}

const priorityColors = {
  high: "priority-badge-high",
  medium: "priority-badge-medium",
  low: "priority-badge-low",
};

const statusEmojis = {
  todo: "📋",
  "in-progress": "⏳",
  completed: "✅",
};

export const TaskCard = ({ task, onUpdateStatus, onUpdatePriority }: TaskCardProps) => {
  const dueDate = new Date(task.due_date);
  const isOverdue = dueDate < new Date() && task.status !== "completed";
  const dueSoon = dueDate < new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) && task.status !== "completed";

  return (
    <div className="task-card">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg mb-1 truncate">{task.title}</h3>
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{task.description}</p>
          )}
        </div>
        <Badge className={cn("border", priorityColors[task.priority as keyof typeof priorityColors])}>
          {task.priority}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
        <div className={cn(
          "flex items-center gap-1.5",
          isOverdue ? "text-red-600 dark:text-red-400 font-medium" : 
          dueSoon ? "text-amber-600 dark:text-amber-400" : 
          "text-muted-foreground"
        )}>
          <Calendar className="h-4 w-4" />
          <span>{format(dueDate, "MMM d, yyyy")}</span>
          {isOverdue && <span className="text-xs">(Overdue)</span>}
          {dueSoon && !isOverdue && <span className="text-xs">(Due soon)</span>}
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{format(new Date(task.created_at), "MMM d")}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-[140px]">
          <Select value={task.status} onValueChange={(value) => onUpdateStatus(task.id, value)}>
            <SelectTrigger className="h-9">
              <SelectValue>
                <span className="flex items-center gap-2">
                  <span>{statusEmojis[task.status as keyof typeof statusEmojis]}</span>
                  <span className="capitalize">{task.status.replace('-', ' ')}</span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todo">📋 To Do</SelectItem>
              <SelectItem value="in-progress">⏳ In Progress</SelectItem>
              <SelectItem value="completed">✅ Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[120px]">
          <Select value={task.priority} onValueChange={(value) => onUpdatePriority(task.id, value)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">🟢 Low</SelectItem>
              <SelectItem value="medium">🟡 Medium</SelectItem>
              <SelectItem value="high">🔴 High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};