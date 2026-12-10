import React from "react";

// Both marks are drawn, not typed, so the tick and the cross carry the same
// weight on every device. They take their colour from the row they sit in.
function AnswerMark({ kind, label }) {
  const path =
    kind === "tick" ? (
      <path
        d="M5 12.5 L10 17.5 L19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <path
        d="M6.5 6.5 L17.5 17.5 M17.5 6.5 L6.5 17.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    );

  return (
    <span className="answer-mark" role="img" aria-label={label}>
      <svg
        className="answer-icon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        focusable="false"
      >
        {path}
      </svg>
    </span>
  );
}

export default AnswerMark;
