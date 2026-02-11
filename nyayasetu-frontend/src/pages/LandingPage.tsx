import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Search, BookOpen, Building2, ShieldCheck, Users, Eye, 
  ArrowRight, CheckCircle, Star, TrendingUp, Heart, Scale,
  AlertTriangle, HelpCircle, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import heroImage from "@/assets/hero-illustration.png";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const steps = [
  { icon: Search, title: "Describe Your Issue", desc: "Tell us what civic problem you're facing in simple words." },
  { icon: BookOpen, title: "Find the Law", desc: "We identify the relevant civic law in simple language." },
  { icon: Building2, title: "Know the Authority", desc: "Find who is responsible and how to reach them." },
  { icon: ShieldCheck, title: "Take Safe Action", desc: "Get a clear, safe, and legal path forward." },
];

const features = [
  { icon: Eye, title: "Law Simplifier", desc: "Complex legal text explained in plain language anyone can understand." },
  { icon: Building2, title: "Authority Mapper", desc: "Know exactly which department handles your issue." },
  { icon: AlertTriangle, title: "Fear Score", desc: "Understand the risk level before taking action." },
  { icon: HelpCircle, title: "What If Analysis", desc: "See consequences of action vs. inaction side by side." },
  { icon: CheckCircle, title: "Evidence Checklist", desc: "Know what proof you need before approaching any authority." },
  { icon: Zap, title: "Civic Quiz", desc: "Test and improve your civic awareness interactively." },
];

const stats = [
  { value: "50,000+", label: "Citizens Empowered" },
  { value: "200+", label: "Laws Simplified" },
  { value: "85%", label: "Fear Reduction Rate" },
  { value: "120+", label: "Authorities Mapped" },
];

const testimonials = [
  { name: "Priya Sharma", role: "Student, Delhi", text: "NyayaSetu helped me understand my consumer rights when a retailer refused to exchange a defective product. I knew exactly what to do." },
  { name: "Rajesh Kumar", role: "Small Business Owner, Pune", text: "I was confused about municipal regulations for my shop. The Authority Mapper showed me the right department and the process." },
  { name: "Anita Desai", role: "Teacher, Bengaluru", text: "The Fear Score feature gave me confidence. I could see that filing an RTI was low-risk and within my rights." },
];

const LandingPage = () => (
  <Layout>
    {/* Hero */}
    <section className="relative overflow-hidden bg-hero-gradient py-20 md:py-28">
      <div className="container relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-primary-foreground mb-6">
              Understand Civic Laws.{" "}
              <span className="text-accent">Act Without Fear.</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/85 mb-8 max-w-lg leading-relaxed">
              NyayaSetu helps citizens understand laws, identify the right authority, and take safe civic action.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/civic-issue">
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 text-base font-semibold px-6">
                  Check Your Civic Issue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/laws">
                <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-base px-6">
                  Explore Civic Laws
                </Button>
              </Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.6 }}>
            <img src={heroImage} alt="Citizen connecting to law and authority" className="w-full rounded-2xl shadow-2xl" />
          </motion.div>
        </div>
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,hsl(185_62%_35%/0.3),transparent_60%)]" />
    </section>

    {/* Problem */}
    <section className="py-20 bg-background">
      <div className="container">
        <motion.div className="text-center max-w-2xl mx-auto mb-14" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">The Problem We're Solving</h2>
          <p className="text-muted-foreground text-lg">Millions face civic issues daily but don't know their rights, the right authority, or safe ways to act.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: AlertTriangle, title: "Confusion", desc: "Citizens don't know which law applies or who to approach for help." },
            { icon: Heart, title: "Fear", desc: "People fear retaliation, complexity, or wasted effort when reporting issues." },
            { icon: Users, title: "Misuse of Systems", desc: "Without awareness, systems meant to protect citizens go underutilized." },
          ].map((item, i) => (
            <motion.div key={i} className="rounded-xl border border-border bg-card p-8 shadow-card hover:shadow-card-hover transition-shadow" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
              <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center mb-4">
                <item.icon className="h-6 w-6 text-destructive" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* How it works */}
    <section className="py-20 bg-muted/50">
      <div className="container">
        <motion.div className="text-center max-w-2xl mx-auto mb-14" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How NyayaSetu Works</h2>
          <p className="text-muted-foreground text-lg">Four simple steps from confusion to clarity.</p>
        </motion.div>
        <div className="grid md:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <motion.div key={i} className="text-center" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 relative">
                <step.icon className="h-7 w-7 text-primary" />
                <span className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">{i + 1}</span>
              </div>
              <h3 className="font-semibold mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="py-20 bg-background">
      <div className="container">
        <motion.div className="text-center max-w-2xl mx-auto mb-14" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Key Features</h2>
          <p className="text-muted-foreground text-lg">Tools designed to make civic awareness accessible and actionable.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div key={i} className="rounded-xl border border-border bg-card p-6 shadow-card hover:shadow-card-hover transition-shadow" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
              <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-1.5">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Why Different */}
    <section className="py-20 bg-muted/50">
      <div className="container">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Why NyayaSetu is Different</h2>
            <div className="space-y-5">
              {[
                { icon: ShieldCheck, title: "Trust-First Approach", desc: "We don't file complaints or take sides. We empower with knowledge." },
                { icon: Eye, title: "Radical Clarity", desc: "Every law is simplified. Every authority is mapped. No jargon." },
                { icon: Scale, title: "Ethical Design", desc: "Built with fairness, privacy, and civic responsibility at its core." },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div className="grid grid-cols-2 gap-4" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}>
            {stats.map((s, i) => (
              <div key={i} className="rounded-xl bg-card border border-border p-6 text-center shadow-card">
                <div className="text-3xl font-bold text-primary mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>

    {/* Testimonials */}
    <section className="py-20 bg-background">
      <div className="container">
        <motion.div className="text-center max-w-2xl mx-auto mb-14" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">What Citizens Say</h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={i} className="rounded-xl border border-border bg-card p-6 shadow-card" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => <Star key={j} className="h-4 w-4 fill-accent text-accent" />)}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{t.text}"</p>
              <div>
                <div className="font-semibold text-sm">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-20 bg-hero-gradient">
      <div className="container text-center">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">Ready to Understand Your Rights?</h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-lg mx-auto">Start your civic awareness journey today. No login required.</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Link to="/civic-issue">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 font-semibold px-6">
                Check Your Civic Issue <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/anonymous">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 px-6">
                Use Anonymously
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  </Layout>
);

export default LandingPage;
