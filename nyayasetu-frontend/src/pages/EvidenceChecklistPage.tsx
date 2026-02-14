import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Upload, FileText } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { useLocation } from "react-router-dom";

type EvidenceItem = {
  id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
};

const EvidenceChecklistPage = () => {
  const [items, setItems] = useState<EvidenceItem[]>([]);
  const { toast } = useToast();
  const location = useLocation();

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(location.search);
      const issueIdFromQuery = params.get("issueId");
      const issueId = issueIdFromQuery || sessionStorage.getItem("nyayasetu_last_issue_id");
      if (!issueId) return;

      try {
        // Use per-case checklist so that completion is persisted and can be
        // surfaced on the dashboard and in the case details view.
        const res = await apiFetch<{ items: EvidenceItem[] }>(`/issues/${issueId}/evidence-checklist`, {
          auth: true
        });
        setItems(res.data.items);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load checklist";
        toast({
          title: "Could not load evidence checklist",
          description: message,
          variant: "destructive"
        });
      }
    };

    void run();
  }, [location.search, toast]);

  const completedCount = items.filter((i) => i.status === "completed").length;
  const progress = items.length === 0 ? 0 : Math.round((completedCount / items.length) * 100);

  const toggle = async (item: EvidenceItem) => {
    const params = new URLSearchParams(location.search);
    const issueIdFromQuery = params.get("issueId");
    const issueId = issueIdFromQuery || sessionStorage.getItem("nyayasetu_last_issue_id");
    if (!issueId) return;

    const nextStatus = item.status === "completed" ? "pending" : "completed";
    // Optimistic update
    setItems((prev) =>
      prev.map((e) => (e.id === item.id ? { ...e, status: nextStatus } : e))
    );

    try {
      await apiFetch(`/issues/${issueId}/evidence-checklist/${item.id}`, {
        method: "PATCH",
        auth: true,
        body: { status: nextStatus }
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update evidence item";
      toast({
        title: "Update failed",
        description: message,
        variant: "destructive"
      });
      // Revert on error
      setItems((prev) =>
        prev.map((e) => (e.id === item.id ? { ...e, status: item.status } : e))
      );
    }
  };

  return (
    <Layout>
      <div className="container py-10 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Evidence Checklist</h1>
          <p className="text-muted-foreground mb-6">Gather all necessary evidence before filing a complaint.</p>

          <div className="rounded-xl border border-border bg-card p-5 shadow-card mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Completion</span>
              <span className="text-sm font-semibold text-primary">{progress}%</span>
            </div>
            <Progress value={progress} className="h-3" />
            <p className="text-xs text-muted-foreground mt-2">{completedCount} of {items.length} items ready</p>
          </div>

          <div className="space-y-3 mb-8">
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Run an issue analysis first so NyayaSetu can suggest a tailored evidence checklist for your situation.
              </p>
            )}
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void toggle(item)}
                className={`w-full text-left flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                  item.status === "completed"
                    ? "border-success/30 bg-success/5"
                    : "border-border bg-card hover:bg-muted/50"
                }`}
              >
                <div className={`h-6 w-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  item.status === "completed" ? "bg-success border-success" : "border-border"
                }`}>
                  {item.status === "completed" && <CheckCircle className="h-4 w-4 text-success-foreground" />}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{item.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.description}</div>
                </div>
                <div className="shrink-0">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground px-3 py-1.5 rounded-lg border border-dashed border-border hover:border-primary hover:text-primary transition-colors">
                    <Upload className="h-3 w-3" /> Upload
                  </div>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default EvidenceChecklistPage;
