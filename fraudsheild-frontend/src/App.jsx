
import { Routes, Route } from "react-router-dom";

import Home from "./Pages/Home";
import Dashboard from "./Pages/Dashboard";
import Reports from "./Pages/Reports";
import About from "./Pages/About";
import Layout from "./Pages/Layout";
import Message from "./Pages/Message";
import Email from "./Pages/Email";
import EmailHistory from "./Pages/EmailHistory";

export const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="scan" element={<Message />} />
        <Route path="email-scan" element={<Email />} />
        <Route path="email-history" element={<EmailHistory />} />
        <Route path="reports" element={<Reports />} />
        <Route path="about" element={<About />} />
      </Route>
    </Routes>
  );
};
