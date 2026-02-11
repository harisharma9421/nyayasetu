import { useState } from "react";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const LegalChatPage = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const nextMessages = [...messages, { role: "user", content: input.trim() }];
    setMessages(nextMessages);
    setInput("");

    try {
      setLoading(true);
      const res = await apiFetch<{ reply: string }>("/chat", {
        method: "POST",
        body: { messages: nextMessages }
      });
      setMessages([...nextMessages, { role: "assistant", content: res.data.reply }]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "Sorry, I could not answer that right now. Please try again in a moment."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container py-10 max-w-3xl flex flex-col gap-4">
        <h1 className="text-3xl font-bold mb-1">NyayaSetu Chat</h1>
        <p className="text-muted-foreground text-sm mb-2">
          Ask about IPC sections, procedures, rights, and which authority handles what. This is general
          civic information only, not personalised legal advice.
        </p>

        <div className="flex-1 border rounded-xl p-4 bg-card space-y-2 max-h-[60vh] overflow-y-auto">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Example: “What does IPC Section 420 mean?” or “Which authority should I approach for a noisy
              neighbour?”.
            </p>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`px-3 py-2 rounded-lg text-sm max-w-[80%] whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
        </div>

        <form
          className="flex gap-2 pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a law or civic process..."
          />
          <Button type="submit" disabled={loading}>
            {loading ? "Thinking..." : "Send"}
          </Button>
        </form>
      </div>
    </Layout>
  );
};

export default LegalChatPage;

