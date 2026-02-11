import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { loginUser } from "@/lib/auth";

const LoginPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = event.target;
    setForm((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const run = async () => {
      try {
        setSubmitting(true);
        await loginUser({
          email: form.email.trim(),
          password: form.password
        });
        toast({
          title: "Logged in",
          description: "Welcome back to NyayaSetu."
        });
        navigate("/dashboard");
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to log in";
        toast({
          title: "Login failed",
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
        <div className="w-full max-w-md">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Log in to NyayaSetu</CardTitle>
              <CardDescription>
                Access your saved civic journeys and continue where you left off.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={form.email}
                    onChange={handleChange}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    value={form.password}
                    onChange={handleChange}
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Logging in..." : "Log in"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-2 text-sm text-muted-foreground">
              <p>
                New to NyayaSetu?{" "}
                <Link to="/signup" className="font-medium text-primary hover:underline">
                  Create an account
                </Link>
              </p>
              <p className="text-xs">
                You can still use most tools without logging in. Login will later help you sync progress.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default LoginPage;

