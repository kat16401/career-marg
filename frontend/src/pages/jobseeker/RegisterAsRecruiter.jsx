import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, AlertTriangle, X } from "lucide-react";

const RegisterAsRecruiter = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState({
    type: null, // "success", "error"
    message: "",
  });
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplicationStatus = async () => {
      const userId = localStorage.getItem("UUID");
      if (!userId) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:9000/api/recruiter-applications/status/${userId}`
        );
        const data = await response.json();
        setApplicationStatus(data);
      } catch (error) {
        console.error("Error fetching application status:", error);
        setStatus({
          type: "error",
          message: "Failed to check application status",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchApplicationStatus();
  }, [navigate]);

  const handleSubmit = async () => {
    const userId = localStorage.getItem("UUID");
    if (!userId) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:9000/api/recruiter-applications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setStatus({
          type: "success",
          message: "Application submitted successfully!",
        });
        setApplicationStatus({
          hasApplied: true,
          status: "pending",
          message: null,
        });
      } else {
        setStatus({
          type: "error",
          message: data.message || "Error submitting application",
        });
      }
    } catch (error) {
      console.error("Error submitting application:", error);
      setStatus({
        type: "error",
        message: "Network error. Please try again later.",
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

  return (
    <div className="max-w-2xl px-4 mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate("/jobseeker-dashboard")}
        className="flex items-center mb-6 text-gray-600 transition-colors hover:text-gray-900"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back to Dashboard
      </button>

      <div className="overflow-hidden bg-white shadow-sm rounded-xl">
        {/* Header */}
        <div className="p-6 text-white bg-blue-600">
          <h1 className="mb-1 text-2xl font-bold">
            Apply to Become a Recruiter
          </h1>
          <p className="text-blue-100">
            Submit your request to post jobs and manage candidates
          </p>
        </div>

        {/* Status message */}
        {status.type && (
          <div
            className={`mx-6 mt-6 p-4 rounded-lg flex items-start ${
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

        {/* Content */}
        <div className="p-6">
          {applicationStatus?.hasApplied ? (
            <div className="p-4 rounded-lg bg-gray-50">
              <h3 className="mb-2 text-lg font-medium text-gray-800">
                Your Application Status
              </h3>
              <div className="flex items-center">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                    applicationStatus.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : applicationStatus.status === "approved"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {applicationStatus.status}
                </span>
                {applicationStatus.message && (
                  <p className="ml-3 text-gray-600">
                    {applicationStatus.message}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h3 className="mb-2 text-lg font-medium text-gray-800">
                  Requirements
                </h3>
                <ul className="pl-5 space-y-2 text-gray-600 list-disc">
                  <li>Valid professional identification</li>
                  <li>Company affiliation (if applicable)</li>
                  <li>Agreement to platform terms</li>
                </ul>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleSubmit}
                  className="w-full px-4 py-3 font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Submit Application
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterAsRecruiter;
