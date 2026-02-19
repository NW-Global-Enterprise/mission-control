"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Question {
  id: number;
  topic: string;
  question: string;
  answer: string;
  explanation: string;
}

const questions: Question[] = [
  // Ohm's Law
  { id: 1, topic: "Ohm's Law", question: "A circuit has 120V and 10A. What's the resistance in ohms?", answer: "12", explanation: "R = V/I = 120/10 = 12Ω" },
  { id: 2, topic: "Ohm's Law", question: "If resistance is 24Ω and voltage is 120V, what's the current in amps?", answer: "5", explanation: "I = V/R = 120/24 = 5A" },
  { id: 3, topic: "Ohm's Law", question: "Current is 8A, resistance is 15Ω. What's the voltage?", answer: "120", explanation: "V = I×R = 8×15 = 120V" },
  { id: 4, topic: "Ohm's Law", question: "What's the power in watts if V=120 and I=10?", answer: "1200", explanation: "P = V×I = 120×10 = 1200W" },
  { id: 5, topic: "Ohm's Law", question: "A 60W light bulb on 120V draws how many amps?", answer: "0.5", explanation: "I = P/V = 60/120 = 0.5A" },
  // Circuits
  { id: 6, topic: "Circuits", question: "In a series circuit, is current the same through all components? (yes/no)", answer: "yes", explanation: "Series: same current, voltage divides" },
  { id: 7, topic: "Circuits", question: "Three 10Ω resistors in series. Total resistance?", answer: "30", explanation: "Series: R = R1+R2+R3 = 10+10+10 = 30Ω" },
  { id: 8, topic: "Circuits", question: "Three 30Ω resistors in parallel. Total resistance?", answer: "10", explanation: "Parallel: 1/R = 1/30+1/30+1/30, R = 10Ω" },
  { id: 9, topic: "Circuits", question: "KVL states voltages around a loop sum to what?", answer: "0", explanation: "Kirchhoff's Voltage Law: ΣV = 0" },
  // NEC
  { id: 10, topic: "NEC", question: "What NEC article covers grounding and bonding?", answer: "250", explanation: "Article 250: Grounding and Bonding" },
  { id: 11, topic: "NEC", question: "What article covers branch circuits?", answer: "210", explanation: "Article 210: Branch Circuits" },
  { id: 12, topic: "NEC", question: "What wire gauge for a 20A circuit?", answer: "12", explanation: "12 AWG copper for 20A (NEC Table 310.16)" },
  { id: 13, topic: "NEC", question: "Max distance between wall receptacles per NEC? (feet)", answer: "12", explanation: "NEC 210.52: every 12ft along wall" },
  { id: 14, topic: "NEC", question: "How many 20A small appliance circuits minimum in kitchen?", answer: "2", explanation: "NEC 210.52(C): minimum two 20A circuits" },
  // Wiring
  { id: 15, topic: "Wiring", question: "What type of conduit is thin-wall steel? (3 letters)", answer: "EMT", explanation: "EMT = Electrical Metallic Tubing" },
  { id: 16, topic: "Wiring", question: "NM-B cable is also known as? (brand name)", answer: "Romex", explanation: "NM-B is commonly called Romex" },
  { id: 17, topic: "Wiring", question: "What does AFCI protect against? (two words)", answer: "arc faults", explanation: "Arc-Fault Circuit Interrupter - detects dangerous arcs" },
  { id: 18, topic: "Wiring", question: "What's the working clearance in front of electrical panel? (inches)", answer: "36", explanation: "NEC 110.26: 36 inches minimum" },
];

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());

  const topics = ["all", ...Array.from(new Set(questions.map(q => q.topic)))];

  const availableQuestions = questions.filter(q =>
    selectedTopic === "all" || q.topic === selectedTopic
  );

  const getRandomQuestion = () => {
    const unanswered = availableQuestions.filter(q => !answeredQuestions.has(q.id));
    if (unanswered.length === 0) {
      setAnsweredQuestions(new Set());
      return availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
    }
    return unanswered[Math.floor(Math.random() * unanswered.length)];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !userAnswer.trim()) return;

    const correct = userAnswer.trim().toLowerCase() === currentQuestion.answer.toLowerCase();
    setIsCorrect(correct);
    setShowResult(true);
    setTotal(t => t + 1);
    if (correct) setScore(s => s + 1);
    setAnsweredQuestions(prev => new Set([...prev, currentQuestion.id]));
  };

  const nextQuestion = () => {
    setCurrentQuestion(getRandomQuestion());
    setUserAnswer("");
    setShowResult(false);
  };

  useEffect(() => {
    setCurrentQuestion(getRandomQuestion());
  }, [selectedTopic]);

  if (!currentQuestion) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">⚡ Electrical Apprenticeship Quiz</h1>
        <Badge variant={score > 0 && score === total ? "success" : "default"}>
          Score: {score}/{total}
        </Badge>
      </div>

      <div className="flex gap-2 flex-wrap">
        {topics.map(topic => (
          <button
            key={topic}
            onClick={() => { setSelectedTopic(topic); setAnsweredQuestions(new Set()); }}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              selectedTopic === topic
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-muted/80"
            }`}
          >
            {topic === "all" ? "All Topics" : topic}
          </button>
        ))}
      </div>

      <Card className="border-white/15">
        <CardHeader className="p-4 pb-2">
          <div className="flex items-center justify-between">
            <Badge variant="default">{currentQuestion.topic}</Badge>
            <span className="text-xs text-muted-foreground">Q{currentQuestion.id}</span>
          </div>
          <CardTitle className="text-lg mt-2">{currentQuestion.question}</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {!showResult ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Your answer..."
                className="w-full px-4 py-2 bg-muted/50 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                autoFocus
              />
              <button
                type="submit"
                disabled={!userAnswer.trim()}
                className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-medium disabled:opacity-50"
              >
                Submit Answer
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${isCorrect ? "bg-green-500/10 border border-green-500/30" : "bg-red-500/10 border border-red-500/30"}`}>
                <p className={`font-medium ${isCorrect ? "text-green-500" : "text-red-500"}`}>
                  {isCorrect ? "✓ Correct!" : "✗ Incorrect"}
                </p>
                {!isCorrect && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Answer: {currentQuestion.answer}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  {currentQuestion.explanation}
                </p>
              </div>
              <button
                onClick={nextQuestion}
                className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-medium"
              >
                Next Question
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {total > 0 && (
        <Card className="border-white/15">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Progress</span>
              <span className="text-sm font-medium">{Math.round((score / total) * 100)}%</span>
            </div>
            <div className="h-2 bg-muted/50 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${(score / total) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
