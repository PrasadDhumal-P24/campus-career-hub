import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";
import { Footer, Navbar } from "./components/Layout";
import { Toast } from "./components/UI";
import Home from "./pages/Home";
import { JobDetail, Jobs } from "./pages/Jobs";
import { About, Contact, NotFound, Recruiters } from "./pages/Info";
import Auth from "./pages/Auth";
import { Saved, StudentDashboard } from "./pages/Student";
import { JobForm, RecruiterDashboard } from "./pages/Recruiter";
import "./App.css";

function Guard({ role, children }) {
  const { student, recruiter } = useAuth();
  const location = useLocation();
  const user = role === "student" ? student : recruiter;
  return user ? children : <Navigate to={`/${role}/login`} state={{ from: location.pathname }} replace />;
}

function AppContent() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [pathname]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" key={pathname} className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/recruiters" element={<Recruiters />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/student/login" element={<Auth role="student" mode="login" />} />
          <Route path="/student/register" element={<Auth role="student" mode="register" />} />
          <Route path="/student/dashboard" element={<Guard role="student"><StudentDashboard /></Guard>} />
          <Route path="/student/saved" element={<Guard role="student"><Saved /></Guard>} />
          <Route path="/recruiter/login" element={<Auth role="recruiter" mode="login" />} />
          <Route path="/recruiter/register" element={<Auth role="recruiter" mode="register" />} />
          <Route path="/recruiter/dashboard" element={<Guard role="recruiter"><RecruiterDashboard /></Guard>} />
          <Route path="/recruiter/post" element={<Guard role="recruiter"><JobForm /></Guard>} />
          <Route path="/recruiter/edit/:id" element={<Guard role="recruiter"><JobForm /></Guard>} />
          <Route path="/manage" element={<Navigate to="/recruiter/dashboard" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
