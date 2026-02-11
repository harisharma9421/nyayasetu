import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowDown, Heart, Scale, TreePine, CheckCircle, XCircle } from "lucide-react";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { useLocation } from "react-router-dom";

type Impact = {
  legal?: string;
  social?: string;
  civic?: string;
};

const WhatIfPage = () => {
  const [impact, setImpact] = useState<Impact | null>(null);
  const { toast } = useToast();
  const location = useLocation();

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(location.search);
      const issueIdFromQuery = params.get("issueId");
      const issueId = issueIdFromQuery || sessionStorage.getItem("nyayasetu_last_issue_id");
      if (!issueId) return;

      try {
        const res = await apiFetch<{ impactIfIgnored: Impact }>(`/issues/${issueId}/impact`);
        setImpact(res.data.impactIfIgnored);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load impact analysis";
        toast({
          title: "Could not load impact",
          description: message,
          variant: "destructive"
        });
      }
    };
    void run();
  }, [location.search, toast]);

  const comparisons = [
    {
      category: "Health & wellbeing",
      icon: Heart,
      action: "Acting early can reduce stress and uncertainty. You move towards a clear resolution path.",
      noAction: impact?.social || "Prolonged stress and a feeling that nothing will change."
    },
    {
      category: "Legal position",
      icon: Scale,
      action: "Filing a complaint or record creates a formal trail and asserts your rights.",
      noAction: impact?.legal || "No legal record exists, making it harder to act later if the situation worsens."
    },
    {
      category: "Civic environment",
      icon: TreePine,
      action: "Raising issues helps institutions see patterns and improve services for everyone.",
      noAction: impact?.civic || "Systems may remain unaccountable and the same problem can affect others around you."
    }
  ];

  return (
    <Layout>
      <div className="container py-10 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">What If I Do Nothing?</h1>
          <p className="text-muted-foreground mb-10">
            Compare the outcomes of taking action versus staying silent, based on your last analysed issue.
          </p>

          {!impact && (
            <p className="text-sm text-muted-foreground mb-6">
              Run an issue analysis first to see personalised impact. Until then, the messages below show only general guidance.
            </p>
          )}

          <div className="space-y-6">
            {comparisons.map((item, i) => (
              <motion.div
                key={i}
                className="rounded-xl border border-border bg-card shadow-card overflow-hidden"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="p-4 bg-muted/50 border-b border-border flex items-center gap-2">
                  <item.icon className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">{item.category}</h3>
                </div>
                <div className="grid md:grid-cols-2">
                  <div className="p-5 border-b md:border-b-0 md:border-r border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="h-5 w-5 text-success" />
                      <span className="font-semibold text-sm text-success">Take Action</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.action}</p>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <XCircle className="h-5 w-5 text-danger" />
                      <span className="font-semibold text-sm text-danger">No Action</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.noAction}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default WhatIfPage;
