import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import "@/App.css";

import Home from "@/pages/Home";
import ExamTake from "@/pages/ExamTake";
import ExamResult from "@/pages/ExamResult";

function App() {
  return (
    <div className="App">
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/exam/take/:attemptId" element={<ExamTake />} />
          <Route path="/exam/result/:attemptId" element={<ExamResult />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
