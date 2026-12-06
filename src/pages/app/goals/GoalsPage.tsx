import { useState, useMemo } from "react";
import { useGoals } from "@/hooks/useGoals";
import { GoalCard, type GoalItem } from "@/components/goals/GoalCard";
import { GoalDialog, GOAL_CATEGORIES } from "@/components/goals/GoalDialog";
import { Button } from "@/components/ui/button";
import { AppPageBody, AppPageHeader } from "@/components/app/AppPage";
import { CollectionEmpty, CollectionGrid, CollectionLoading, CollectionSearch } from "@/components/app/AppCollection";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  Target,
  Plus,
  CheckCircle2,
  Clock,
  PauseCircle,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type { Id } from "@/convex/_generated/dataModel";

export function GoalsPage() {
  const {
    goals,
    createGoal,
    updateGoal,
    removeGoal,
    toggleMilestone,
    addMilestone,
    removeMilestone,
    suggestMilestones,
  } = useGoals();

  const [activeTab, setActiveTab] = useState<"in_progress" | "completed" | "paused" | "all">("in_progress");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<GoalItem | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<Id<"goals"> | null>(null);

  // Statistics calculation
  const stats = useMemo(() => {
    if (!goals) return { total: 0, inProgress: 0, completed: 0, paused: 0, globalProgress: 0 };

    const goalList = goals as GoalItem[];
    const total = goalList.length;
    const inProgress = goalList.filter((g) => g.status === "in_progress").length;
    const completed = goalList.filter((g) => g.status === "completed").length;
    const paused = goalList.filter((g) => g.status === "paused").length;

    let totalMilestones = 0;
    let completedMilestones = 0;

    for (const g of goalList) {
      for (const m of g.milestones) {
        totalMilestones++;
        if (m.completed) completedMilestones++;
      }
    }

    const globalProgress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

    return { total, inProgress, completed, paused, globalProgress };
  }, [goals]);

  // Filtered goals
  const filteredGoals = useMemo(() => {
    if (!goals) return [];

    return (goals as GoalItem[]).filter((goal) => {
      // Tab filter
      if (activeTab !== "all" && goal.status !== activeTab) {
        return false;
      }

      // Category filter
      if (selectedCategory && goal.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesTitle = goal.title.toLowerCase().includes(query);
        const matchesDesc = goal.description?.toLowerCase().includes(query);
        const matchesCategory = goal.category?.toLowerCase().includes(query);
        return matchesTitle || matchesDesc || matchesCategory;
      }

      return true;
    });
  }, [goals, activeTab, selectedCategory, searchQuery]);

  const handleOpenCreate = () => {
    setGoalToEdit(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (goal: GoalItem) => {
    setGoalToEdit(goal);
    setDialogOpen(true);
  };

  const handleDialogSubmit = async (data: {
    title: string;
    description?: string;
    category?: string;
    status?: "in_progress" | "completed" | "paused";
    targetDate?: string;
    milestones?: string[];
  }) => {
    if (goalToEdit) {
      await updateGoal({
        goalId: goalToEdit._id,
        title: data.title,
        description: data.description,
        category: data.category,
        status: data.status,
        targetDate: data.targetDate,
      });
      toast.success("Objetivo actualizado.");
    } else {
      await createGoal({
        title: data.title,
        description: data.description,
        category: data.category,
        targetDate: data.targetDate,
        milestones: data.milestones,
      });
      toast.success("Objetivo creado con éxito.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!goalToDelete) return;
    try {
      await removeGoal({ goalId: goalToDelete });
      toast.success("Objetivo eliminado.");
      setGoalToDelete(null);
    } catch {
      toast.error("No se pudo eliminar el objetivo.");
    }
  };

  const handleStatusChange = async (
    goalId: Id<"goals">,
    status: "in_progress" | "completed" | "paused"
  ) => {
    try {
      await updateGoal({ goalId, status });
      toast.success(
        status === "completed"
          ? "¡Felicitaciones por cumplir este objetivo!"
          : status === "paused"
          ? "Objetivo pausado."
          : "Objetivo reactivado."
      );
    } catch {
      toast.error("No se pudo actualizar el estado.");
    }
  };

  const handleSuggestMilestones = async (params: {
    title: string;
    description?: string;
    category?: string;
  }) => {
    return await suggestMilestones(params);
  };

  return (
    <>
      <AppPageHeader
        icon={Target}
        title="Objetivos"
        description="Metas medibles y alcanzables para acompañar tu proceso terapéutico."
        action={
          <Button onClick={handleOpenCreate} className="gap-1.5 shadow-xs max-md:min-h-11">
            <Plus aria-hidden="true" />
            Nuevo objetivo
          </Button>
        }
      />

      <AppPageBody>
        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl border border-border/60 bg-card/60 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary dark:text-teal-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">En curso</p>
              <p className="text-xl font-heading font-semibold text-foreground">{stats.inProgress}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border/60 bg-card/60 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Cumplidos</p>
              <p className="text-xl font-heading font-semibold text-foreground">{stats.completed}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border/60 bg-card/60 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <PauseCircle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">En pausa</p>
              <p className="text-xl font-heading font-semibold text-foreground">{stats.paused}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border/60 bg-card/60 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-500/10 text-primary dark:text-teal-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Avance global</p>
              <p className="text-xl font-heading font-semibold text-foreground">{stats.globalProgress}%</p>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-1">
          <Tabs
            value={activeTab}
            onValueChange={(val) => setActiveTab(val as typeof activeTab)}
            className="w-full sm:w-auto"
          >
            <TabsList aria-label="Estado del objetivo" className="grid w-full grid-cols-4 sm:flex">
              <TabsTrigger value="in_progress">En curso</TabsTrigger>
              <TabsTrigger value="completed">Cumplidos</TabsTrigger>
              <TabsTrigger value="paused">En pausa</TabsTrigger>
              <TabsTrigger value="all">Todos</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <CollectionSearch label="Buscar objetivos" value={searchQuery} onChange={setSearchQuery} className="flex-1 sm:w-64" />

            {selectedCategory && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedCategory(null)}
                className="text-xs text-muted-foreground hover:text-foreground h-9"
              >
                Limpiar filtro
              </Button>
            )}
          </div>
        </div>

        {/* Categories Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-muted-foreground mr-1 text-[11px] uppercase tracking-wider">Áreas:</span>
          {GOAL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(isSelected ? null : cat)}
                className={`px-2.5 py-1 rounded-full text-xs transition-colors shrink-0 border ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/40 hover:bg-muted text-muted-foreground border-border/50"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Goals Grid */}
        {goals === undefined ? (
          <CollectionLoading label="Cargando objetivos…" />
        ) : filteredGoals.length > 0 ? (
          <CollectionGrid>
            {filteredGoals.map((goal) => (
              <GoalCard
                key={goal._id}
                goal={goal as GoalItem}
                onEdit={handleOpenEdit}
                onDelete={(id) => setGoalToDelete(id)}
                onStatusChange={handleStatusChange}
                onToggleMilestone={(goalId, milestoneId) => toggleMilestone({ goalId, milestoneId })}
                onAddMilestone={(goalId, title) => addMilestone({ goalId, title })}
                onRemoveMilestone={(goalId, milestoneId) => removeMilestone({ goalId, milestoneId })}
              />
            ))}
          </CollectionGrid>
        ) : (
          <CollectionEmpty
            icon={Target}
            title={goals.length ? "No hay objetivos con este filtro" : "Aún no tenés objetivos definidos"}
            description={goals.length
              ? "Probá cambiando la búsqueda, el área o la pestaña."
              : "Definí una meta para tu proceso personal y registrá los pasos que te acercan a cumplirla."}
            action={goals.length ? (
              <Button variant="outline" onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
                setActiveTab("all");
              }}>
                Ver todos los objetivos
              </Button>
            ) : (
              <Button onClick={handleOpenCreate}><Plus aria-hidden="true" />Crear mi primer objetivo</Button>
            )}
          />
        )}
      </AppPageBody>

      {/* Goal Dialog */}
      <GoalDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        goalToEdit={goalToEdit}
        onSubmit={handleDialogSubmit}
        onSuggestMilestones={handleSuggestMilestones}
      />

      {/* Delete Confirmation Alert */}
      <AlertDialog open={!!goalToDelete} onOpenChange={(open) => !open && setGoalToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">¿Eliminar objetivo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminarán los pasos registrados, pero las notas asociadas no se borrarán, solo quedarán desvinculadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default GoalsPage;
