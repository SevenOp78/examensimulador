import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import "@/App.css";

import Home from "@/pages/Home";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import ExamCreate from "@/pages/ExamCreate";
import ExamResultsAdmin from "@/pages/ExamResultsAdmin";
import ExamStart from "@/pages/ExamStart";
import ExamTake from "@/pages/ExamTake";
import ExamResult from "@/pages/ExamResult";

function ProtectedAdmin({ children }) {
  const token = localStorage.getItem("admin_token");
  if (!token) return <Navigate to="/admin" replace />;
  return children;
}

function App() {
  return (
    <div className="App">
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedAdmin>
                <AdminDashboard />
              </ProtectedAdmin>
            }
          />
          <Route
            path="/admin/exam/new"
            element={
              <ProtectedAdmin>
                <ExamCreate />
              </ProtectedAdmin>
            }
          />
          <Route
            path="/admin/exam/:examId/results"
            element={
              <ProtectedAdmin>
                <ExamResultsAdmin />
              </ProtectedAdmin>
            }
          />
          <Route path="/exam/:code" element={<ExamStart />} />
          <Route path="/exam/take/:attemptId" element={<ExamTake />} />
          <Route path="/exam/result/:attemptId" element={<ExamResult />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
