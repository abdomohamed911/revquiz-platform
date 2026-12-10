import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../lib/axios";

function QuizPage() {
  const { faculty, course, difficulty, quiz: quizName } = useParams();
  const [questions, setQuestions] = useState([]);
  const [quizId, setQuizId] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const isSubmitting = useRef(false);
  const advanceTimer = useRef(null);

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

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const submitQuiz = (finalAnswers) => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    const token = localStorage.getItem("token");
    const payload = finalAnswers.filter(Boolean);

    api
      .post(
        `/questions/quiz/${quizId}/solve`,
        { answers: payload },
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
              answers: payload,
            },
          }
        );
      })
      .catch(() => {
        navigate(
          `/faculties/${faculty}/courses/${course}/difficulty/${difficulty}/quizzes/${quizName}/results`,
          { state: { score: 0, total: questions.length, results: [], questions, answers: payload } }
        );
      });
  };

  // No marking while answering: the pick is only remembered. The whole review
  // comes after the quiz is submitted.
  const handleAnswer = (opt) => {
    if (isSubmitting.current) return;
    const question = questions[current];
    const updated = [...answers];
    updated[current] = { questionId: question._id, answer: opt.text };
    setAnswers(updated);

    clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(() => {
      if (current + 1 < questions.length) {
        setCurrent(current + 1);
      } else if (updated.filter(Boolean).length === questions.length) {
        submitQuiz(updated);
      }
    }, 260);
  };

  const goBack = () => {
    clearTimeout(advanceTimer.current);
    if (current > 0) setCurrent(current - 1);
  };

  const goForward = () => {
    clearTimeout(advanceTimer.current);
    if (current + 1 < questions.length) setCurrent(current + 1);
  };

  const submit = () => {
    clearTimeout(advanceTimer.current);
    if (answers.filter(Boolean).length === questions.length) submitQuiz(answers);
  };

  if (loading) return <div className="page"><p>Loading questions...</p></div>;
  if (error) return <div className="page"><p>{error}</p></div>;
  if (questions.length === 0) return <div className="page"><p>No questions available for this quiz.</p></div>;

  const question = questions[current];
  const answerHere = answers[current];
  const pickedOption = question?.options.find((opt) => opt.text === answerHere?.answer);
  const isLast = current === questions.length - 1;
  const allAnswered = answers.filter(Boolean).length === questions.length;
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
      <p>{question?.question}</p>
      <div className="grid">
        {question?.options.map((opt) => (
          <div
            key={opt._id}
            className={`card ${pickedOption?._id === opt._id ? "selected" : ""}`}
            onClick={() => handleAnswer(opt)}
          >
            <span>{opt.text}</span>
          </div>
        ))}
      </div>

      <div className="quiz-nav">
        {current > 0 && (
          <button type="button" className="secondary" onClick={goBack}>
            ← Back
          </button>
        )}
        {answerHere && !isLast && (
          <button type="button" onClick={goForward}>
            Next →
          </button>
        )}
        {isLast && answerHere && allAnswered && (
          <button type="button" onClick={submit}>
            Submit quiz
          </button>
        )}
      </div>

      <p className="quiz-hint">
        Answers are marked after you finish, on the review page.
      </p>
    </div>
  );
}

export default QuizPage;
