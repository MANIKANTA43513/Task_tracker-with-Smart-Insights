import { Card } from "@/components/ui/card";
import { Brain, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";

interface Task {
  id: string;
  priority: string;
  status: string;
  due_date: string;
}

interface InsightsPanelProps {
  tasks: Task[];
}

export const InsightsPanel = ({ tasks }: InsightsPanelProps) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const openTasks = totalTasks - completedTasks;
  const highPriorityTasks = tasks.filter(
    (t) => t.priority === "high" && t.status !== "completed"
  ).length;

  const dueSoonTasks = tasks.filter((t) => {
    const dueDate = new Date(t.due_date);
    const twoDaysFromNow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return dueDate <= twoDaysFromNow && t.status !== "completed";
  }).length;

  const overdueTasks = tasks.filter((t) => {
    const dueDate = new Date(t.due_date);
    return dueDate < new Date() && t.status !== "completed";
  }).length;

  const priorityDistribution = {
    high: tasks.filter((t) => t.priority === "high").length,
    medium: tasks.filter((t) => t.priority === "medium").length,
    low: tasks.filter((t) => t.priority === "low").length,
  };

  const dominantPriority = Object.entries(priorityDistribution).reduce((a, b) =>
    a[1] > b[1] ? a : b
  )[0];

  const generateInsightMessage = () => {
    if (totalTasks === 0) return "No tasks yet. Create your first task to get started!";
    
    let message = `You have ${openTasks} open task${openTasks !== 1 ? "s" : ""}`;
    
    if (highPriorityTasks > 0) {
      message += `, with ${highPriorityTasks} marked as high priority`;
    }
    
    if (overdueTasks > 0) {
      message += `. ⚠️ ${overdueTasks} task${overdueTasks !== 1 ? "s are" : " is"} overdue`;
    } else if (dueSoonTasks > 0) {
      message += `. ${dueSoonTasks} task${dueSoonTasks !== 1 ? "s are" : " is"} due within 2 days`;
    }
    
    if (totalTasks > 3) {
      message += `. Most tasks are ${dominantPriority} priority`;
    }
    
    message += ".";
    return message;
  };

  const stats = [
    {
      label: "Total Tasks",
      value: totalTasks,
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Open Tasks",
      value: openTasks,
      icon: AlertCircle,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-100 dark:bg-amber-950",
    },
    {
      label: "Completed",
      value: completedTasks,
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-950",
    },
    {
      label: "High Priority",
      value: highPriorityTasks,
      icon: AlertCircle,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-100 dark:bg-red-950",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <Brain className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">Smart Insights</h3>
            <p className="text-sm leading-relaxed opacity-95">{generateInsightMessage()}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4 text-center">
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${stat.bgColor} mb-2`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold mb-1">{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </Card>
        ))}
      </div>
    </div>
  );
};