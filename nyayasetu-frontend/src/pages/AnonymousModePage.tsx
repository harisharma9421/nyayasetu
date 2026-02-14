import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, Eye, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { useToast } from "@/components/ui/use-toast";
import { createAnonymousSession } from "@/lib/auth";

const AnonymousModePage = () => {
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleContinue = () => {
    if (creating) return;

    const run = async () => {
      try {
        setCreating(true);
        await createAnonymousSession();
        toast({
          title: "Anonymous mode enabled",
          description: "You can now use NyayaSetu without sharing personal details."
        });
        navigate("/dashboard");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to start anonymous session";
        toast({
          title: "Could not start anonymous mode",
          description: message,
          variant: "destructive"
        });
      } finally {
        setCreating(false);
      }
    };

    void run();
  };

  return (
    <Layout>
      <div className="container py-10 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Shield className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-3">Anonymous Mode</h1>
          <p className="text-muted-foreground text-lg mb-10 max-w-md mx-auto">
            Your privacy matters. Use NyayaSetu without creating an account or sharing personal data.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 mb-10 text-left">
            <div className="rounded-xl border border-border bg-card p-5 shadow-card">
              <Eye className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-semibold mb-1">No Tracking</h3>
              <p className="text-sm text-muted-foreground">
                We don&apos;t track your searches, issues, or browsing activity. Your queries stay with you.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-card">
              <Lock className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-semibold mb-1">No Login Required</h3>
              <p className="text-sm text-muted-foreground">
                Access all awareness features without creating an account. Simply explore and learn.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button size="lg" className="gap-2 px-8" onClick={handleContinue} disabled={creating}>
              {creating ? "Starting…" : "Continue Anonymously"} <ArrowRight className="h-4 w-4" />
            </Button>
            <Link to="/disclaimer">
              <Button variant="outline" size="lg">
                Read Our Ethics Policy
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AnonymousModePage;
