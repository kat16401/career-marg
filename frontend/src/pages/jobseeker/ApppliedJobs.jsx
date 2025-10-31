import {
  Briefcase,
  MapPin,
  FileText,
  ArrowLeft,
  Mail,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, AlertTriangle, X } from "lucide-react";

const getStatusStyle = (status) => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "reviewed":
      return "bg-blue-100 text-blue-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "accepted":
      return "bg-green-100 text-green-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default function AppliedJobs() {
  const navigate = useNavigate();
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState({
    type: null, // "success", "error"
    message: "",
  });

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        setLoading(true);
        const userId = localStorage.getItem("UUID");
        if (!userId) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          `http://localhost:9000/api/job-application/user/${userId}`
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }

        const data = await response.json();
        setAppliedJobs(data);
      } catch (err) {
        setError(err.message);
        setStatus({
          type: "error",
          message: "Failed to fetch applied jobs. Please try again later.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAppliedJobs();
  }, [navigate]);

  const handleDeleteApplication = async (applicationId) => {
    try {
      const response = await fetch(
        `http://localhost:9000/api/job-application/${applicationId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to delete: ${response.status}`);
      }

      setAppliedJobs(appliedJobs.filter((job) => job._id !== applicationId));
      setStatus({
        type: "success",
        message: "Application deleted successfully!",
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: "Failed to delete application. Please try again.",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="max-w-md p-6 bg-white rounded-lg shadow-md">
          <h2 className="mb-2 text-xl font-bold text-red-500">Error</h2>
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 mt-4 text-white bg-blue-500 rounded-md hover:bg-blue-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl px-4 py-10 mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate("/jobseeker-dashboard")}
        className="flex items-center mb-6 text-gray-600 transition-colors hover:text-gray-900"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back to Dashboard
      </button>

      <h2 className="mb-8 text-3xl font-bold text-gray-800">
        Your Applied Jobs
      </h2>

      {/* Status message */}
      {status.type && (
        <div
          className={`mb-6 p-4 rounded-lg flex items-start ${
            status.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {status.type === "success" ? (
            <Check className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p>{status.message}</p>
          </div>
          <button
            onClick={() => setStatus({ type: null, message: "" })}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {appliedJobs.length === 0 ? (
        <div className="p-6 text-center bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">{`You haven't applied to any jobs yet.`}</p>
          <button
            onClick={() => navigate("/jobseeker-dashboard")}
            className="px-4 py-2 mt-4 text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {appliedJobs.map((application) => (
            <div
              key={application._id}
              className="flex flex-col p-6 transition-shadow bg-white shadow-md group rounded-2xl hover:shadow-lg md:flex-row"
            >
              <div className="flex items-start flex-1 gap-4">
                {/* Placeholder logo */}
                <div className="flex items-center justify-center text-xl font-bold text-gray-500 bg-gray-100 rounded-full w-14 h-14">
                  {application.jobId?.title?.[0] || "J"}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800">
                    {application.jobId?.title || "Job Title"}
                  </h3>
                  <p className="flex items-center gap-1 text-gray-600">
                    <Briefcase size={16} className="text-gray-500" />
                    {application.jobId?.companyAddress || "Company"}
                  </p>
                  <p className="flex items-center gap-1 text-gray-600">
                    <MapPin size={16} className="text-gray-500" />
                    {application.jobId?.workType === "Remote"
                      ? "Remote"
                      : application.jobId?.companyAddress || "Location"}
                  </p>

                  {/* Recruiter Contact Info */}
                  {application.recruiterId && (
                    <div className="mt-2 space-y-1">
                      <p className="text-sm font-medium text-gray-700">
                        Recruiter:
                      </p>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <User size={14} className="text-gray-500" />
                        {application.recruiterId?.name || "Recruiter Name"}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Mail size={14} className="text-gray-500" />
                        {application.recruiterId?.email ||
                          "recruiter@example.com"}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 mt-3">
                    <a
                      href={`http://localhost:9000${application.pdf}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-blue-600 hover:text-blue-700"
                    >
                      <FileText size={16} className="mr-1" />
                      View Resume
                    </a>
                    <span className="text-gray-400">•</span>
                    <span className="text-sm text-gray-400">
                      Applied on {formatDate(application.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between mt-4 md:mt-0 md:ml-4">
                <span
                  className={`px-4 py-1 rounded-full text-sm font-medium whitespace-nowrap capitalize ${getStatusStyle(
                    application.status
                  )}`}
                >
                  {application.status || "pending"}
                </span>
                <button
                  onClick={() => handleDeleteApplication(application._id)}
                  className="px-3 py-1 mt-3 text-sm text-red-600 transition-colors bg-red-100 rounded-md hover:bg-red-200"
                >
                  Withdraw Application
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
