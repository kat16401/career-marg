import { LogOutIcon } from "lucide-react";
import { FaHome, FaUserCircle } from "react-icons/fa";
import { Outlet, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useLogout } from "../../hooks/useAuth";

const JobseekerLayout = () => {
  const navigate = useNavigate();

  const { mutate: logout } = useLogout();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="max-w-full mt-8 mx-14">
      <nav className="flex items-center justify-between px-6 py-2 bg-white drop-shadow-md rounded-2xl">
        <div className="flex items-center space-x-4">
          <h1
            onClick={() => navigate("/jobseeker-dashboard")}
            className="mb-2 text-4xl font-bold text-blue-600 cursor-pointer"
          >
            Career<span className="text-black">Marg</span>
          </h1>
        </div>

        <div className="flex items-center space-x-6 text-gray-600">
          <div
            onClick={() => navigate("/jobseeker-dashboard")}
            className="flex flex-col items-center cursor-pointer hover:text-black"
          >
            <FaHome size={20} />
            <span className="text-xs">Home</span>
          </div>
          {/* <div className="flex flex-col items-center cursor-pointer hover:text-black">
            <FaBriefcase size={20} />
            <span className="text-xs">Jobs</span>
          </div> */}
          {/* <div className="relative flex flex-col items-center cursor-pointer hover:text-black">
            <FaBell size={20} />
            <span className="text-xs">Notifications</span>
          </div> */}
          <div
            className="flex flex-col items-center cursor-pointer hover:text-black"
            onClick={() => navigate("/jobseeker-dashboard/profile")}
          >
            <FaUserCircle size={20} />
            <span className="text-xs">Profile</span>
          </div>
          <div
            className="flex flex-col items-center text-red-500 cursor-pointer hover:text-red-700"
            onClick={handleLogout}
          >
            <LogOutIcon size={20} />
            <span className="text-xs">Logout</span>
          </div>
        </div>
      </nav>

      <main className="mt-8">
        <Outlet />
      </main>
    </div>
  );
};

export default JobseekerLayout;
