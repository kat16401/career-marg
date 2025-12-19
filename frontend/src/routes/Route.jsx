import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home"; // Import Home.jsx
import Login from "../pages/LoginPage";
import Signup from "../pages/SignupPage";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminDashboard from "../pages/admin/AdminDashboard";
import RecruiterDashboard from "../pages/recruiter/RecruiterDashboard";
import JobSeekerDashboard from "../pages/jobseeker/JobSeekerDashboard";
import JobDetails from "../components/JobDetails";
import RecruiterJobForm from "../pages/recruiter/RecruiterJobForm";
import JobApplication from "../components/JobApplication";
import Users from "../pages/admin/Users";
import Categories from "../pages/admin/Categories";
import AppliedJobs from "../pages/jobseeker/ApppliedJobs";
import SavedJobs from "../pages/jobseeker/SavedJobs";
import JobSeekerProfile from "../pages/jobseeker/JobSeekerProfile";
import JobApplicants from "../pages/recruiter/JobApplicants";
import OpenJobs from "../pages/recruiter/OpenJobs";
import ClosedJobs from "../pages/recruiter/ClosedJobs";
import AdminLayout from "../pages/admin/AdminLayout";
import RecruiterLayout from "../pages/recruiter/RecruiterLayout";
import UserProfileCard from "../components/UserProfileCard";
import RecruiterProfile from "../pages/recruiter/Profile";
import JobseekerLayout from "../pages/jobseeker/JobseekerLayout";
import RegisterAsRecruiter from "../pages/jobseeker/RegisterAsRecruiter";
import AdminRecruiterApplications from "../pages/admin/ApproveRequestForRecruiter";
import Jobs from "../pages/Jobs";
import BrowseJobs from "../pages/jobseeker/BrowseJobs";
import JProfile from "../pages/recruiter/JProfile";
import EditJobForm from "../pages/recruiter/EditJobForm";
import CVBuilder from "../components/CVBuilder";

export const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/jobs", element: <Jobs /> },
  { path: "job-details/:id", element: <JobDetails /> },
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  { path: "/user/cv-builder", element: <CVBuilder /> },
  { path: "/user-profile-card", element: <UserProfileCard /> },
  {
    path: "/admin-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AdminDashboard />,
      },
      {
        path: "categories",
        element: <Categories />,
      },
      {
        path: "users",
        element: <Users />,
      },
      {
        path: "approve-request",
        element: <AdminRecruiterApplications />,
      },
    ],
  },
  {
    path: "/recruiter-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["recruiter"]}>
        <RecruiterLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <RecruiterDashboard />,
      },
      {
        path: "open-jobs",
        element: <OpenJobs />,
      },
      {
        path: "jobseeker-profile/:id",
        element: <JProfile />,
      },
      {
        path: "edit-job/:id",
        element: <EditJobForm />,
      },
      {
        path: "closed-jobs",
        element: <ClosedJobs />,
      },
      {
        path: "post-job",
        element: <RecruiterJobForm />,
      },
      {
        path: "job-applicants",
        element: <JobApplicants />,
      },
      {
        path: "profile",
        element: <RecruiterProfile />,
      },
    ],
  },
  {
    path: "/jobseeker-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["jobseeker"]}>
        <JobseekerLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "browse-jobs",
        element: <BrowseJobs />,
      },
      {
        index: true,
        element: <JobSeekerDashboard />,
      },
      {
        path: "apply",
        element: <JobApplication />,
      },
      {
        path: "profile",
        element: <JobSeekerProfile />,
      },
      {
        path: "applied-jobs",
        element: <AppliedJobs />,
      },
      {
        path: "saved-jobs",
        element: <SavedJobs />,
      },
      {
        path: "apply-recruiter",
        element: <RegisterAsRecruiter />,
      },
    ],
  },
  { path: "*", element: <Home /> },
]);
