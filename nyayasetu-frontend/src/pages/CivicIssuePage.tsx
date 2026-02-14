import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, BookOpen, Building2, ShieldCheck, CheckCircle, Clock, AlertTriangle, ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Layout from "@/components/Layout";
import { Link } from "react-router-dom";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

// New structured response type based on backend
interface AntigravityResponse {
  severityScore: number;
  severityLevel: "Low" | "Medium" | "High" | "Critical" | string;
  ipcSection: string;
  summary: string;
  procedureSteps: string[];
  cautionAdvice: string;
}

// Civic issue navigation response – used to create a persistent case
interface NavigateIssueResponse {
  issueId: string;
}

const getSeverityVisuals = (score: number, level: string) => {
  const value = Math.min(Math.max(score * 10, 0), 100); // Scale 1-10 to 0-100
  const labelLower = (level || "").toLowerCase();

  if (labelLower === "low" || value < 40) {
    return {
      barClass: "bg-success",
      labelClass: "text-success",
      label: "Low Risk",
      width: `${value || 25}%`
    };
  }

  if (labelLower === "medium" || (value >= 40 && value < 75)) {
    return {
      barClass: "bg-warning",
      labelClass: "text-warning",
      label: "Moderate Risk",
      width: `${value}%`
    };
  }

  return {
    barClass: "bg-danger",
    labelClass: "text-danger",
    label: "High Risk",
    width: `${value || 85}%`
  };
};

