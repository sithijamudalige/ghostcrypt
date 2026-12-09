"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/analytics";

function getQuestionExplanation(questionText: string, correctAnswer: string, quizTitle: string): string {
  const q = (questionText + " " + quizTitle).toLowerCase();
  if (q.includes("encapsulation dot1q") || q.includes("802.1q") || q.includes("trunk")) {
    return `"${correctAnswer}" is correct because IEEE 802.1Q inserts a 4-byte VLAN tag into the Ethernet frame so switches and Router-on-a-Stick subinterfaces can identify which VLAN each frame belongs to.`;
  }
  if (q.includes("svi") || q.includes("ip routing") || q.includes("inter-vlan") || q.includes("ivr")) {
    return `"${correctAnswer}" is correct. In Inter-VLAN Routing, Layer 3 switches use Switch Virtual Interfaces (SVIs) with 'ip routing' enabled, or routers use 802.1Q subinterfaces, to forward packets across VLAN boundaries.`;
  }
  if (q.includes("lacp") || q.includes("pagp") || q.includes("etherchannel") || q.includes("port-channel")) {
    return `"${correctAnswer}" is correct. EtherChannel bundles parallel physical links into one logical Port-Channel interface; LACP (IEEE 802.3ad) uses active/passive modes, while Cisco PAgP uses desirable/auto modes.`;
  }
  if (q.includes("vlan") || q.includes("broadcast")) {
    return `"${correctAnswer}" is correct. VLANs segment a physical switch into separate Layer 2 broadcast domains, improving security and reducing unnecessary broadcast traffic.`;
  }
  return `"${correctAnswer}" is the verified correct answer for this ${quizTitle} concept. Review the related tutorial and hands-on lab below to reinforce the CLI verification steps.`;
}

function getQuizStudyLinks(quizTitle: string) {
  const t = quizTitle.toLowerCase();
  if (t.includes("etherchannel")) {
    return {
      articleHref: "/blog/262a64ee-436b-4b3c-8fee-eb89bcdba307",
      articleLabel: "Read EtherChannel Tutorial",
      labHref: "/labs/c8b141e3-e53f-407a-8402-20bbde2206fa",
      labLabel: "Open EtherChannel Packet Tracer Lab",
    };
  }
  if (t.includes("vlan") || t.includes("trunk")) {
    return {
      articleHref: "/blog/70dfc559-7caa-4d20-91cc-4aeda8b8ed49",
      articleLabel: "Read VLAN & 802.1Q Tutorial",
      labHref: "/labs/bfa7dc69-c97b-42a8-a05d-78c9cfe581b7",
      labLabel: "Open VLAN Packet Tracer Lab",
    };
  }
  return {
    articleHref: "/blog/4b2cb381-7a15-4e34-a203-42e92275aeb9",
    articleLabel: "Read Inter-VLAN Routing (IVR) Tutorial",
    labHref: "/labs/b4fde220-feaa-4745-8e0e-3c544ac47888",
    labLabel: "Open IVR Packet Tracer Lab",
  };
}

