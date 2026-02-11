import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { registerUser } from "@/lib/auth";

const SignupPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    if (form.password !== form.confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please confirm your password correctly.",
        variant: "destructive"
      });
      return;
    }

    const run = async () => {
      try {
        setSubmitting(true);
        await registerUser({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password
        });
        toast({
          title: "Account created",
          description: "You are now signed in to NyayaSetu."
        });
        navigate("/dashboard");
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to sign up";
        toast({
          title: "Signup failed",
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
              <CardTitle className="text-2xl font-bold">Create your NyayaSetu account</CardTitle>
              <CardDescription>
                Save your civic issues, track progress, and return to your journeys anytime.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    placeholder="Your name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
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
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    type="password"
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm password</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Creating account..." : "Sign up"}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-2 text-sm text-muted-foreground">
              <p>
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-primary hover:underline">
                  Log in
                </Link>
              </p>
              <p className="text-xs">
                Using NyayaSetu without an account will continue to work as before. Accounts are for future
                personalization only.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default SignupPage;