const CivicIssuePage = () => {
  const [query, setQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState<AntigravityResponse | null>(null);
  const { toast } = useToast();

  // Rehydrate last analysis so that when user returns from other
  // tools (evidence, timeline, etc.) the severity view does not disappear.
  useEffect(() => {
    const savedQuery = sessionStorage.getItem("nyayasetu_last_antigravity_query");
    const savedAnalysis = sessionStorage.getItem("nyayasetu_last_antigravity_analysis");
    if (savedQuery) {
      setQuery(savedQuery);
    }
    if (savedAnalysis) {
      try {
        const parsed = JSON.parse(savedAnalysis) as AntigravityResponse;
        setAnalysis(parsed);
      } catch {
        // Ignore invalid stored state
      }
    }
  }, []);

  const handleAnalyze = () => {
    if (!query.trim() || query.length < 15) {
      toast({
        title: "Description too short",
        description: "Please enter at least 15 characters for a proper analysis.",
        variant: "destructive"
      });
      return;
    }
    if (submitting) return;

    const run = async () => {
      try {
        setSubmitting(true);

        // Run the visible Antigravity analysis for rich severity + summary,
        // and in parallel seed a persistent civic issue so that evidence,
        // timeline simulator, and dashboard can all work off the same case.
        const antigravityPromise = apiFetch<AntigravityResponse>("/antigravity/analyze", {
          method: "POST",
          body: { description: query }
        });

        const navigatePromise = apiFetch<NavigateIssueResponse | null>("/issues/navigate", {
          method: "POST",
          auth: true,
          body: { description: query }
        }).catch((err) => {
          // This should not block the main analysis UX; log and continue.
          console.error("[CivicIssue] Failed to create persistent case", err);
          return null;
        });

        const res = await antigravityPromise;
        const navigateRes = await navigatePromise;

        if (res.success && res.data) {
          setAnalysis(res.data);
          // Persist latest analysis so it survives route changes / back navigation.
          sessionStorage.setItem("nyayasetu_last_antigravity_query", query);
          sessionStorage.setItem("nyayasetu_last_antigravity_analysis", JSON.stringify(res.data));
        } else {
          throw new Error(res.message || "Analysis failed");
        }

        // If we successfully created / updated a case, remember its id so that
        // Evidence Checklist, Case Timeline, and What-If pages can attach to it.
        if (navigateRes?.data?.issueId) {
          sessionStorage.setItem("nyayasetu_last_issue_id", navigateRes.data.issueId);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to analyze issue";
        toast({
          title: "Analysis failed",
          description: message,
          variant: "destructive"
        });
      } finally {
        setSubmitting(false);
      }
    };

    void run();
  };

  const severity = analysis ? getSeverityVisuals(analysis.severityScore, analysis.severityLevel) : null;

  return (
    <Layout>
      <div className="container py-10 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Antigravity AI Analysis</h1>
          <p className="text-muted-foreground mb-8">
            Powered by Gemini. Describe your legal or civic issue for an instant professional assessment.
          </p>

          <div className="flex gap-3 mb-10">
            <Input
              placeholder="Describe your situation in detail (min 15 chars)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="text-base"
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            />
            <Button onClick={handleAnalyze} className="gap-2 px-6 shrink-0" disabled={submitting}>
              {submitting ? "Analyzing..." : "Analyze"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Loading animation while the case is being analysed */}
          {submitting && !analysis && (
            <div className="mb-10 rounded-xl border border-border bg-card p-5 shadow-card animate-pulse">
              <div className="h-4 w-40 bg-muted rounded mb-3" />
              <div className="h-3 w-full bg-muted rounded mb-2" />
              <div className="h-3 w-5/6 bg-muted rounded mb-2" />
              <div className="h-3 w-4/6 bg-muted rounded" />
              <p className="mt-4 text-xs text-muted-foreground">
                Analysing your description with NyayaSetu&apos;s AI. This may take a few seconds.
              </p>
            </div>
          )}

          {analysis && severity && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>

              {/* Summary Section */}
              <div className="bg-card border border-border rounded-xl p-6 mb-6 shadow-sm">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> Analysis Summary
                </h3>
                <p className="text-muted-foreground">{analysis.summary}</p>
                {analysis.ipcSection && analysis.ipcSection !== "N/A" && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm">
                    <span className="font-semibold text-foreground">Relevant Law/Section: </span>
                    <span className="text-muted-foreground">{analysis.ipcSection}</span>
                  </div>
                )}
              </div>

              {/* Severity Score */}
              <div className="rounded-xl border border-border bg-card p-6 shadow-card mb-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-warning" /> Severity Assessment
                </h3>
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full ${severity.barClass}`} style={{ width: severity.width }} />
                  </div>
                  <span className={`text-sm font-semibold ${severity.labelClass}`}>
                    {severity.label} ({analysis.severityScore}/10)
                  </span>
                </div>
                {analysis.cautionAdvice && (
                  <div className="text-sm border-l-4 border-warning pl-3 py-1 text-muted-foreground italic">
                    " {analysis.cautionAdvice} "
                  </div>
                )}
              </div>

              {/* Steps Carousel / List */}
              <div className="space-y-4 mb-10">
                <h3 className="text-lg font-semibold mb-4">Recommended Procedures</h3>
                {analysis.procedureSteps && analysis.procedureSteps.length > 0 ? (
                  analysis.procedureSteps.map((step, i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-xl border border-border bg-card hover:bg-muted/30 transition-colors">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-sm">
                        {i + 1}
                      </div>
                      <p className="text-sm text-foreground/90">{step}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No specific steps available.</p>
                )}
              </div>

              {/* Action Buttons - Preserving navigation but noting they are generic now */}
              <div className="flex flex-wrap gap-3">
                <Link to="/evidence">
                  <Button variant="outline" className="gap-2">
                    <CheckCircle className="h-4 w-4" /> General Evidence Checklist
                  </Button>
                </Link>
                <Link to="/case-timeline">
                  <Button variant="outline" className="gap-2">
                    <Clock className="h-4 w-4" /> Standard Case Timeline
                  </Button>
                </Link>
                <Link to="/what-if">
                  <Button variant="outline" className="gap-2">
                    <AlertTriangle className="h-4 w-4" /> Risk Assessment
                  </Button>
                </Link>
              </div>

            </motion.div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default CivicIssuePage;
