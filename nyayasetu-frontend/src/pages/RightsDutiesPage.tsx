import { motion } from "framer-motion";
import { Shield, Users } from "lucide-react";
import Layout from "@/components/Layout";

const rights = [
  { title: "Right to Equality", desc: "All citizens are equal before the law regardless of religion, race, caste, sex, or place of birth." },
  { title: "Right to Freedom", desc: "Freedom of speech, expression, assembly, association, movement, and profession." },
  { title: "Right to Information", desc: "Access information from public authorities to promote transparency and accountability." },
  { title: "Right Against Exploitation", desc: "Protection against forced labor, human trafficking, and child labor." },
  { title: "Right to Constitutional Remedies", desc: "Approach the courts if any fundamental right is violated." },
  { title: "Right to Education", desc: "Free and compulsory education for every child aged 6 to 14 years." },
];

const duties = [
  { title: "Abide by the Constitution", desc: "Respect the Constitution, the national flag, and the national anthem." },
  { title: "Promote Harmony", desc: "Promote harmony and the spirit of common brotherhood among all people." },
  { title: "Protect Public Property", desc: "Safeguard public property and abjure violence." },
  { title: "Protect the Environment", desc: "Protect and improve the natural environment including forests, lakes, rivers, and wildlife." },
  { title: "Develop Scientific Temper", desc: "Develop the scientific temper, humanism, and the spirit of inquiry and reform." },
  { title: "Pay Taxes Honestly", desc: "Pay taxes honestly and on time to support public services and infrastructure." },
];

const RightsDutiesPage = () => (
  <Layout>
    <div className="container py-10 max-w-5xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Rights vs Duties</h1>
        <p className="text-muted-foreground mb-10">Every right comes with responsibility. Understanding both makes a stronger citizen.</p>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-10 w-10 rounded-lg bg-success/15 flex items-center justify-center">
                <Shield className="h-5 w-5 text-success" />
              </div>
              <h2 className="text-xl font-bold">Citizen Rights</h2>
            </div>
            <div className="space-y-4">
              {rights.map((item, i) => (
                <motion.div key={i} className="rounded-xl border border-success/20 bg-success/5 p-5" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <h3 className="font-semibold text-sm mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-10 w-10 rounded-lg bg-accent/15 flex items-center justify-center">
                <Users className="h-5 w-5 text-accent" />
              </div>
              <h2 className="text-xl font-bold">Citizen Duties</h2>
            </div>
            <div className="space-y-4">
              {duties.map((item, i) => (
                <motion.div key={i} className="rounded-xl border border-accent/20 bg-accent/5 p-5" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <h3 className="font-semibold text-sm mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  </Layout>
);

export default RightsDutiesPage;
