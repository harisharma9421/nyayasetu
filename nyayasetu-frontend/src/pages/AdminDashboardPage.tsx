import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

type AdminCase = {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
};

const allowedStatuses = ["draft", "guided", "filed", "in_progress", "resolved", "closed"] as const;

const AdminDashboardPage = () => {
  const [cases, setCases] = useState<AdminCase[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      try {
        const res = await apiFetch<{ cases: AdminCase[] }>("/admin/cases", { auth: true });
        setCases(res.data.cases);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load admin cases";
        toast({
          title: "Admin dashboard unavailable",
          description: message,
          variant: "destructive"
        });
      }
    };

    void run();
  }, [toast]);

  const updateStatus = (id: string, status: string) => {
    if (!allowedStatuses.includes(status as (typeof allowedStatuses)[number])) return;

    const run = async () => {
      try {
        setUpdatingId(id);
        const res = await apiFetch<{ id: string; status: string }>(`/admin/cases/${id}/status`, {
          method: "PATCH",
          auth: true,
          body: { status }
        });
        setCases((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status: res.data.status } : c))
        );
        toast({
          title: "Status updated",
          description: `Case status changed to "${res.data.status}".`
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to update case status";
        toast({
          title: "Update failed",
          description: message,
          variant: "destructive"
        });
      } finally {
        setUpdatingId(null);
      }
    };

    void run();
  };

  return (
    <Layout>
      <div className="container py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Admin – Case Overview</h1>
              <p className="text-muted-foreground text-sm">
                View all civic issues and update their status. Changes are reflected on user dashboards
                and case timelines.
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Back to user dashboard
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-3 text-left font-semibold">Case</th>
                    <th className="p-3 text-left font-semibold">User</th>
                    <th className="p-3 text-left font-semibold">Created</th>
                    <th className="p-3 text-left font-semibold">Status</th>
                    <th className="p-3 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.map((c) => (
                    <tr key={c.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                      <td className="p-3 align-top">
                        <div className="font-medium">{c.title}</div>
                        <div className="text-xs text-muted-foreground">{c.type}</div>
                      </td>
                      <td className="p-3 align-top">
                        {c.user ? (
                          <>
                            <div className="text-xs font-medium">{c.user.name || "—"}</div>
                            <div className="text-xs text-muted-foreground">{c.user.email || "—"}</div>
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">Anonymous / legacy</span>
                        )}
                      </td>
                      <td className="p-3 align-top text-xs text-muted-foreground">
                        {new Date(c.createdAt).toLocaleString()}
                      </td>
                      <td className="p-3 align-top text-xs">
                        <span className="inline-flex rounded-full bg-muted px-2 py-0.5 uppercase tracking-wide">
                          {c.status}
                        </span>
                      </td>
                      <td className="p-3 align-top">
                        <div className="flex flex-wrap gap-1.5">
                          {allowedStatuses.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => updateStatus(c.id, s)}
                              disabled={updatingId === c.id || c.status === s}
                              className={`text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                                c.status === s
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "border-border hover:bg-muted"
                              }`}
                            >
                              {s.replace("_", " ")}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {cases.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-sm text-muted-foreground">
                        No cases found yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AdminDashboardPage;

