
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Authentication
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Public Pages
import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Signup from "./pages/public/Signup";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import SemesterSelection from "./pages/student/SemesterSelection";
import SubjectList from "./pages/student/SubjectList";
import SubjectModules from "./pages/student/SubjectModules";
import TopicLearningPage from "./pages/student/TopicLearningPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Student Routes */}
          <Route element={<ProtectedRoute />}>

            <Route
              path="/dashboard"
              element={<StudentDashboard />}
            />

            <Route
              path="/explore"
              element={<SemesterSelection />}
            />

            <Route
              path="/subjects/:semesterId"
              element={<SubjectList />}
            />

            <Route
              path="/subject/:subjectId"
              element={<SubjectModules />}
            />

            {/* Individual Topic Learning Page */}
            <Route
              path="/subject/:subjectId/module/:moduleIndex/topic/:topicIndex"
              element={<TopicLearningPage />}
            />

          </Route>

          {/* Unknown Routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
