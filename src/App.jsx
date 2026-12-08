import React, { lazy, Suspense } from "react";
import { ToastContainer } from "react-toastify";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router";
import AccessibleNavigationAnnouncer from "@/components/AccessibleNavigationAnnouncer";
import PrivateRoute from "@/components/login/PrivateRoute";
import { isJobsPublicSite } from "@/utils/jobsPublicSite";

const Layout = lazy(() => import("@/layout/Layout"));
const Login = lazy(() => import("@/pages/Login"));
const SignUp = lazy(() => import("@/pages/SignUp"));
const ForgetPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const JobApplicationForm = lazy(() => import("@/pages/JobApplicationForm"));

const JobsPublicRoutes = () => (
  <Routes>
    <Route path="/job-application-form" element={<JobApplicationForm />} />
    <Route path="/" element={<Navigate to="/job-application-form" replace />} />
    <Route path="*" element={<Navigate to="/job-application-form" replace />} />
  </Routes>
);

const CrmRoutes = () => (
  <Routes>
    <Route path="/job-application-form" element={<JobApplicationForm />} />
    <Route
      path="*"
      element={
        <PrivateRoute>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgetPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/*" element={<Layout />} />
          </Routes>
        </PrivateRoute>
      }
    />
  </Routes>
);

const App = () => {
  const jobsSite = isJobsPublicSite();

  return (
    <>
      <ToastContainer />
      <Router>
        <AccessibleNavigationAnnouncer />
        <Suspense fallback={<div>Loading...</div>}>
          {jobsSite ? <JobsPublicRoutes /> : <CrmRoutes />}
        </Suspense>
      </Router>
    </>
  );
};

export default App;