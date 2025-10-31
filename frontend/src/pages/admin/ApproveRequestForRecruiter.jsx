import { useState, useEffect } from "react";
import { Check, X, User } from "lucide-react";

const SkeletonCard = () => (
  <div className="p-6 bg-white rounded-lg shadow-sm animate-pulse">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
      <div className="flex items-start mb-4 md:mb-0">
        <div className="w-12 h-12 mr-4 bg-gray-200 rounded-full"></div>
        <div className="flex-1">
          <div className="w-32 h-5 mb-2 bg-gray-200 rounded"></div>
          <div className="w-48 h-4 mb-2 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-36"></div>
        </div>
      </div>
      <div className="flex space-x-2">
        <div className="w-24 h-10 bg-gray-200 rounded-md"></div>
        <div className="w-24 h-10 bg-gray-200 rounded-md"></div>
      </div>
    </div>
  </div>
);

const AdminRecruiterApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState({
    type: null, // "success" or "error"
    message: "",
  });

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await fetch(
          "http://localhost:9000/api/recruiter-applications/pending"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch applications");
        }
        const data = await response.json();
        setApplications(data);
      } catch (error) {
        console.error("Error:", error);
        setStatusMessage({
          type: "error",
          message: "Failed to load applications. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const handleDecision = async (applicationId, decision) => {
    try {
      const response = await fetch(
        `http://localhost:9000/api/recruiter-applications/${applicationId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: decision,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update application");
      }

      setApplications(applications.filter((app) => app._id !== applicationId));
      setStatusMessage({
        type: "success",
        message: `Application ${decision} successfully`,
      });
    } catch (error) {
      console.error("Error:", error);
      setStatusMessage({
        type: "error",
        message: "Failed to update application. Please try again.",
      });
    }
  };

  return (
    <div className="max-w-5xl px-4 py-8 mx-auto">
      <h2 className="mb-8 text-3xl font-bold text-gray-800">
        Pending Recruiter Applications
      </h2>

      {statusMessage.type && (
        <div
          className={`p-4 mb-6 rounded-lg ${
            statusMessage.type === "success"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {statusMessage.message}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full">
            <Check className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800">
            No pending applications
          </h3>
          <p className="text-gray-500">
            All recruiter applications have been processed
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <div
              key={application._id}
              className="p-6 bg-white rounded-lg shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex items-start mb-4 md:mb-0">
                  {application.userId.profilePicture ? (
                    <img
                      src={`http://localhost:9000${application.userId.profilePicture}`}
                      alt="Profile"
                      className="w-12 h-12 mr-4 rounded-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-12 h-12 mr-4 text-gray-400 bg-gray-100 rounded-full">
                      <User className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-medium text-gray-800">
                      {application.userId.name}
                    </h3>
                    <p className="text-gray-600">{application.userId.email}</p>
                    <p className="text-sm text-gray-500">
                      Applied on:{" "}
                      {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleDecision(application._id, "approved")}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleDecision(application._id, "rejected")}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRecruiterApplications;
