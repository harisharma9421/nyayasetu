import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, BookOpen, Shield, Users, ToggleLeft, ToggleRight, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";

type Law = {
  id: string;
  ipcSectionNumber: string;
  title: string;
  simplifiedText: string;
  legalText: string;
  severityLevel: "low" | "medium" | "high";
};

const LawSimplifierPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [simpleMode, setSimpleMode] = useState(true);
  const [laws, setLaws] = useState<Law[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [activeLaw, setActiveLaw] = useState<Law | null>(null);
  const { toast } = useToast();

  const loadLaws = async (pageToLoad: number, append: boolean) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: searchTerm,
        page: String(pageToLoad),
        limit: "10"
      });
      const res = await apiFetch<{ laws: Law[]; page: number; limit: number; total: number }>(
        `/laws?${params.toString()}`
      );
      setLaws((prev) => (append ? [...prev, ...res.data.laws] : res.data.laws));
      setPage(pageToLoad);
      setHasMore(pageToLoad * res.data.limit < res.data.total);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load laws";
      toast({
        title: "Could not load laws",
        description: message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset to first page whenever search term changes
    void loadLaws(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const filtered = laws;

  return (
    <Layout>
      <Dialog open={!!activeLaw} onOpenChange={(open) => !open && setActiveLaw(null)}>
        <div className="container py-10 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold mb-2">Law Simplifier</h1>
            <p className="text-muted-foreground mb-6">
              Search IPC sections and click a result to see full details in plain language.
            </p>

            <div className="flex gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by IPC section or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <button
                onClick={() => setSimpleMode(!simpleMode)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:bg-muted transition-colors shrink-0"
              >
                {simpleMode ? (
                  <ToggleRight className="h-5 w-5 text-primary" />
                ) : (
                  <ToggleLeft className="h-5 w-5 text-muted-foreground" />
                )}
                {simpleMode ? "Simple" : "Legal"}
              </button>
            </div>

            <div className="space-y-4">
              {loading && <p className="text-sm text-muted-foreground">Loading laws...</p>}
              {!loading && filtered.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No laws found. Try a different keyword or IPC section number.
                </p>
              )}
              {filtered.map((law, i) => (
                <motion.button
                  type="button"
                  key={i}
                  onClick={() => setActiveLaw(law)}
                  className="w-full text-left rounded-xl border border-border bg-card p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-semibold text-lg">{law.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        IPC Section {law.ipcSectionNumber} · Severity: {law.severityLevel.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 ml-8">
                    {simpleMode ? law.simplifiedText : law.legalText}
                  </p>
                  <div className="flex flex-wrap gap-3 mt-3 ml-8 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 text-success">
                      <Shield className="h-3 w-3" /> {simpleMode ? "Simplified view" : "Legal language"}
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 text-accent">
                      <Users className="h-3 w-3" /> IPC · Criminal law
                    </div>
                  </div>
                </motion.button>
              ))}

              {!loading && hasMore && filtered.length > 0 && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => void loadLaws(page + 1, true)}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Load more
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {activeLaw && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {activeLaw.title}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (IPC Section {activeLaw.ipcSectionNumber})
                </span>
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 text-xs">
                <AlertTriangle className="h-3 w-3 text-warning" />
                Severity: <span className="font-semibold">{activeLaw.severityLevel.toUpperCase()}</span>
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-semibold mb-1">Simplified explanation</p>
                <p className="text-muted-foreground">{activeLaw.simplifiedText}</p>
              </div>
              <div>
                <p className="font-semibold mb-1">Legal text (plain extract)</p>
                <p className="text-muted-foreground whitespace-pre-line">{activeLaw.legalText}</p>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </Layout>
  );
};

export default LawSimplifierPage;
