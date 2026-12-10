import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../lib/axios";

function QuizPage() {
  const { faculty, course, difficulty, quiz: quizName } = useParams();
  const [questions, setQuestions] = useState([]);
  const [quizId, setQuizId] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizNameState, setQuizNameState] = useState("");
  const navigate = useNavigate();
  const isSubmitting = useRef(false);
  const locked = useRef(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", {
        state: {
          redirectTo: window.location.pathname,
          message: "Please login to access the quiz.",
        },
      });
      return;
    }

    api
      .get("/quizzes", { params: { name: quizName } })
      .then((quizRes) => {
        const quiz = (quizRes.data.data.data || [])[0];
        if (!quiz) {
          setError("Quiz not found");
          setLoading(false);
          return;
        }
        setQuizNameState(quiz.name);
        setQuizId(quiz._id);

        return api.get("/questions", {
          params: { quiz: quiz._id },
          headers: { Authorization: `Bearer ${token}` },
        });
      })
      .then((res) => {
        if (res) {
          setQuestions(res.data.data.data || []);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load quiz");
        setLoading(false);
      });
  }, [quizName, navigate]);

  // No feedback while answering: the pick is only remembered, and the whole
  // review comes after the quiz is submitted.
  const handleAnswer = (opt) => {
    if (isSubmitting.current || locked.current) return;
    locked.current = true;
    setSelectedId(opt._id);

    const currentAnswer = {
      questionId: questions[current]._id,
      answer: opt.text,
    };
    const updatedAnswers = [...answers, currentAnswer];
    setAnswers(updatedAnswers);

    setTimeout(() => {
      if (current + 1 < questions.length) {
        setCurrent(current + 1);
        setSelectedId(null);
        locked.current = false;
        return;
      }

      isSubmitting.current = true;
      const token = localStorage.getItem("token");
      api
        .post(
          `/questions/quiz/${quizId}/solve`,
          { answers: updatedAnswers },
          { headers: { Authorization: `Bearer ${token}` } }
        )
        .then((res) => {
          const body = res.data?.data ?? res.data;
          const results = body?.results ?? [];
          navigate(
            `/faculties/${faculty}/courses/${course}/difficulty/${difficulty}/quizzes/${quizName}/results`,
            {
              state: {
                score: body?.correctAnswers ?? results.filter((r) => r.isCorrect).length,
                total: body?.totalQuestions ?? questions.length,
                results,
                questions,
                answers: updatedAnswers,
              },
            }
          );
        })
        .catch(() => {
          navigate(
            `/faculties/${faculty}/courses/${course}/difficulty/${difficulty}/quizzes/${quizName}/results`,
            { state: { score: 0, total: questions.length, results: [], questions, answers: updatedAnswers } }
          );
        });
    }, 260);
  };

  if (loading) return <div className="page"><p>Loading questions...</p></div>;
  if (error) return <div className="page"><p>{error}</p></div>;
  if (questions.length === 0) return <div className="page"><p>No questions available for this quiz.</p></div>;

  const progressPercent = ((current + 1) / questions.length) * 100;

  return (
    <div className="page">
      <div
        style={{
          height: "10px",
          width: "100%",
          background: "#eee",
          marginBottom: "20px",
          borderRadius: "5px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progressPercent}%`,
            background: "#007bff",
            transition: "width 0.3s",
          }}
        ></div>
      </div>
      <h2>Question {current + 1} of {questions.length}</h2>
      <p>{questions[current]?.question}</p>
      <div className="grid">
        {questions[current]?.options.map((opt) => {
          const picked = selectedId === opt._id;
          return (
            <div
              key={opt._id}
              className={`card ${picked ? "selected" : ""}`}
              aria-disabled={selectedId !== null}
              onClick={() => handleAnswer(opt)}
            >
              <span>{opt.text}</span>
            </div>
          );
        })}
      </div>
      <p className="quiz-hint">
        Answers are marked after you finish, on the review page.
      </p>
    </div>
  );
}

export default QuizPage;
