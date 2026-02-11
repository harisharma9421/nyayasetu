import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, BookOpen, Building2, Brain, Clock, TrendingUp, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";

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

const recentActivity = [
  { title: "Consumer Protection Act explored", time: "2 hours ago", type: "Law" },
  { title: "Municipal waste complaint mapped", time: "5 hours ago", type: "Issue" },
  { title: "RTI filing checklist completed", time: "1 day ago", type: "Checklist" },
  { title: "Civic Quiz – Score: 8/10", time: "2 days ago", type: "Quiz" },
];

const Dashboard = () => (
  <Layout>
    <div className="container py-10">
      {/* Welcome */}
      <motion.div className="mb-10" initial="hidden" animate="visible" variants={fadeUp} custom={0}>
        <h1 className="text-3xl font-bold mb-2">Welcome to NyayaSetu 🙏</h1>
        <p className="text-muted-foreground text-lg">Your civic awareness companion. Take it one step at a time — you're in the right place.</p>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {quickActions.map((action, i) => (
          <motion.div key={i} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1}>
            <Link to={action.to} className="block rounded-xl border border-border bg-card p-6 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5 group">
              <div className={`h-11 w-11 rounded-lg ${action.color} flex items-center justify-center mb-4`}>
                <action.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{action.title}</h3>
              <p className="text-muted-foreground text-sm">{action.desc}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Fear Score Legend */}
        <motion.div className="lg:col-span-1 rounded-xl border border-border bg-card p-6 shadow-card" initial="hidden" animate="visible" variants={fadeUp} custom={5}>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Fear Score Guide</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Every civic action is rated by risk level to help you decide confidently.</p>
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

        {/* Recent Activity */}
        <motion.div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-card" initial="hidden" animate="visible" variants={fadeUp} custom={6}>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Recent Civic Activity</h3>
          </div>
          <div className="space-y-3">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span className="text-sm">{item.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{item.type}</span>
                  <span className="text-xs text-muted-foreground">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  </Layout>
);

export default Dashboard;
