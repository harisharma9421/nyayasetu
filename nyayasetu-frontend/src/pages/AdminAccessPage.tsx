import { useState } from "react";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { apiFetch } from "@/lib/api";
import { storeAuth } from "@/lib/auth";
import { useNavigate } from "react-router-dom";

const AdminAccessPage = () => {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !code.trim()) return;

    const run = async () => {
      try {
        setSubmitting(true);
        const res = await apiFetch<{
          token: string;
          refreshToken: string | null;
          user: { id: string; name?: string; email?: string; role: string };
        }>("/auth/elevate-admin", {
          method: "POST",
          auth: true,
          body: { adminCode: code.trim() }
        });
        storeAuth({
          token: res.data.token,
          user: res.data.user
        });
        toast({
          title: "Admin access granted",
          description: "You are now signed in as an admin."
        });
        navigate("/admin");
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to grant admin access";
        toast({
          title: "Invalid code",
          description: message,
          variant: "destructive"
        });
      } finally {
        setSubmitting(false);
      }
    };

    void run();
  };

  return (
    <Layout>
      <div className="container flex min-h-[calc(100vh-8rem)] items-center justify-center py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
              <CardDescription>
                Enter the admin access code to switch your current account into admin mode.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="adminCode">Admin access code</Label>
                  <Input
                    id="adminCode"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter admin code"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Verifying..." : "Unlock admin dashboard"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AdminAccessPage;

