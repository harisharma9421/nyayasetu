import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";

type CaseSummary = {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string;
};

type EvidenceItem = {
  id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
};

type TimelineEvent = {
  id: string;
  eventTitle: string;
  eventDescription: string;
  timestamp: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const CaseDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [caseSummary, setCaseSummary] = useState<CaseSummary | null>(null);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      try {
        // Case summary from existing issue endpoint
        const issueRes = await apiFetch<{ issue: any }>(`/issues/${id}`, { auth: true });
        const issue = issueRes.data.issue;
        setCaseSummary({
          id: issue._id,
          title: issue.title,
          type: issue.detectedCategory,
          status: issue.status,
          createdAt: issue.createdAt,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not load case details";
        toast({ title: "Error", description: message, variant: "destructive" });
      }
    };

    void load();
  }, [id, toast]);

  useEffect(() => {
    if (!id) return;

    const loadEvidenceAndTimeline = async () => {
      try {
        const [evidenceRes, timelineRes, chatRes] = await Promise.all([
          apiFetch<{ items: EvidenceItem[] }>(`/issues/${id}/evidence-checklist`, { auth: true }),
          apiFetch<{ events: TimelineEvent[] }>(`/issues/${id}/timeline/events`, { auth: true }),
          apiFetch<{ messages: { sender: "user" | "ai"; message: string }[] }>(
            `/chat/history?caseId=${id}`,
            { auth: true }
          ).catch(() => {
            return { data: { messages: [] } } as any;
          }),
        ]);

        setEvidenceItems(evidenceRes.data.items);
        setTimelineEvents(timelineRes.data.events);

        const mappedChat =
          chatRes.data.messages?.map((m) => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.message,
          })) ?? [];
        setChatMessages(mappedChat);
      } catch (error) {
        // Non-fatal; sections will show empty states
        console.error("[CaseDetails] Failed to load evidence/timeline/chat", error);
      }
    };

    void loadEvidenceAndTimeline();
  }, [id]);

  const toggleEvidenceStatus = async (item: EvidenceItem) => {
    if (!id) return;
    const nextStatus = item.status === "completed" ? "pending" : "completed";
    setEvidenceItems((prev) =>
      prev.map((e) => (e.id === item.id ? { ...e, status: nextStatus } : e))
    );

    try {
      await apiFetch(`/issues/${id}/evidence-checklist/${item.id}`, {
        method: "PATCH",
        auth: true,
        body: { status: nextStatus },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update evidence status";
      toast({ title: "Update failed", description: message, variant: "destructive" });
      // revert
      setEvidenceItems((prev) =>
        prev.map((e) => (e.id === item.id ? { ...e, status: item.status } : e))
      );
    }
  };

  const sendChat = async () => {
    if (!id || !chatInput.trim() || chatLoading) return;
    const userMessage: ChatMessage = { role: "user", content: chatInput.trim() };
    const nextMessages = [...chatMessages, userMessage];
    setChatMessages(nextMessages);
    setChatInput("");

    try {
      setChatLoading(true);
      const res = await apiFetch<{ reply: string }>("/chat", {
        method: "POST",
        auth: true,
        body: { caseId: id, messages: nextMessages },
      });
      setChatMessages([
        ...nextMessages,
        { role: "assistant", content: res.data.reply },
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Sorry, I could not answer that right now. Please try again in a moment.";
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: message },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  if (!id) {
    navigate("/dashboard");
    return null;
  }

  return (
    <Layout>
      <div className="container py-10 max-w-6xl space-y-6">
        {/* Case summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-4 md:grid-cols-[2fr,1fr]"
        >
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-2xl font-bold truncate">
                {caseSummary?.title ?? "Case details"}
              </h1>
              <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                {caseSummary?.type ?? "—"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Status:{" "}
              <span className="font-medium text-foreground">
                {caseSummary?.status ?? "—"}
              </span>
            </p>
            {caseSummary?.createdAt && (
              <p className="text-xs text-muted-foreground mt-1">
                Created on {new Date(caseSummary.createdAt).toLocaleString()}
              </p>
            )}
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-card">
            <h2 className="text-sm font-semibold mb-2">Quick links</h2>
            <div className="flex flex-col gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate(`/case-timeline?issueId=${id}`)}>
                Open full case timeline simulator
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate(`/evidence?issueId=${id}`)}>
                Open full evidence checklist view
              </Button>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[2fr,1.8fr]">
          {/* Evidence checklist section */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border bg-card p-5 shadow-card flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Evidence Checklist</h2>
                <p className="text-xs text-muted-foreground">
                  Track which documents you have ready for this case.
                </p>
              </div>
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {evidenceItems.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No checklist generated yet. Run an issue analysis to let NyayaSetu suggest evidence.
                </p>
              )}
              {evidenceItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleEvidenceStatus(item)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-all ${item.status === "completed"
                      ? "border-success/40 bg-success/5"
                      : "border-border bg-card hover:bg-muted/40"
                    }`}
                >
                  <div
                    className={`mt-1 h-4 w-4 rounded-sm border flex items-center justify-center text-[10px] ${item.status === "completed"
                        ? "bg-success border-success text-success-foreground"
                        : "border-border text-muted-foreground"
                      }`}
                  >
                    {item.status === "completed" ? "✓" : ""}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {item.description}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    {item.status}
                  </span>
                </button>
              ))}
            </div>
          </motion.section>

          {/* Case timeline + chat column */}
          <div className="space-y-6">
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-card p-5 shadow-card"
            >
              <h2 className="text-lg font-semibold mb-2">Case Timeline</h2>
              <p className="text-xs text-muted-foreground mb-4">
                Key activities recorded for this case.
              </p>
              {timelineEvents.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No events recorded yet. As you use the tools (chat, evidence checklist), this timeline will grow.
                </p>
              )}
              {timelineEvents.length > 0 && (
                <div className="relative">
                  <div className="absolute left-3 top-1 bottom-1 w-px bg-border" />
                  <div className="space-y-4">
                    {timelineEvents.map((ev) => (
                      <div key={ev.id} className="relative pl-8">
                        <div className="absolute left-1 top-1 h-3 w-3 rounded-full bg-primary" />
                        <div className="text-sm font-medium">{ev.eventTitle}</div>
                        <div className="text-xs text-muted-foreground">{ev.eventDescription}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">
                          {new Date(ev.timestamp).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.section>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-card p-5 shadow-card flex flex-col gap-3"
            >
              <h2 className="text-lg font-semibold">Case Chat</h2>
              <p className="text-xs text-muted-foreground">
                Ask follow-up questions related to this specific case. History stays linked to this case.
              </p>

              <div className="border rounded-lg bg-background flex-1 min-h-[180px] max-h-[260px] overflow-y-auto p-3 space-y-2">
                {chatMessages.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No messages yet. Start by asking a question about this case.
                  </p>
                )}
                {chatMessages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`px-3 py-1.5 rounded-lg text-xs max-w-[80%] whitespace-pre-wrap ${m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                        }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="px-3 py-1.5 rounded-lg text-xs max-w-[60%] bg-muted text-muted-foreground flex items-center gap-2">
                      <span className="inline-flex h-1.5 w-1.5 rounded-full bg-muted-foreground/70 animate-bounce" />
                      <span className="inline-flex h-1.5 w-1.5 rounded-full bg-muted-foreground/70 animate-bounce [animation-delay:120ms]" />
                      <span className="inline-flex h-1.5 w-1.5 rounded-full bg-muted-foreground/70 animate-bounce [animation-delay:240ms]" />
                      <span className="text-[11px] font-medium tracking-wide">
                        NyayaSetu is thinking…
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <form
                className="flex gap-2 pt-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendChat();
                }}
              >
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask a follow-up about this case..."
                />
                <Button type="submit" disabled={chatLoading || !chatInput.trim()}>
                  {chatLoading ? "Thinking…" : "Send"}
                </Button>
              </form>
            </motion.section>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CaseDetailsPage;

