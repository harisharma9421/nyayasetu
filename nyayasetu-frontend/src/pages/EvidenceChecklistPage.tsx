import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Upload, FileText } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { useLocation } from "react-router-dom";

const EvidenceChecklistPage = () => {
  const [items, setItems] = useState<{ label: string; hint: string }[]>([]);
  const [checked, setChecked] = useState<boolean[]>([]);
  const { toast } = useToast();
  const location = useLocation();

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(location.search);
      const issueIdFromQuery = params.get("issueId");
      const issueId = issueIdFromQuery || sessionStorage.getItem("nyayasetu_last_issue_id");
      if (!issueId) return;

      try {
        const res = await apiFetch<{ checklists: { items: { label: string; description?: string }[] }[] }>(
          `/issues/${issueId}/evidence`
        );
        const first = res.data.checklists[0];
        if (!first) return;
        const mapped = first.items.map((it) => ({
          label: it.label,
          hint: it.description || ""
        }));
        setItems(mapped);
        setChecked(new Array(mapped.length).fill(false));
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

  const completedCount = checked.filter(Boolean).length;
  const progress = items.length === 0 ? 0 : Math.round((completedCount / items.length) * 100);

  const toggle = (i: number) => {
    const next = [...checked];
    next[i] = !next[i];
    setChecked(next);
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
            {items.map((item, i) => (
              <div key={i} onClick={() => toggle(i)} className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                checked[i] ? "border-success/30 bg-success/5" : "border-border bg-card hover:bg-muted/50"
              }`}>
                <div className={`h-6 w-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  checked[i] ? "bg-success border-success" : "border-border"
                }`}>
                  {checked[i] && <CheckCircle className="h-4 w-4 text-success-foreground" />}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{item.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.hint}</div>
                </div>
                <div className="shrink-0">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground px-3 py-1.5 rounded-lg border border-dashed border-border hover:border-primary hover:text-primary transition-colors">
                    <Upload className="h-3 w-3" /> Upload
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default EvidenceChecklistPage;
