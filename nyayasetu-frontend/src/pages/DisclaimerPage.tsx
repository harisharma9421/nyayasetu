import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck, Scale, Heart } from "lucide-react";
import Layout from "@/components/Layout";

const DisclaimerPage = () => (
  <Layout>
    <div className="container py-10 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Disclaimer & Ethics</h1>
        <p className="text-muted-foreground mb-8">Transparency and ethics are at the core of NyayaSetu.</p>

        <div className="rounded-xl border border-warning/30 bg-warning/5 p-6 mb-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-warning shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-lg mb-2">Important Disclaimer</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <strong>NyayaSetu does not provide legal advice or file complaints.</strong> This platform is designed for civic awareness and educational purposes only. The information provided should not be considered a substitute for professional legal counsel. Always consult a qualified legal professional for specific legal matters.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-lg">Ethical Usage Guidelines</h3>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>• Use this platform for genuine civic awareness and education</li>
              <li>• Do not use simplified legal information to mislead or harass others</li>
              <li>• Respect the privacy and dignity of all parties involved in any civic issue</li>
              <li>• Do not file frivolous or false complaints based on information from this platform</li>
              <li>• When in doubt, always seek professional legal advice</li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3 mb-3">
              <Scale className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-lg">Our Commitment</h3>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>• We present laws accurately and update them regularly</li>
              <li>• We do not take sides or promote any political agenda</li>
              <li>• We prioritize user privacy and data protection</li>
              <li>• We encourage constructive civic participation, not confrontation</li>
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3 mb-3">
              <Heart className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-lg">Community Values</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              NyayaSetu is built on the belief that informed citizens create stronger democracies. We believe every person deserves to understand their rights and duties without fear, confusion, or dependence on intermediaries.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  </Layout>
);

export default DisclaimerPage;
