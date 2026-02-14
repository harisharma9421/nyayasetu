import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Phone, Clock, MapPin } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

const categories = [
  "Consumer dispute",
  "Noise pollution",
  "Water supply",
  "Road & traffic",
  "Property issue",
  "RTI request"
];

type Authority = {
  _id: string;
  name: string;
  type: string;
  contact?: {
    phone?: string;
    email?: string;
    website?: string;
    address?: string;
  };
  avgResponseTimeHours?: number;
};

const categoryToIssueType: Record<string, string> = {
  "Consumer dispute": "consumer_dispute",
  "Noise pollution": "noise_pollution",
  "Water supply": "water_supply",
  "Road & traffic": "road_traffic",
  "Property issue": "property_issue",
  "RTI request": "rti_request"
};

const AuthorityMappingPage = () => {
  const [category, setCategory] = useState("");
  const [authorities, setAuthorities] = useState<Authority[]>([]);
  const [mapped, setMapped] = useState<{ authority?: Authority; eta?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const run = async () => {
      try {
        const res = await apiFetch<{ authorities: Authority[] }>("/authorities");
        setAuthorities(res.data.authorities);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load authorities";
        toast({
          title: "Could not load authorities",
          description: message,
          variant: "destructive"
        });
      }
    };
    void run();
  }, [toast]);

  const onCategoryChange = (value: string) => {
    setCategory(value);
    const issueCategory = categoryToIssueType[value] ?? "municipal_services";

    const run = async () => {
      try {
        setLoading(true);
        const res = await apiFetch<{
          authority: Authority;
          estimatedResponseTimeHours: number;
        }>("/authorities/map", {
          method: "POST",
          body: {
            issueCategory
          }
        });
        setMapped({
          authority: res.data.authority,
          eta: res.data.estimatedResponseTimeHours
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to map authority";
        toast({
          title: "Mapping failed",
          description: message,
          variant: "destructive"
        });
        setMapped(null);
      } finally {
        setLoading(false);
      }
    };

    void run();
  };

  return (
    <Layout>
      <div className="container py-10 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Authority Mapping</h1>
          <p className="text-muted-foreground mb-6">Find the right authority for your civic issue.</p>

          <div className="mb-8 max-w-xs">
            <Select onValueChange={onCategoryChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Suggested authority for the selected category */}
          {loading && <p className="text-sm text-muted-foreground mb-4">Finding best authority…</p>}
          {mapped && mapped.authority && (
            <div className="rounded-xl border border-border bg-card p-5 shadow-card mb-8">
              <h3 className="font-semibold mb-2">Suggested authority for "{category || "your issue"}"</h3>
              <p className="text-sm mb-1">{mapped.authority.name}</p>
              {mapped.authority.contact?.address && (
                <p className="text-xs text-muted-foreground mb-1">{mapped.authority.contact.address}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Response time (approx.):{" "}
                {mapped.eta != null ? `${Math.round(mapped.eta / 24)} days` : "varies by workload"}
              </p>
            </div>
          )}

          {/* Quick stats across all configured authorities */}
          {authorities.length > 0 && (
            <div className="grid sm:grid-cols-3 gap-3 mb-8 text-xs">
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="font-semibold text-sm">Total authorities</p>
                <p className="text-2xl font-bold mt-1">{authorities.length}</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="font-semibold text-sm">Fastest response</p>
                <p className="mt-1">
                  {Math.min(
                    ...authorities
                      .map((a) => a.avgResponseTimeHours || 0)
                      .filter((v) => v > 0)
                  ) / 24 || "—"}{" "}
                  days
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="font-semibold text-sm">Mapped types</p>
                <p className="mt-1">
                  {
                    Array.from(new Set(authorities.map((a) => a.type))).length
                  }{" "}
                  categories
                </p>
              </div>
            </div>
          )}

          {/* Map-style layout of all configured authorities */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {authorities.map((item, i) => (
              <motion.div key={i} className="rounded-xl border border-border bg-card p-5 shadow-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" /> {item.name}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4 text-primary/60" />
                    <span className="font-medium text-foreground">{item.type}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4 text-primary/60" />
                    {item.contact?.phone || item.contact?.email || "See website/office"}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4 text-primary/60" />
                    Est. Response:{" "}
                    {item.avgResponseTimeHours ? `${Math.round(item.avgResponseTimeHours / 24)} days` : "varies"}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Table view */}
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3 font-semibold">Authority</th>
                    <th className="text-left p-3 font-semibold">Type</th>
                    <th className="text-left p-3 font-semibold">Contact</th>
                    <th className="text-left p-3 font-semibold">Response Time</th>
                  </tr>
                </thead>
                <tbody>
                  {authorities.map((item, i) => (
                    <tr key={i} className="border-t border-border hover:bg-muted/50 transition-colors">
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3 text-muted-foreground">{item.type}</td>
                      <td className="p-3 text-muted-foreground">
                        {item.contact?.phone || item.contact?.email || item.contact?.website || "—"}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {item.avgResponseTimeHours ? `${Math.round(item.avgResponseTimeHours / 24)} days` : "varies"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default AuthorityMappingPage;
