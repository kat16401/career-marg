import {
  FaFacebook,
  FaLinkedin,
  FaTwitter,
  FaGithub,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
} from "react-icons/fa";

const UserProfileCard = () => {
  const user = {
    photo: "https://via.placeholder.com/150",
    name: "John Doe",
    address: "123 Main St, Kathmandu, Nepal",
    email: "john.doe@example.com",
    phone: "+977-9812345678",
    socials: {
      facebook: "https://facebook.com/johndoe",
      twitter: "https://twitter.com/johndoe",
      linkedin: "https://linkedin.com/in/johndoe",
      github: "https://github.com/johndoe",
    },
    profile: {
      profile: [
        "Motivated and detail-oriented frontend developer with a strong passion for building intuitive and responsive web applications.",
        "Proven ability to work effectively in team environments and consistently meet project deadlines with quality deliverables.",
      ],
      experiences: [
        {
          role: "Frontend Developer",
          company: "ABC Tech",
          year: "2023 - Present",
        },
        { role: "Intern", company: "XYZ Solutions", year: "2022 - 2023" },
      ],
      education: [
        {
          degree: "BSc in Computer Science",
          institution: "Tribhuvan University",
          year: "2019 - 2023",
        },
      ],
      technicalSkills: [
        "React",
        "Node.js",
        "MongoDB",
        "HTML",
        "CSS",
        "Tailwind",
        "Git",
      ],
      softSkills: [
        "Communication",
        "Teamwork",
        "Time Management",
        "Problem Solving",
      ],
      languages: ["English", "Nepali", "Hindi"],
      interests: ["Coding", "Gaming", "Traveling", "Music"],
    },
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-10 bg-gradient-to-br from-indigo-50 to-white">
      <div className="flex flex-col w-full max-w-5xl gap-8 p-8 bg-white shadow-2xl rounded-3xl md:flex-row md:p-10">
        {/* Left Panel */}
        <div className="flex flex-col items-center text-center md:items-start md:w-1/3 md:text-left">
          <img
            src={user.photo}
            alt="User"
            className="object-cover w-40 h-40 mb-4 border-4 border-indigo-100 rounded-full shadow-lg"
          />
          <h2 className="text-3xl font-bold text-gray-800">{user.name}</h2>
          <div className="mt-3 space-y-1 text-gray-600">
            <p className="flex items-center gap-2">
              <FaMapMarkerAlt /> {user.address}
            </p>
            <p className="flex items-center gap-2">
              <FaEnvelope /> {user.email}
            </p>
            <p className="flex items-center gap-2">
              <FaPhoneAlt /> {user.phone}
            </p>
          </div>
          <div className="flex justify-center gap-4 mt-5 md:justify-start">
            {user.socials.facebook && (
              <a href={user.socials.facebook} target="_blank" rel="noreferrer">
                <FaFacebook className="text-blue-600 transition-transform duration-200 hover:scale-110" />
              </a>
            )}
            {user.socials.twitter && (
              <a href={user.socials.twitter} target="_blank" rel="noreferrer">
                <FaTwitter className="transition-transform duration-200 text-sky-400 hover:scale-110" />
              </a>
            )}
            {user.socials.linkedin && (
              <a href={user.socials.linkedin} target="_blank" rel="noreferrer">
                <FaLinkedin className="text-blue-800 transition-transform duration-200 hover:scale-110" />
              </a>
            )}
            {user.socials.github && (
              <a href={user.socials.github} target="_blank" rel="noreferrer">
                <FaGithub className="transition-transform duration-200 hover:scale-110" />
              </a>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full space-y-6 md:w-2/3">
          <Section title="Profile" items={user.profile.profile} />
          <Section title="Experience" items={user.profile.experiences} />
          <Section title="Education" items={user.profile.education} />
          <SkillList
            title="Technical Skills"
            skills={user.profile.technicalSkills}
          />
          <SkillList title="Soft Skills" skills={user.profile.softSkills} />
          <SkillList title="Languages" skills={user.profile.languages} />
          <SkillList title="Interests" skills={user.profile.interests} />

          <div className="pt-6 text-right">
            <button
              onClick={() => alert(`Notification sent to ${user.name}`)}
              className="px-6 py-2 text-white transition duration-300 bg-green-600 rounded-full shadow hover:bg-green-700"
            >
              Hire
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, items }) => (
  <div>
    <h3 className="mb-2 text-xl font-semibold text-indigo-800">{title}</h3>
    {title === "Profile" ? (
      <div className="space-y-2 text-gray-700">
        {items.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    ) : (
      <ul className="space-y-1 text-gray-700 list-disc list-inside">
        {items.map((item, i) => (
          <li key={i}>
            {item.role || item.degree} - {item.company || item.institution} (
            {item.year})
          </li>
        ))}
      </ul>
    )}
  </div>
);

const SkillList = ({ title, skills }) => (
  <div>
    <h3 className="mb-2 text-xl font-semibold text-indigo-800">{title}</h3>
    <div className="flex flex-wrap gap-2">
      {skills.map((skill, i) => (
        <span
          key={i}
          className="px-3 py-1 text-sm text-indigo-700 bg-indigo-100 rounded-full shadow-sm"
        >
          {skill}
        </span>
      ))}
    </div>
  </div>
);

export default UserProfileCard;
