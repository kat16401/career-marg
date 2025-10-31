import { useEffect, useState } from "react";
import { FaList, FaTachometerAlt, FaUsers, FaNewspaper } from "react-icons/fa";
import { IoLogOut } from "react-icons/io5";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useLogout } from "../../hooks/useAuth";

const AdminLayout = () => {
  const location = useLocation();

  const { mutate: logout } = useLogout();

  const [activeTab, setActiveTab] = useState("dashboard");

  // Update active tab based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("approve-request")) setActiveTab("applications");
    else if (path.includes("users")) setActiveTab("users");
    else if (path.includes("categories")) setActiveTab("categories");
    else setActiveTab("dashboard");
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin-dashboard",
      icon: <FaTachometerAlt className="text-lg" />,
      id: "dashboard",
    },
    {
      name: "Applications",
      path: "/admin-dashboard/approve-request",
      icon: <FaNewspaper className="text-lg" />,
      id: "applications",
    },
    {
      name: "Users",
      path: "/admin-dashboard/users",
      icon: <FaUsers className="text-lg" />,
      id: "users",
    },
    {
      name: "Categories",
      path: "/admin-dashboard/categories",
      icon: <FaList className="text-lg" />,
      id: "categories",
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="bg-white shadow-lg w-72">
        <div className="flex items-center justify-center h-20 bg-indigo-700">
          <h2 className="text-2xl font-bold text-white">Admin Portal</h2>
        </div>

        <nav className="flex flex-col justify-between h-[calc(100%-5rem)] p-4">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? "bg-indigo-100 text-indigo-800 font-medium"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <span
                  className={
                    activeTab === item.id ? "text-indigo-600" : "text-gray-500"
                  }
                >
                  {item.icon}
                </span>
                <span>{item.name}</span>
                {activeTab === item.id && (
                  <div className="w-1 h-5 ml-auto bg-indigo-600 rounded-full"></div>
                )}
              </Link>
            ))}
          </div>

          <div className="pt-6 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 space-x-3 text-red-600 transition-all duration-200 rounded-lg hover:bg-red-50"
            >
              <IoLogOut className="text-lg" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      <main className="flex flex-col flex-1 overflow-hidden">
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
          <div className="p-6 ">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
