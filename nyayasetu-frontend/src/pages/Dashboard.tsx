import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, BookOpen, Building2, Brain, Clock, TrendingUp, Shield, Folder, FileWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

const quickActions = [
  { icon: Search, title: "Check a Civic Issue", desc: "Describe your problem and get guided support.", to: "/civic-issue", color: "bg-primary/10 text-primary" },
  { icon: BookOpen, title: "Explore Laws", desc: "Browse and understand civic laws in simple language.", to: "/laws", color: "bg-accent/15 text-accent" },
  { icon: Building2, title: "Authority Finder", desc: "Find the right department for your issue.", to: "/authority", color: "bg-success/15 text-success" },
  { icon: Brain, title: "Civic Awareness Quiz", desc: "Test your knowledge of rights and duties.", to: "/quiz", color: "bg-warning/15 text-warning" },
];

interface UserCase {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string;
}

type EvidenceItem = {
  id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
};

type AnalyticsPoint = {
  actionType: string;
  count: number;
};

const Dashboard = () => {
  const [cases, setCases] = useState<UserCase[]>([]);
  const [pendingEvidence, setPendingEvidence] = useState<EvidenceItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsPoint[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch<{ cases: UserCase[] }>("/user/cases", { auth: true });
        setCases(res.data.cases);
      } catch {
        // Silently ignore; dashboard still works without cases
      }
    };
    void load();
  }, []);

  // Fetch evidence checklist for the most recent case and extract pending items
  useEffect(() => {
    if (!cases.length) return;
    const latest = cases[0];

    const run = async () => {
      try {
        const res = await apiFetch<{ items: EvidenceItem[] }>(`/issues/${latest.id}/evidence-checklist`, {
          auth: true
        });
        const pending = res.data.items.filter((i) => i.status === "pending");
        setPendingEvidence(pending);
      } catch {
        setPendingEvidence([]);
      }
    };

    void run();
  }, [cases]);

  // Load high-level analytics for this account / environment
  useEffect(() => {
    const run = async () => {
      try {
        const res = await apiFetch<{ totalEvents: number; byAction: { _id: string; count: number }[] }>(
          "/analytics/overview",
          { auth: true }
        );
        setAnalytics(
          (res.data.byAction || []).map((row) => ({
            actionType: row._id || "other",
            count: row.count
          }))
        );
      } catch {
        setAnalytics([]);
      }
    };

    void run();
  }, []);

  const analyticsConfig = useMemo(
    () => ({
      events: {
        label: "Activity count",
        color: "hsl(var(--primary))"
      }
    }),
    []
  );

  return (
    <Layout>
      <div className="container py-10">
        {/* Welcome */}
        <motion.div className="mb-10" initial="hidden" animate="visible" variants={fadeUp} custom={0}>
          <h1 className="text-3xl font-bold mb-2">Welcome to NyayaSetu</h1>
          <p className="text-muted-foreground text-lg">
            Pick up where you left off or start a new civic journey.
          </p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {quickActions.map((action, i) => (
            <motion.div key={i} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1}>
              <Link
                to={action.to}
                className="block rounded-xl border border-border bg-card p-6 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5 group"
              >
                <div className={`h-11 w-11 rounded-lg ${action.color} flex items-center justify-center mb-4`}>
                  <action.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                  {action.title}
                </h3>
                <p className="text-muted-foreground text-sm">{action.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* User cases */}
          <motion.div
            className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-card"
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={5}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Folder className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Your recent cases</h3>
              </div>
              {cases.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  Showing {cases.length} case{cases.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {cases.length === 0 && (
              <p className="text-sm text-muted-foreground">
                You don&apos;t have any saved cases yet. Start by describing a civic issue to create one.
              </p>
            )}
            {cases.length > 0 && (
              <div className="divide-y divide-border">
                {cases.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigate(`/cases/${c.id}`)}
                    className="w-full flex items-center justify-between gap-3 py-3 hover:bg-muted/40 px-2 rounded-md text-left transition-colors"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium truncate">{c.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {c.type} • {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground uppercase tracking-wide">
                      {c.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right column: fear guide + analytics + pending evidence */}
          <motion.div
            className="lg:col-span-1 rounded-xl border border-border bg-card p-6 shadow-card"
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={6}
          >
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Fear Score Guide</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Every civic action is rated by risk level to help you decide confidently.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-success/10">
                <div className="h-4 w-4 rounded-full bg-success" />
                <div>
                  <div className="text-sm font-medium">Green – Safe</div>
                  <div className="text-xs text-muted-foreground">Low risk. Standard civic action.</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-warning/10">
                <div className="h-4 w-4 rounded-full bg-warning" />
                <div>
                  <div className="text-sm font-medium">Yellow – Moderate</div>
                  <div className="text-xs text-muted-foreground">Some complexity. Prepare documentation.</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-danger/10">
                <div className="h-4 w-4 rounded-full bg-danger" />
                <div>
                  <div className="text-sm font-medium">Red – High</div>
                  <div className="text-xs text-muted-foreground">Seek legal counsel before acting.</div>
                </div>
              </div>
            </div>
          </motion.div>

          {analytics.length > 0 && (
            <motion.div
              className="lg:col-span-1 rounded-xl border border-border bg-card p-6 shadow-card"
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={7}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-sm">Your activity overview</h3>
                </div>
              </div>
              <ChartContainer config={analyticsConfig} className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics} margin={{ left: -20, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="actionType"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-events)" radius={4} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </motion.div>
          )}

          {pendingEvidence.length > 0 && (
            <motion.div
              className="lg:col-span-1 rounded-xl border border-border bg-card p-6 shadow-card"
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={8}
            >
              <div className="flex items-center gap-2 mb-3">
                <FileWarning className="h-5 w-5 text-warning" />
                <h3 className="font-semibold text-sm">Evidence still pending</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                These checklist items from your latest case are not yet marked as completed.
              </p>
              <ul className="space-y-2">
                {pendingEvidence.slice(0, 5).map((item) => (
                  <li
                    key={item.id}
                    className="text-xs rounded-md border border-dashed border-border px-3 py-2 bg-muted/40"
                  >
                    <div className="font-medium text-foreground">{item.title}</div>
                    {item.description && (
                      <div className="text-muted-foreground mt-0.5 line-clamp-2">
                        {item.description}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {pendingEvidence.length > 5 && (
                <button
                  type="button"
                  onClick={() => navigate(`/evidence?issueId=${cases[0]?.id}`)}
                  className="mt-3 text-xs text-primary underline-offset-2 hover:underline"
                >
                  View full checklist
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