export default function TakeQuizClient({
  quizId,
  initialQuiz,
  initialQuestions,
}: {
  quizId: string;
  initialQuiz: any;
  initialQuestions: any[];
}) {
  const [quiz] = useState<any>(initialQuiz);
  const [questions] = useState<any[]>(initialQuestions);
  const [user, setUser] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });
  }, []);

  const handleSelect = (questionId: string, option: string) => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent("quiz_start", { quiz_id: quizId, quiz_title: quiz?.title });
    }
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const submitQuiz = async () => {
    let calculatedScore = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct_answer) {
        calculatedScore += 1;
      }
    });

    setScore(calculatedScore);
    setSubmitted(true);
    trackEvent("quiz_complete", {
      quiz_id: quizId,
      quiz_title: quiz?.title,
      score: calculatedScore,
      total_questions: questions.length,
    });

    if (user) {
      await supabase.from("quiz_results").insert([
        {
          user_id: user.id,
          quiz_id: quizId,
          score: calculatedScore,
        },
      ]);
    }
  };

  if (!quiz) {
    return (
      <div style={{ color: "white", textAlign: "center", marginTop: "5rem" }}>
        Quiz not found
      </div>
    );
  }

  const studyLinks = getQuizStudyLinks(quiz.title);
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <>
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>

      <main className="glass-panel legal-panel" style={{ marginTop: "2rem", marginBottom: "4rem" }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
          <Link href="/" style={{ color: "var(--accent)", textDecoration: "none" }}>Home</Link>
          <span style={{ margin: "0 0.5rem" }}>/</span>
          <Link href="/quizzes" style={{ color: "var(--accent)", textDecoration: "none" }}>Quizzes</Link>
          <span style={{ margin: "0 0.5rem" }}>/</span>
          <span>{quiz.title}</span>
        </nav>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "0.8rem" }}>
          <span style={{ background: "rgba(0, 229, 255, 0.12)", color: "var(--accent)", border: "1px solid rgba(0, 229, 255, 0.35)", padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 700 }}>
            CCNA 200-301 PRACTICE ASSESSMENT
          </span>
          <span style={{ background: "rgba(255,255,255,0.06)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.12)", padding: "4px 12px", borderRadius: "20px", fontSize: "0.78rem", fontWeight: 600 }}>
            Difficulty: Intermediate &bull; {questions.length} Questions
          </span>
        </div>

        <h1>{quiz.title}</h1>
        <p className="subtitle">{quiz.description}</p>

        {/* Study Resources Before/During Quiz */}
        <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
          <Link href={studyLinks.articleHref} style={{ fontSize: "0.85rem", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
            📘 {studyLinks.articleLabel} &rarr;
          </Link>
          <Link href={studyLinks.labHref} style={{ fontSize: "0.85rem", color: "#38bdf8", textDecoration: "none", fontWeight: 600 }}>
            🧪 {studyLinks.labLabel} &rarr;
          </Link>
        </div>

        {!user && (
          <div style={{ padding: "0.8rem 1.2rem", background: "rgba(0, 229, 255, 0.05)", border: "1px solid var(--glass-border)", borderRadius: "8px", marginBottom: "2rem", fontSize: "0.9rem", color: "#94a3b8" }}>
            💡 Tip: You can take this quiz immediately and view full explanations for every answer. To save your score to your dashboard,{" "}
            <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
              log in here
            </Link>
            .
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "2rem", marginTop: "1.5rem" }}>
          {questions.map((q, index) => {
            const isCorrect = answers[q.id] === q.correct_answer;
            return (
              <div key={q.id} className="content-section" style={{ background: "rgba(0,0,0,0.4)", marginTop: 0 }}>
                <h3>
                  {index + 1}. {q.question_text}
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1rem" }}>
                  {(q.options as string[]).map((opt, i) => (
                    <label key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: submitted ? "default" : "pointer" }}>
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={opt}
                        onChange={() => handleSelect(q.id, opt)}
                        disabled={submitted}
                        checked={answers[q.id] === opt}
                      />
                      <span
                        style={{
                          color:
                            submitted && opt === q.correct_answer
                              ? "#34A853"
                              : submitted && answers[q.id] === opt && opt !== q.correct_answer
                              ? "#EA4335"
                              : "inherit",
                          fontWeight: submitted && opt === q.correct_answer ? 700 : 400,
                        }}
                      >
                        {opt} {submitted && opt === q.correct_answer && " (Correct Answer)"}
                      </span>
                    </label>
                  ))}
                </div>

                {submitted && (
                  <div style={{
                    marginTop: "1rem",
                    padding: "0.9rem 1rem",
                    borderRadius: "8px",
                    background: isCorrect ? "rgba(52, 168, 83, 0.12)" : "rgba(251, 191, 36, 0.1)",
                    borderLeft: isCorrect ? "3px solid #34A853" : "3px solid #fbbf24",
                    fontSize: "0.9rem",
                    lineHeight: 1.55,
                    color: "#e2e8f0",
                  }}>
                    <strong>{isCorrect ? "✓ Correct:" : "Explanation:"}</strong>{" "}
                    {getQuestionExplanation(q.question_text, q.correct_answer, quiz.title)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!submitted ? (
          <button onClick={submitQuiz} style={{ marginTop: "2rem" }}>
            Submit Answers &amp; View Explanations
          </button>
        ) : (
          <div style={{ marginTop: "2rem", padding: "1.5rem", background: "rgba(0, 229, 255, 0.1)", borderRadius: "8px", border: "1px solid var(--accent)" }}>
            <h2 style={{ color: "var(--accent)", border: "none", padding: 0 }}>
              Your Score: {score} / {questions.length} ({pct}%)
            </h2>
            <p style={{ marginTop: "0.5rem" }}>
              {pct >= 75
                ? "Great work! You demonstrated solid command of these concepts. Try the matching Packet Tracer lab next to apply it on CLI."
                : "Good practice run! Review the explanations above and walk through the tutorial and Packet Tracer lab below before retaking."}
            </p>
            <div style={{ marginTop: "1rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <Link href={studyLinks.labHref} style={{ color: "var(--accent)", fontWeight: 700, textDecoration: "none" }}>
                {studyLinks.labLabel} &rarr;
              </Link>
              <Link href={studyLinks.articleHref} style={{ color: "#fff", textDecoration: "none" }}>
                {studyLinks.articleLabel} &rarr;
              </Link>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
