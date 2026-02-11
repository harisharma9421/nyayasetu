import { useState } from "react";
import { motion } from "framer-motion";
import { Search, BookOpen, Building2, ShieldCheck, CheckCircle, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Layout from "@/components/Layout";
import { Link } from "react-router-dom";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

const stepsData = [
  { icon: Search, title: "Issue Identified", desc: "Your civic issue has been categorized.", status: "complete" },
  { icon: BookOpen, title: "Applicable Law", desc: "Consumer Protection Act, 2019 – Section 35", status: "complete" },
  { icon: Building2, title: "Responsible Authority", desc: "District Consumer Disputes Redressal Forum", status: "active" },
  { icon: ShieldCheck, title: "Safe Action Guidance", desc: "File a written complaint with evidence.", status: "pending" },
];

type FearScore = {
  numeric: number;
  label: "low" | "medium" | "high" | string;
};

interface IssueAnalysis {
  issueId: string;
  category?: string;
  applicableLaw?: { title?: string; code?: string } | null;
  responsibleAuthority?: { name?: string } | null;
  safeActions?: string[];
  fearScore?: FearScore;
}

const getSeverityVisuals = (fearScore?: FearScore) => {
  if (!fearScore) {
    return {
      barClass: "bg-muted",
      labelClass: "text-muted-foreground",
      label: "Not assessed",
      width: "0%"
    };
  }

  const value = Math.min(Math.max(fearScore.numeric ?? 0, 0), 100);
  const labelLower = (fearScore.label || "").toLowerCase();

  if (labelLower === "low" || value < 40) {
    return {
      barClass: "bg-success",
      labelClass: "text-success",
      label: "Low Risk",
      width: `${value || 25}%`
    };
  }

  if (labelLower === "medium" || (value >= 40 && value < 70)) {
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
  const [analysis, setAnalysis] = useState<IssueAnalysis | null>(null);
  const { toast } = useToast();

  const handleAnalyze = () => {
    if (!query.trim() || submitting) return;

    const run = async () => {
      try {
        setSubmitting(true);
        const res = await apiFetch<IssueAnalysis>("/issues/navigate", {
          method: "POST",
          body: { description: query }
        });

        const nextAnalysis: IssueAnalysis = {
          ...res.data,
          // Defensive fallback to keep type-safe even if backend changes slightly
          fearScore: res.data.fearScore
        };

        setAnalysis(nextAnalysis);

        if (nextAnalysis.issueId) {
          sessionStorage.setItem("nyayasetu_last_issue_id", nextAnalysis.issueId);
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

  const severity = getSeverityVisuals(analysis?.fearScore);

  return (
    <Layout>
      <div className="container py-10 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Civic Issue Navigator</h1>
          <p className="text-muted-foreground mb-8">Describe your problem and we'll guide you step by step.</p>

          <div className="flex gap-3 mb-10">
            <Input
              placeholder="E.g., My landlord won't return my security deposit..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="text-base"
            />
            <Button onClick={handleAnalyze} className="gap-2 px-6 shrink-0" disabled={submitting}>
              {submitting ? "Analyzing..." : "Analyze"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {analysis && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              {/* Stepper */}
              <div className="space-y-4 mb-10">
                {stepsData.map((step, i) => (
                  <div key={i} className={`flex gap-4 p-5 rounded-xl border transition-colors ${
                    step.status === "active" ? "border-primary bg-primary/5" : step.status === "complete" ? "border-success/30 bg-success/5" : "border-border bg-card"
                  }`}>
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                      step.status === "complete" ? "bg-success/15 text-success" : step.status === "active" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                      {step.status === "complete" ? <CheckCircle className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {step.title}
                          {i === 1 && analysis.applicableLaw?.title && (
                            <span className="ml-2 text-xs font-normal text-muted-foreground">
                              {analysis.applicableLaw.title}
                            </span>
                          )}
                          {i === 2 && analysis.responsibleAuthority?.name && (
                            <span className="ml-2 text-xs font-normal text-muted-foreground">
                              {analysis.responsibleAuthority.name}
                            </span>
                          )}
                        </h3>
                        {step.status === "active" && <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">Current</span>}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fear Score / Case Severity */}
              <div className="rounded-xl border border-border bg-card p-6 shadow-card mb-8">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-warning" /> Fear Score
                </h3>
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full ${severity.barClass}`} style={{ width: severity.width }} />
                  </div>
                  <span className={`text-sm font-semibold ${severity.labelClass}`}>
                    {severity.label}
                    {analysis.fearScore?.numeric != null && (
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({analysis.fearScore.numeric}/100)
                      </span>
                    )}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {severity.label === "Low Risk" &&
                    "This appears to be a standard civic action with limited downside. Preparing basic evidence is usually sufficient."}
                  {severity.label === "Moderate Risk" &&
                    "There may be some complexity or sensitivity. Collect documentation carefully and consider taking advice if you feel unsure."}
                  {severity.label === "High Risk" &&
                    "This situation may be legally or personally sensitive. Prioritize safety, avoid direct confrontation, and seek trusted legal or support services."}
                  {severity.label === "Not assessed" &&
                    "Describe your issue and run an analysis to understand the indicative risk level before acting."}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Link to={analysis.issueId ? `/evidence?issueId=${analysis.issueId}` : "/evidence"}>
                  <Button variant="outline" className="gap-2">
                    <CheckCircle className="h-4 w-4" /> View Evidence Checklist
                  </Button>
                </Link>
                <Link to={analysis.issueId ? `/case-timeline?issueId=${analysis.issueId}` : "/case-timeline"}>
                  <Button variant="outline" className="gap-2">
                    <Clock className="h-4 w-4" /> View Case Timeline
                  </Button>
                </Link>
                <Link to={analysis.issueId ? `/what-if?issueId=${analysis.issueId}` : "/what-if"}>
                  <Button variant="outline" className="gap-2">
                    <AlertTriangle className="h-4 w-4" /> What If I Do Nothing?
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
