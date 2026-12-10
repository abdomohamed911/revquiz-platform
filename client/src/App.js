import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./components/HomePage";
import FacultySelectionPage from "./components/FacultySelectionPage";
import CourseSelectionPage from "./components/CourseSelectionPage";
import DifficultySelectionPage from "./components/DifficultySelectionPage";
import QuizPage from "./components/QuizPage";
import ResultPage from "./components/ResultPage";
import "./styles/styles.css";
import QuizzesPage from "./components/QuizzesPage";
import LoginPage from "./components/LoginPage";
import SignupPage from "./components/SignupPage";
import ProfilePage from "./components/ProfilePage";
import AdminPage from "./components/admin/AdminPage";
// Listens for the 401 signal from the axios interceptor and moves the person to
// the login screen, remembering the page they were on so login sends them back.
function SessionExpiredRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const onExpired = () => {
      const from = window.location.pathname + window.location.search;
      sessionStorage.setItem("redirectTo", from);
      if (window.location.pathname !== "/login") {
        navigate("/login", {
          replace: true,
          state: {
            message: "Your session expired. Please log in again.",
            redirectTo: from,
          },
        });
      }
    };

    window.addEventListener("revquiz:session-expired", onExpired);
    return () => window.removeEventListener("revquiz:session-expired", onExpired);
  }, [navigate]);

  return null;
}

function App() {
  return (
    <Router>
      <SessionExpiredRedirect />
      <Navbar />
      <div className="app-container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/faculties" element={<FacultySelectionPage />} />
          <Route
            path="/faculties/:facultyName/courses"
            element={<CourseSelectionPage />}
          />
          <Route
            path="/faculties/:faculty/courses/:course/difficulty"
            element={<DifficultySelectionPage />}
          />
          <Route
            path="/faculties/:faculty/courses/:course/difficulty/:difficulty/quizzes/:quiz"
            element={<QuizPage />}
          />
          <Route
            path="/faculties/:faculty/courses/:course/difficulty/:difficulty/quizzes/:quiz/results"
            element={<ResultPage />}
          />
          <Route
            path="/faculties/:facultyName/courses/:courseName/difficulty/:level/quizzes"
            element={<QuizzesPage />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/profile" element={<ProfilePage/>} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
