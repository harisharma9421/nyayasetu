import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Brain, CheckCircle, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Layout from "@/components/Layout";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

type ApiQuestion = {
  _id: string;
  question: string;
  options: string[];
};

type QuizDetailedResult = {
  isCorrect: boolean;
  correctOptionIndex: number;
  explanation: string;
};

const CivicQuizPage = () => {
  const [questions, setQuestions] = useState<ApiQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(boolean)[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [detailedResults, setDetailedResults] = useState<QuizDetailedResult[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const run = async () => {
      try {
        // Fetch random law-related questions from backend
        const res = await apiFetch<{ questions: ApiQuestion[] }>("/quizzes/random?limit=10");
        setQuestions(res.data.questions);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load quiz questions";
        toast({
          title: "Quiz unavailable",
          description: message,
          variant: "destructive"
        });
      }
    };
    void run();
  }, [toast]);

  const handleNext = () => {
    if (selected === null) return;
    const nextSelected = [...selectedIndices];
    nextSelected[current] = selected;
    setSelectedIndices(nextSelected);
    setSelected(null);
    if (current + 1 >= questions.length) {
      void submitToServer(nextSelected);
    } else {
      setCurrent(current + 1);
    }
  };

  const submitToServer = async (indices: number[]) => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const payload = {
        answers: questions.map((q, idx) => ({
          questionId: q._id,
          selectedIndex: indices[idx] ?? 0
        }))
      };
      const res = await apiFetch<{
        score: number;
        total: number;
        percentage: number;
        detailed: QuizDetailedResult[];
      }>("/quizzes/submit", {
        method: "POST",
        body: payload
      });
      setAnswers(res.data.detailed.map((d) => d.isCorrect));
      setDetailedResults(res.data.detailed);
      setShowResult(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to submit quiz";
      toast({
        title: "Quiz submission failed",
        description: message,
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setCurrent(0);
    setSelected(null);
    setAnswers([]);
    setShowResult(false);
    setDetailedResults([]);
  };

  const score = answers.filter(Boolean).length;
  const progress =
    questions.length === 0
      ? 0
      : Math.round(((showResult ? questions.length : current + 1) / questions.length) * 100);

  return (
    <Layout>
      <div className="container py-10 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" /> Civic Awareness Quiz
          </h1>
          <p className="text-muted-foreground mb-8">Test your knowledge of civic rights and duties.</p>

          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span>Progress</span>
              <span>
                {showResult ? questions.length : current + 1}/{questions.length}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {questions.length === 0 && (
            <p className="text-sm text-muted-foreground">Loading questions...</p>
          )}

          {questions.length > 0 && !showResult ? (
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-xl border border-border bg-card p-6 shadow-card"
            >
              <h3 className="font-semibold text-lg mb-5">
                Q{current + 1}. {questions[current].question}
              </h3>
              <div className="space-y-3 mb-6">
                {questions[current].options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => setSelected(i)}
                    className={`w-full text-left p-4 rounded-lg border text-sm transition-all ${
                      selected === i ? "border-primary bg-primary/10 font-medium" : "border-border hover:bg-muted/50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <Button onClick={handleNext} disabled={selected === null} className="gap-2">
                {current + 1 === questions.length ? "Finish" : "Next"} <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl border border-border bg-card p-8 shadow-card text-center"
            >
              <div
                className={`text-6xl font-bold mb-2 ${
                  score >= 4 ? "text-success" : score >= 2 ? "text-warning" : "text-danger"
                }`}
              >
                {score}/{questions.length}
              </div>
              <p className="text-lg font-semibold mb-1">
                {score >= 4 ? "Excellent! 🎉" : score >= 2 ? "Good effort! 👍" : "Keep learning! 📚"}
              </p>
              <p className="text-muted-foreground text-sm mb-6">
                {score >= 4
                  ? "You have strong civic awareness."
                  : score >= 2
                  ? "You're on the right track. Review the laws section for more."
                  : "Explore our Law Simplifier to build your knowledge."}
              </p>
              <div className="space-y-2 text-left mb-6">
                {questions.map((q, i) => {
                  const isCorrect = answers[i];
                  const detail = detailedResults[i];
                  const correctIndex = detail?.correctOptionIndex ?? 0;
                  const correctOption = q.options[correctIndex];

                  return (
                    <div key={q._id} className="text-sm p-2 rounded-lg border border-border/60 bg-card/60">
                      <div className="flex items-center gap-2 mb-1">
                        {isCorrect ? (
                          <CheckCircle className="h-4 w-4 text-success shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-danger shrink-0" />
                        )}
                        <span className={isCorrect ? "" : "text-foreground"}>{q.question}</span>
                      </div>
                      {!isCorrect && (
                        <div className="ml-6 space-y-1 text-xs text-muted-foreground">
                          <p>
                            <span className="font-semibold text-foreground">Correct answer:</span>{" "}
                            {correctOption}
                          </p>
                          {detail?.explanation && (
                            <p>
                              <span className="font-semibold text-foreground">Why:</span>{" "}
                              {detail.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <Button onClick={reset} variant="outline" className="gap-2">
                <RotateCcw className="h-4 w-4" /> Try Again
              </Button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default CivicQuizPage;
