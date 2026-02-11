import { motion } from "framer-motion";
import { Target, Eye, TrendingUp, Users, Building, Globe } from "lucide-react";
import Layout from "@/components/Layout";

const impacts = [
  { icon: Users, title: "Social Impact", desc: "Empowering citizens with legal awareness reduces exploitation and builds community resilience." },
  { icon: TrendingUp, title: "Economic Impact", desc: "Informed citizens waste less time and money navigating bureaucracy, saving economic resources." },
  { icon: Building, title: "Governance Impact", desc: "When citizens know the right channels, government systems work more efficiently and transparently." },
  { icon: Globe, title: "Smart City Alignment", desc: "NyayaSetu supports Smart City goals by digitizing civic awareness and enabling data-driven governance." },
];

const AboutPage = () => (
  <Layout>
    <div className="container py-10 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">About NyayaSetu</h1>
        <p className="text-muted-foreground text-lg mb-10">Bridging the gap between citizens and civic awareness.</p>

        <div className="grid md:grid-cols-2 gap-8 mb-14">
          <div className="rounded-xl border border-border bg-card p-8 shadow-card">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-3">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              To make civic laws accessible, understandable, and actionable for every citizen — regardless of education, language, or background.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-8 shadow-card">
            <div className="h-12 w-12 rounded-lg bg-accent/15 flex items-center justify-center mb-4">
              <Eye className="h-6 w-6 text-accent" />
            </div>
            <h2 className="text-xl font-bold mb-3">Our Vision</h2>
            <p className="text-muted-foreground leading-relaxed">
              A society where no citizen is afraid to exercise their legal rights due to lack of knowledge or fear of the system.
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-6">Impact Areas</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {impacts.map((item, i) => (
            <motion.div key={i} className="rounded-xl border border-border bg-card p-6 shadow-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  </Layout>
);

export default AboutPage;
