import React, { useState, useEffect } from "react";
import {
  FileText,
  Briefcase,
  GraduationCap,
  Award,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
} from "lucide-react";
import axios from "axios";

const CVBuilder = () => {
  const [userId, setUserId] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState("modern");
  const [cvId, setCvId] = useState(null); // Track current CV ID
  const [cvName, setCvName] = useState("My CV"); // Track CV Name
  const [allCVs, setAllCVs] = useState([]); // List of all user's CVs
  const [cvData, setCvData] = useState({
    personalInfo: {
      name: "",
      title: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      summary: "",
    },
    experience: [{ company: "", position: "", duration: "", description: "" }],
    education: [{ institution: "", degree: "", year: "", details: "" }],
    skills: [""],
    certifications: [""],
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem("UUID");
    if (storedUserId) {
      setUserId(storedUserId);
      fetchAllCVs(storedUserId);
    }
  }, []);

  const fetchAllCVs = async (id) => {
    try {
      const response = await axios.get(`http://localhost:9000/api/user/all/${id}`);
      if (response.data.success && response.data.data.length > 0) {
        setAllCVs(response.data.data);
        // Load the most recent one by default
        loadCV(response.data.data[0]);
      } else {
        // No CVs, try fetching profile for auto-fill
        fetchUserProfile(id);
      }
    } catch (error) {
      console.error("Error fetching CVs:", error);
    }
  };

  const loadCV = (cv) => {
    setCvId(cv._id);
    setCvName(cv.cvName || "My CV");
    setSelectedFormat(cv.format || "modern");
    setCvData({
      personalInfo: cv.personalInfo || {},
      experience: cv.experience && cv.experience.length ? cv.experience : [{ company: "", position: "", duration: "", description: "" }],
      education: cv.education && cv.education.length ? cv.education : [{ institution: "", degree: "", year: "", details: "" }],
      skills: cv.skills && cv.skills.length ? cv.skills : [""],
      certifications: cv.certifications && cv.certifications.length ? cv.certifications : [""],
    });
  };

  const createNewCV = () => {
    setCvId(null);
    setCvName("New CV");
    setSelectedFormat("modern");
    // Reset form, but maybe keep personal info? Let's reset but re-fetch profile if needed or just keep current personal info text
    // Better to clear or keep basic info. Let's keep basic info.
    setCvData(prev => ({
      ...prev,
      experience: [{ company: "", position: "", duration: "", description: "" }],
      education: [{ institution: "", degree: "", year: "", details: "" }],
      skills: [""],
      certifications: [""],
    }));
    if (userId) fetchUserProfile(userId); // Re-fetch to ensure fresh start with profile data
  };

  // Deprecated single fetch in favor of list fetch, but keeping helper if needed
  const fetchCV = async (id) => {
    // ... (replaced by fetchAllCVs logic mostly)
  };

  const fetchUserProfile = async (id) => {
    try {
      const response = await axios.get(`http://localhost:9000/api/user/${id}`);
      if (response.data) {
        const user = response.data;
        setCvData((prev) => ({
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            name: user.name || "",
            email: user.email || "",
            // phone: user.phone || "", // user model might differ
            location: user.location || "",
          },
        }));
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const handlePersonalInfoChange = (field, value) => {
    setCvData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  const handleArrayChange = (section, index, field, value) => {
    setCvData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index
          ? typeof item === "string"
            ? value
            : { ...item, [field]: value }
          : item
      ),
    }));
  };

  const addArrayItem = (section, template) => {
    setCvData((prev) => ({
      ...prev,
      [section]: [...prev[section], template],
    }));
  };

  const removeArrayItem = (section, index) => {
    setCvData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  const submitCV = async () => {
    if (!userId) {
      alert("Please login first");
      return;
    }
    try {
      const payload = {
        userId,
        cvId, // Pass current CV ID for updates
        cvName, // Pass Name
        format: selectedFormat,
        personalInfo: cvData.personalInfo,
        experience: cvData.experience,
        education: cvData.education,
        skills: cvData.skills.filter(Boolean),
        certifications: cvData.certifications.filter(Boolean),
      };

      const res = await axios.post(
        "http://localhost:9000/api/user/cv",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("CV saved:", res.data);
      alert("CV saved successfully");
      // Refresh list
      fetchAllCVs(userId);
    } catch (error) {
      console.error(error);
      alert("Failed to save CV");
    }
  };

  const ModernCV = () => (
    <div className="bg-white p-8 shadow-lg min-h-full">
      <div className="border-l-4 border-blue-600 pl-6 mb-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          {cvData.personalInfo.name || "Your Name"}
        </h1>
        <p className="text-xl text-blue-600 mb-4">
          {cvData.personalInfo.title || "Professional Title"}
        </p>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          {cvData.personalInfo.email && (
            <div className="flex items-center gap-1">
              <Mail size={14} />
              <span>{cvData.personalInfo.email}</span>
            </div>
          )}
          {cvData.personalInfo.phone && (
            <div className="flex items-center gap-1">
              <Phone size={14} />
              <span>{cvData.personalInfo.phone}</span>
            </div>
          )}
          {cvData.personalInfo.location && (
            <div className="flex items-center gap-1">
              <MapPin size={14} />
              <span>{cvData.personalInfo.location}</span>
            </div>
          )}
        </div>
      </div>

      {cvData.personalInfo.summary && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
            Summary
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {cvData.personalInfo.summary}
          </p>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
          Experience
        </h2>
        {cvData.experience.map((exp, idx) => (
          <div key={idx} className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {exp.position || "Position"}
            </h3>
            <p className="text-blue-600 font-medium">
              {exp.company || "Company Name"}
            </p>
            <p className="text-sm text-gray-500 mb-2">
              {exp.duration || "Duration"}
            </p>
            <p className="text-gray-700">{exp.description}</p>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
          Education
        </h2>
        {cvData.education.map((edu, idx) => (
          <div key={idx} className="mb-3">
            <h3 className="text-lg font-semibold text-gray-900">
              {edu.degree || "Degree"}
            </h3>
            <p className="text-blue-600">{edu.institution || "Institution"}</p>
            <p className="text-sm text-gray-500">{edu.year || "Year"}</p>
            {edu.details && (
              <p className="text-gray-700 text-sm mt-1">{edu.details}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-3 border-b-2 border-blue-600 pb-1">
          Skills
        </h2>
        <div className="flex flex-wrap gap-2">
          {cvData.skills
            .filter((s) => s)
            .map((skill, idx) => (
              <span
                key={idx}
                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
        </div>
      </div>
    </div>
  );

  const ClassicCV = () => (
    <div className="bg-white p-8 shadow-lg min-h-full">
      <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-1">
          {cvData.personalInfo.name || "Your Name"}
        </h1>
        <p className="text-lg text-gray-700 mb-3">
          {cvData.personalInfo.title || "Professional Title"}
        </p>
        <div className="text-sm text-gray-600 space-y-1">
          {cvData.personalInfo.email && <div>{cvData.personalInfo.email}</div>}
          {cvData.personalInfo.phone && <div>{cvData.personalInfo.phone}</div>}
          {cvData.personalInfo.location && (
            <div>{cvData.personalInfo.location}</div>
          )}
        </div>
      </div>

      {cvData.personalInfo.summary && (
        <div className="mb-6">
          <h2 className="text-lg font-serif font-bold text-gray-900 mb-2 uppercase">
            Professional Summary
          </h2>
          <p className="text-gray-700 text-justify">
            {cvData.personalInfo.summary}
          </p>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-lg font-serif font-bold text-gray-900 mb-3 uppercase">
          Work Experience
        </h2>
        {cvData.experience.map((exp, idx) => (
          <div key={idx} className="mb-4">
            <div className="flex justify-between items-start mb-1">
              <h3 className="font-semibold text-gray-900">
                {exp.position || "Position"}
              </h3>
              <span className="text-sm text-gray-600">
                {exp.duration || "Duration"}
              </span>
            </div>
            <p className="text-gray-700 italic mb-2">
              {exp.company || "Company Name"}
            </p>
            <p className="text-gray-700 text-sm">{exp.description}</p>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <h2 className="text-lg font-serif font-bold text-gray-900 mb-3 uppercase">
          Education
        </h2>
        {cvData.education.map((edu, idx) => (
          <div key={idx} className="mb-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-900">
                  {edu.degree || "Degree"}
                </h3>
                <p className="text-gray-700">
                  {edu.institution || "Institution"}
                </p>
              </div>
              <span className="text-sm text-gray-600">
                {edu.year || "Year"}
              </span>
            </div>
            {edu.details && (
              <p className="text-gray-700 text-sm mt-1">{edu.details}</p>
            )}
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-serif font-bold text-gray-900 mb-3 uppercase">
          Skills
        </h2>
        <p className="text-gray-700">
          {cvData.skills.filter((s) => s).join(" • ")}
        </p>
      </div>
    </div>
  );

  const CreativeCV = () => (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-8 shadow-lg min-h-full">
      <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
          {cvData.personalInfo.name || "Your Name"}
        </h1>
        <p className="text-xl text-gray-700 mb-4">
          {cvData.personalInfo.title || "Professional Title"}
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {cvData.personalInfo.email && (
            <div className="flex items-center gap-2">
              <Mail size={16} className="text-purple-600" />
              <span>{cvData.personalInfo.email}</span>
            </div>
          )}
          {cvData.personalInfo.phone && (
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-purple-600" />
              <span>{cvData.personalInfo.phone}</span>
            </div>
          )}
          {cvData.personalInfo.linkedin && (
            <div className="flex items-center gap-2">
              <Linkedin size={16} className="text-purple-600" />
              <span>{cvData.personalInfo.linkedin}</span>
            </div>
          )}
          {cvData.personalInfo.github && (
            <div className="flex items-center gap-2">
              <Github size={16} className="text-purple-600" />
              <span>{cvData.personalInfo.github}</span>
            </div>
          )}
        </div>
      </div>

      {cvData.personalInfo.summary && (
        <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
          <h2 className="text-2xl font-bold text-purple-600 mb-3 flex items-center gap-2">
            <FileText size={24} />
            About Me
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {cvData.personalInfo.summary}
          </p>
        </div>
      )}

      <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
        <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
          <Briefcase size={24} />
          Experience
        </h2>
        {cvData.experience.map((exp, idx) => (
          <div
            key={idx}
            className="mb-4 last:mb-0 pl-4 border-l-4 border-purple-300"
          >
            <h3 className="text-lg font-semibold text-gray-900">
              {exp.position || "Position"}
            </h3>
            <p className="text-purple-600 font-medium">
              {exp.company || "Company Name"}
            </p>
            <p className="text-sm text-gray-500 mb-2">
              {exp.duration || "Duration"}
            </p>
            <p className="text-gray-700">{exp.description}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
        <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
          <GraduationCap size={24} />
          Education
        </h2>
        {cvData.education.map((edu, idx) => (
          <div key={idx} className="mb-3 last:mb-0">
            <h3 className="text-lg font-semibold text-gray-900">
              {edu.degree || "Degree"}
            </h3>
            <p className="text-purple-600">
              {edu.institution || "Institution"}
            </p>
            <p className="text-sm text-gray-500">{edu.year || "Year"}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg p-6 shadow-md">
        <h2 className="text-2xl font-bold text-purple-600 mb-4 flex items-center gap-2">
          <Award size={24} />
          Skills
        </h2>
        <div className="flex flex-wrap gap-2">
          {cvData.skills
            .filter((s) => s)
            .map((skill, idx) => (
              <span
                key={idx}
                className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2 rounded-full text-sm font-medium"
              >
                {skill}
              </span>
            ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex gap-3 justify-end">
          {/* <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            CV Builder
          </h1> */}
          <button
            onClick={submitCV}
            className="px-5 py-2 mb-3 font-medium text-white  transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200"
            type="submit"
          >
            Create CV
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div className="bg-white rounded-lg shadow-lg p-6 h-fit">
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-4">Choose Format</h2>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setSelectedFormat("modern")}
                  className={`p-3 rounded-lg border-2 transition ${selectedFormat === "modern"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-300"
                    }`}
                >
                  <div className="text-sm font-medium">Modern</div>
                </button>
                <button
                  onClick={() => setSelectedFormat("classic")}
                  className={`p-3 rounded-lg border-2 transition ${selectedFormat === "classic"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-300"
                    }`}
                >
                  <div className="text-sm font-medium">Classic</div>
                </button>
                <button
                  onClick={() => setSelectedFormat("creative")}
                  className={`p-3 rounded-lg border-2 transition ${selectedFormat === "creative"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-300"
                    }`}
                >
                  <div className="text-sm font-medium">Creative</div>
                </button>
              </div>
            </div>

            <div className="space-y-6 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
              {/* Personal Info */}
              <div>
                <h3 className="font-bold text-lg mb-3">Personal Information</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Full Name"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={cvData.personalInfo.name}
                    onChange={(e) =>
                      handlePersonalInfoChange("name", e.target.value)
                    }
                  />
                  <input
                    type="text"
                    placeholder="Professional Title"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={cvData.personalInfo.title}
                    onChange={(e) =>
                      handlePersonalInfoChange("title", e.target.value)
                    }
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={cvData.personalInfo.email}
                    onChange={(e) =>
                      handlePersonalInfoChange("email", e.target.value)
                    }
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={cvData.personalInfo.phone}
                    onChange={(e) =>
                      handlePersonalInfoChange("phone", e.target.value)
                    }
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    className="w-full p-2 border border-gray-300 rounded"
                    value={cvData.personalInfo.location}
                    onChange={(e) =>
                      handlePersonalInfoChange("location", e.target.value)
                    }
                  />
                  <textarea
                    placeholder="Professional Summary"
                    className="w-full p-2 border border-gray-300 rounded"
                    rows="3"
                    value={cvData.personalInfo.summary}
                    onChange={(e) =>
                      handlePersonalInfoChange("summary", e.target.value)
                    }
                  />
                </div>
              </div>

              {/* Experience */}
              <div>
                <h3 className="font-bold text-lg mb-3">Experience</h3>
                {cvData.experience.map((exp, idx) => (
                  <div
                    key={idx}
                    className="mb-4 p-3 border border-gray-200 rounded"
                  >
                    <input
                      type="text"
                      placeholder="Position"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      value={exp.position}
                      onChange={(e) =>
                        handleArrayChange(
                          "experience",
                          idx,
                          "position",
                          e.target.value
                        )
                      }
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      value={exp.company}
                      onChange={(e) =>
                        handleArrayChange(
                          "experience",
                          idx,
                          "company",
                          e.target.value
                        )
                      }
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g., 2020-2023)"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      value={exp.duration}
                      onChange={(e) =>
                        handleArrayChange(
                          "experience",
                          idx,
                          "duration",
                          e.target.value
                        )
                      }
                    />
                    <textarea
                      placeholder="Description"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      rows="2"
                      value={exp.description}
                      onChange={(e) =>
                        handleArrayChange(
                          "experience",
                          idx,
                          "description",
                          e.target.value
                        )
                      }
                    />
                    {idx > 0 && (
                      <button
                        onClick={() => removeArrayItem("experience", idx)}
                        className="text-red-600 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() =>
                    addArrayItem("experience", {
                      company: "",
                      position: "",
                      duration: "",
                      description: "",
                    })
                  }
                  className="text-blue-600 text-sm font-medium"
                >
                  + Add Experience
                </button>
              </div>

              {/* Education */}
              <div>
                <h3 className="font-bold text-lg mb-3">Education</h3>
                {cvData.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="mb-4 p-3 border border-gray-200 rounded"
                  >
                    <input
                      type="text"
                      placeholder="Degree"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      value={edu.degree}
                      onChange={(e) =>
                        handleArrayChange(
                          "education",
                          idx,
                          "degree",
                          e.target.value
                        )
                      }
                    />
                    <input
                      type="text"
                      placeholder="Institution"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      value={edu.institution}
                      onChange={(e) =>
                        handleArrayChange(
                          "education",
                          idx,
                          "institution",
                          e.target.value
                        )
                      }
                    />
                    <input
                      type="text"
                      placeholder="Year"
                      className="w-full p-2 border border-gray-300 rounded mb-2"
                      value={edu.year}
                      onChange={(e) =>
                        handleArrayChange(
                          "education",
                          idx,
                          "year",
                          e.target.value
                        )
                      }
                    />
                    {idx > 0 && (
                      <button
                        onClick={() => removeArrayItem("education", idx)}
                        className="text-red-600 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() =>
                    addArrayItem("education", {
                      institution: "",
                      degree: "",
                      year: "",
                      details: "",
                    })
                  }
                  className="text-blue-600 text-sm font-medium"
                >
                  + Add Education
                </button>
              </div>

              {/* Skills */}
              <div>
                <h3 className="font-bold text-lg mb-3">Skills</h3>
                {cvData.skills.map((skill, idx) => (
                  <div key={idx} className="mb-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Skill"
                      className="flex-1 p-2 border border-gray-300 rounded"
                      value={skill}
                      onChange={(e) =>
                        handleArrayChange("skills", idx, null, e.target.value)
                      }
                    />
                    {idx > 0 && (
                      <button
                        onClick={() => removeArrayItem("skills", idx)}
                        className="text-red-600 text-sm px-2"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => addArrayItem("skills", "")}
                  className="text-blue-600 text-sm font-medium"
                >
                  + Add Skill
                </button>
              </div>
            </div>
          </div>

          {/* CV Preview */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-blue-800 text-white p-3 text-center font-medium">
              CV Preview
            </div>
            <div className="overflow-y-auto max-h-[calc(100vh-150px)]">
              {selectedFormat === "modern" && <ModernCV />}
              {selectedFormat === "classic" && <ClassicCV />}
              {selectedFormat === "creative" && <CreativeCV />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVBuilder;
