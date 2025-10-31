import { useState, useEffect } from "react";
import {
  User,
  Briefcase,
  Mail,
  Calendar,
  Award,
  Info,
  MapPin,
  ChevronLeft,
  Heart,
  Shield,
} from "lucide-react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

// Skeleton component for profile loading state
const ProfileSkeleton = () => {
  return (
    <div className="min-h-screen py-12 bg-gray-50">
      <div className="max-w-4xl px-6 mx-auto">
        <div className="w-32 h-6 mb-6 bg-gray-200 rounded animate-pulse"></div>

        <div className="overflow-hidden bg-white shadow-sm rounded-xl">
          {/* Header Skeleton */}
          <div className="p-8 bg-gray-200 animate-pulse">
            <div className="w-64 h-8 bg-gray-300 rounded"></div>
          </div>

          {/* Main content Skeleton */}
          <div className="p-8">
            <div className="flex flex-col gap-8 md:flex-row">
              {/* Profile picture skeleton */}
              <div className="flex flex-col items-center md:w-1/4">
                <div className="w-32 h-32 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="h-10 mt-6 bg-gray-200 rounded-full w-28 animate-pulse"></div>
              </div>

              {/* Profile info skeleton */}
              <div className="md:w-3/4">
                <div className="mb-6">
                  <div className="w-48 h-8 mb-2 bg-gray-200 rounded animate-pulse"></div>
                  <div className="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
                </div>

                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="flex items-start">
                      <div className="w-6 h-6 mr-3 bg-gray-200 rounded animate-pulse"></div>
                      <div className="flex-1">
                        <div className="w-16 h-4 mb-2 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="w-6 h-6 mr-3 bg-gray-200 rounded animate-pulse"></div>
                      <div className="flex-1">
                        <div className="w-16 h-4 mb-2 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-32 h-6 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start pt-2">
                    <div className="w-6 h-6 mr-3 bg-gray-200 rounded animate-pulse"></div>
                    <div className="flex-1">
                      <div className="w-16 h-4 mb-2 bg-gray-200 rounded animate-pulse"></div>
                      <div className="w-full h-20 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  </div>

                  <div className="flex items-start pt-2">
                    <div className="w-6 h-6 mr-3 bg-gray-200 rounded animate-pulse"></div>
                    <div className="flex-1">
                      <div className="w-16 h-4 mb-2 bg-gray-200 rounded animate-pulse"></div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="w-16 h-8 bg-gray-200 rounded-full animate-pulse"
                          ></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const JProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams(); // Get the user ID from the URL
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        if (!id) {
          throw new Error("User ID not found in URL");
        }

        const userResponse = await axios.get(
          `http://localhost:9000/api/users/${id}`
        );
        setProfile(userResponse.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleBackToDashboard = () => {
    navigate("/recruiter-dashboard");
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="max-w-md p-8 bg-white rounded-lg shadow-md">
          <h2 className="mb-4 text-xl font-semibold text-red-500">
            Error Loading Profile
          </h2>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 mt-6 text-white transition-colors bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-50"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen py-12 bg-gray-50">
      <div className="max-w-4xl px-6 mx-auto">
        <button
          onClick={handleBackToDashboard}
          className="flex items-center mb-6 text-sm font-medium text-blue-600 transition-colors hover:text-blue-800 group focus:outline-none"
        >
          <span className="flex items-center justify-center mr-2 transition-transform group-hover:-translate-x-1">
            <ChevronLeft size={16} />
          </span>
          Back to Dashboard
        </button>

        <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-xl">
          {/* Header */}
          <div className="p-8 bg-gradient-to-r from-blue-600 to-indigo-700">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-medium text-white">
                Candidate Profile
              </h1>
              {profile.openToWork && (
                <div className="flex items-center px-4 py-2 text-xs font-medium text-white bg-green-500 bg-opacity-25 rounded-full">
                  <Shield size={12} className="mr-1" />
                  Available for Hire
                </div>
              )}
            </div>
          </div>

          {/* Main content */}
          <div className="p-8">
            <div className="flex flex-col gap-8 md:flex-row">
              {/* Profile picture section */}
              <div className="flex flex-col items-center md:w-1/4">
                <div className="relative">
                  <div className="flex items-center justify-center w-32 h-32 overflow-hidden bg-white border-4 border-white rounded-full shadow-md">
                    {profile.profilePicture ? (
                      <img
                        src={`http://localhost:9000${profile.profilePicture}`}
                        alt={profile.name}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full bg-gray-100">
                        <User size={52} className="text-gray-400" />
                      </div>
                    )}
                  </div>

                  {profile.openToWork && (
                    <div className="absolute bottom-0 right-0 flex items-center justify-center w-8 h-8 bg-green-500 border-2 border-white rounded-full">
                      <Briefcase size={14} className="text-white" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center mt-4">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {profile.name}
                  </h2>
                  <p className="text-gray-500 capitalize">{profile.role}</p>
                </div>

                <a
                  className="flex items-center justify-center px-4 py-2 mt-4 text-sm font-medium text-gray-700 transition-colors bg-gray-100 rounded-full cursor-pointer hover:bg-gray-200"
                  href={`mailto:${profile.email}`}
                >
                  <Mail size={14} className="mr-2 text-blue-500" />
                  Contact
                </a>
              </div>

              {/* Profile info */}
              <div className="md:w-3/4">
                <div className="p-6 mb-6 border border-gray-100 rounded-lg bg-gray-50">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="flex items-start">
                      <Mail className="mt-1 mr-3 text-blue-500" size={16} />
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase">
                          Email
                        </p>
                        <p className="text-gray-800">{profile.email}</p>
                      </div>
                    </div>

                    {profile.location && (
                      <div className="flex items-start">
                        <MapPin className="mt-1 mr-3 text-blue-500" size={16} />
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase">
                            Location
                          </p>
                          <p className="text-gray-800">{profile.location}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start">
                      <Calendar className="mt-1 mr-3 text-blue-500" size={16} />
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase">
                          Joined
                        </p>
                        <p className="text-gray-800">
                          {formatDate(profile.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <Briefcase
                        className="mt-1 mr-3 text-blue-500"
                        size={16}
                      />
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase">
                          Status
                        </p>
                        <p
                          className={`font-medium ${
                            profile.openToWork
                              ? "text-green-600"
                              : "text-gray-600"
                          }`}
                        >
                          {profile.openToWork
                            ? "Open to Work"
                            : "Not Looking for Work"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {profile.bio && (
                    <div className="p-6 transition-shadow border border-gray-100 rounded-lg hover:shadow-sm">
                      <div className="flex items-center mb-3">
                        <Info className="mr-2 text-blue-500" size={18} />
                        <h3 className="text-lg font-medium text-gray-800">
                          Bio
                        </h3>
                      </div>
                      <p className="leading-relaxed text-gray-700">
                        {profile.bio}
                      </p>
                    </div>
                  )}

                  {profile.skills?.length > 0 && (
                    <div className="p-6 transition-shadow border border-gray-100 rounded-lg hover:shadow-sm">
                      <div className="flex items-center mb-3">
                        <Award className="mr-2 text-blue-500" size={18} />
                        <h3 className="text-lg font-medium text-gray-800">
                          Skills
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 text-sm font-medium text-blue-700 transition-colors rounded-full bg-blue-50 hover:bg-blue-100"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {profile.interests?.length > 0 && (
                    <div className="p-6 transition-shadow border border-gray-100 rounded-lg hover:shadow-sm">
                      <div className="flex items-center mb-3">
                        <Heart className="mr-2 text-blue-500" size={18} />
                        <h3 className="text-lg font-medium text-gray-800">
                          Interests
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {profile.interests.map((interest) => (
                          <span
                            key={interest._id}
                            className="px-3 py-1 text-sm font-medium text-indigo-700 transition-colors rounded-full bg-indigo-50 hover:bg-indigo-100"
                          >
                            {interest.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JProfile;
