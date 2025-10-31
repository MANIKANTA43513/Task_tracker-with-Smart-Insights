import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TaskForm } from "@/components/TaskForm";
import { TaskList } from "@/components/TaskList";
import { InsightsPanel } from "@/components/InsightsPanel";
import { toast } from "sonner";
import { CheckSquare } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  due_date: string;
  created_at: string;
}

const Index = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("due_date_asc");

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Task[];
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (newTask: {
      title: string;
      description: string;
      priority: string;
      status: string;
      due_date: string;
    }) => {
      const { data, error } = await supabase.from("tasks").insert([newTask]).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created successfully!");
    },
    onError: (error) => {
      toast.error("Failed to create task: " + error.message);
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      const { data, error } = await supabase.from("tasks").update(updates).eq("id", id).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task updated successfully!");
    },
    onError: (error) => {
      toast.error("Failed to update task: " + error.message);
    },
  });

  const filteredAndSortedTasks = tasks
    .filter((task) => statusFilter === "all" || task.status === statusFilter)
    .filter((task) => priorityFilter === "all" || task.priority === priorityFilter)
    .sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      
      switch (sortBy) {
        case "due_date_asc":
          return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
        case "due_date_desc":
          return new Date(b.due_date).getTime() - new Date(a.due_date).getTime();
        case "created_desc":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "created_asc":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "priority":
          return priorityOrder[b.priority as keyof typeof priorityOrder] - 
                 priorityOrder[a.priority as keyof typeof priorityOrder];
        default:
          return 0;
      }
    });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
              <CheckSquare className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                Task Tracker
              </h1>
              <p className="text-sm text-muted-foreground">with Smart Insights</p>
            </div>
          </div>
        </header>

        <div className="space-y-8">
          <InsightsPanel tasks={tasks} />
          
          <TaskForm
            onSubmit={(task) => createTaskMutation.mutate(task)}
            isLoading={createTaskMutation.isPending}
          />

          <div>
            <h2 className="text-2xl font-semibold mb-4">Your Tasks</h2>
            <TaskList
              tasks={filteredAndSortedTasks}
              onUpdateStatus={(id, status) =>
                updateTaskMutation.mutate({ id, updates: { status } })
              }
              onUpdatePriority={(id, priority) =>
                updateTaskMutation.mutate({ id, updates: { priority } })
              }
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={setPriorityFilter}
              sortBy={sortBy}
              onSortByChange={setSortBy}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;