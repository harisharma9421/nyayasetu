import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { useLocation } from "react-router-dom";

type Step = {
  order: number;
  title: string;
  description: string;
  estimatedDays?: number;
  actor?: string;
};

const CaseTimelinePage = () => {
  const [steps, setSteps] = useState<Step[]>([]);
  const { toast } = useToast();
  const location = useLocation();

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(location.search);
      const issueIdFromQuery = params.get("issueId");
      const issueId = issueIdFromQuery || sessionStorage.getItem("nyayasetu_last_issue_id");
      if (!issueId) return;

      try {
        const res = await apiFetch<{ timeline: Step[] }>(`/issues/${issueId}/timeline`);
        setSteps(res.data.timeline);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load timeline";
        toast({
          title: "Could not load timeline",
          description: message,
          variant: "destructive"
        });
      }
    };
    void run();
  }, [location.search, toast]);

  return (
    <Layout>
      <div className="container py-10 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Case Timeline Simulator</h1>
          <p className="text-muted-foreground mb-10">
            Understand what typically happens after you act on your civic issue.
          </p>

          {steps.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Run an issue analysis first so NyayaSetu can generate a tailored procedure timeline.
            </p>
          )}

          {steps.length > 0 && (
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
              <div className="space-y-6">
                {steps.map((item, i) => (
                  <motion.div
                    key={item.order ?? i}
                    className="relative flex gap-5"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="relative z-10 h-12 w-12 rounded-full flex items-center justify-center shrink-0 bg-primary text-primary-foreground">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div className="flex-1 rounded-xl border p-5 border-border bg-card">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          Step {item.order}
                        </span>
                        {item.estimatedDays != null && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            Approx. {item.estimatedDays} days
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold mt-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default CaseTimelinePage;
