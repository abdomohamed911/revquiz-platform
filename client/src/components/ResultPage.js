import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../lib/axios";

const TICK = "\u2713";
const CROSS = "\u00d7";

function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { faculty, course, difficulty, quiz: quizName } = useParams();
  const state = location.state || {};
  const { score, total, results, questions } = state;
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(!Array.isArray(results));

  useEffect(() => {
    // Only when the review was not handed over (someone opened this page
    // directly): fall back to the score on the profile.
    if (Array.isArray(results)) return;
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/users/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        const quizzes = [
          ...(res.data.data.score.quizzes.passed.quizzes || []),
          ...(res.data.data.score.quizzes.failed.quizzes || []),
        ];
        setQuizResult(quizzes.find((q) => q.name === quizName) || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [quizName, results]);

  const totalCount = total || (Array.isArray(results) ? results.length : 0);
  const scored = typeof score === "number" ? score : 0;
  const percent = totalCount ? Math.round((scored / totalCount) * 100) : 0;

  const questionsById = (questions || []).reduce((acc, question) => {
    acc[question._id] = question;
    return acc;
  }, {});

  if (loading) return <div className="page"><p>Loading results...</p></div>;

  return (
    <div className="page">
      <h2>Quiz Completed</h2>
      <div className="result">
        <p>
          Quiz Name: <strong>{quizResult?.name || quizName}</strong>
        </p>
        <p>Your Score:</p>
        <div className="score-bar">
          <div className="score-fill" style={{ width: `${percent}%` }}></div>
        </div>
        <p>
          <strong>{scored} / {totalCount}</strong>
        </p>
      </div>

      {Array.isArray(results) && results.length > 0 && (
        <>
          <h2 className="review-title">Review</h2>
          {results.map((result, index) => {
            const question = questionsById[result.questionId];
            const options = question?.options || [];
            const correctText = (result.correctAnswer || "").trim().toLowerCase();
            const userText = (result.userAnswer || "").trim().toLowerCase();
            return (
              <div className="review-question" key={String(result.questionId)}>
                <h3>
                  <span className="review-number">Question {index + 1}</span>
                  {result.question || question?.question}
                </h3>
                <div className="review-options">
                  {options.map((opt) => {
                    const text = opt.text.trim().toLowerCase();
                    const isCorrectOption = text === correctText;
                    const isUserPick = text === userText;
                    let cls = "review-option";
                    let mark = "";
                    let label = "";
                    if (isCorrectOption) {
                      cls += " correct";
                      mark = TICK;
                      label = "Correct answer";
                    } else if (isUserPick) {
                      cls += " incorrect";
                      mark = CROSS;
                      label = "Your answer";
                    }
                    return (
                      <div className={cls} key={opt._id}>
                        <span>{opt.text}</span>
                        {mark && (
                          <span className="answer-mark" role="img" aria-label={label}>
                            {mark}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </>
      )}

      <button
        onClick={() =>
          navigate(
            `/faculties/${faculty}/courses/${course}/difficulty/${difficulty}/quizzes/${quizName}`
          )
        }
      >
        🔁 Try Again
      </button>
      <button onClick={() => navigate("/")}>🏠 Go Home</button>
    </div>
  );
}

export default ResultPage;
