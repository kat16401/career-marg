import { useEffect, useState } from "react";

const RecruiterProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const id = localStorage.getItem("UUID");
        if (!id) {
          throw new Error("User ID not found in localStorage");
        }

        const response = await fetch(`http://localhost:9000/api/users/${id}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.status}`);
        }

        const data = await response.json();
        setProfile(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-t-2 border-b-2 border-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 mt-4 border border-red-200 rounded-lg bg-red-50">
        <h3 className="font-medium text-red-800">Error loading profile</h3>
        <p className="mt-2 text-red-600">{error}</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-6 mt-4 border border-gray-200 rounded-lg bg-gray-50">
        <p className="text-gray-500">Profile not found</p>
      </div>
    );
  }

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 overflow-hidden bg-white rounded-lg shadow">
      <div className="px-6 py-12 bg-gradient-to-r from-blue-500 to-indigo-600">
        <div className="flex flex-col items-center">
          {profile.profilePicture ? (
            <img
              src={profile.profilePicture}
              alt={profile.name}
              className="object-cover w-24 h-24 border-4 border-white rounded-full"
            />
          ) : (
            <div className="flex items-center justify-center w-24 h-24 text-xl font-bold text-blue-600 bg-white border-4 border-white rounded-full">
              {getInitials(profile.name)}
            </div>
          )}
          <h1 className="mt-4 text-2xl font-bold text-white">{profile.name}</h1>
          <span className="mt-1 text-blue-100">{profile.role}</span>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium tracking-wide text-gray-500 uppercase">
              Email
            </h3>
            <p className="mt-1 text-gray-800">{profile.email}</p>
          </div>

          <div>
            <h3 className="text-sm font-medium tracking-wide text-gray-500 uppercase">
              Account Created
            </h3>
            <p className="mt-1 text-gray-800">
              {new Date(profile.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium tracking-wide text-gray-500 uppercase">
              Last Updated
            </h3>
            <p className="mt-1 text-gray-800">
              {new Date(profile.updatedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterProfile;
