import { motion } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, ShieldCheck } from "lucide-react";
import Layout from "@/components/Layout";

const dos = [
  "Document everything with dates, photos, and receipts",
  "Keep copies of all written complaints",
  "Communicate in writing (email/letter) whenever possible",
  "Know the exact law that applies to your situation",
  "Stay calm and factual in all interactions",
];

const donts = [
  "Don't threaten or use aggressive language",
  "Don't share original documents — always use copies",
  "Don't accept verbal promises without written confirmation",
  "Don't delay — many complaints have time limits",
  "Don't share your case publicly without legal guidance",
];

const mistakes = [
  "Filing complaints with the wrong authority",
  "Not collecting enough evidence before filing",
  "Using social media to vent instead of proper channels",
  "Ignoring response deadlines after filing",
];

const checklist = [
  "I know which law applies to my issue",
  "I have identified the correct authority",
  "I have documented evidence (photos, receipts, records)",
  "I have written a clear, factual complaint",
  "I have kept copies of all documents",
  "I understand the expected timeline",
];

const PreComplaintPage = () => (
  <Layout>
    <div className="container py-10 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Pre-Complaint Awareness</h1>
        <p className="text-muted-foreground mb-8">Prepare yourself before approaching any authority.</p>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="rounded-xl border border-success/30 bg-success/5 p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" /> Do's
            </h3>
            <ul className="space-y-3">
              {dos.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-success mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-danger/30 bg-danger/5 p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <XCircle className="h-5 w-5 text-danger" /> Don'ts
            </h3>
            <ul className="space-y-3">
              {donts.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <XCircle className="h-4 w-4 text-danger mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-warning/30 bg-warning/5 p-6 mb-10">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" /> Common Mistakes
          </h3>
          <ul className="space-y-3">
            {mistakes.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-warning mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" /> Legal Readiness Checklist
          </h3>
          <div className="space-y-3">
            {checklist.map((item, i) => (
              <label key={i} className="flex items-center gap-3 text-sm cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-colors">
                <input type="checkbox" className="h-4 w-4 rounded border-border text-primary accent-primary" />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  </Layout>
);

export default PreComplaintPage;
