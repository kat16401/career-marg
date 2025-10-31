import { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FaBell,
  FaTimes,
  FaTrash,
  FaHome,
  FaSignOutAlt,
  FaBriefcase,
} from "react-icons/fa";
import { CgClose } from "react-icons/cg";
import { useLogout } from "../../hooks/useAuth";
import PropTypes from "prop-types";
import NotificationsDropdown from "../../components/NotificationDropdown";

const RecruiterLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openNotificationModal, setOpenNotificationModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const { mutate: logout } = useLogout();

  const deleteNotification = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notification deleted");
    } catch (error) {
      console.error("Failed to delete notification", error);
      toast.error("Failed to delete notification");
    }
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const response = await axios.get("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(response.data);
        setUnreadCount(response.data.filter((n) => !n.read).length);
      } catch (error) {
        console.error("Failed to fetch notifications", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 300000); // Every 5 minutes
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const response = await axios.get("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(response.data);
        setUnreadCount(response.data.filter((n) => !n.read).length);
      } catch (error) {
        console.error("Failed to fetch notifications", error);
      } finally {
        setLoading(false);
      }
    };

    if (openNotificationModal) fetchNotifications();
  }, [openNotificationModal]);

  const handleLogout = () => {
    logout();
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-3 bg-white shadow-sm">
        <h1 className="text-3xl font-bold">
          Career<span className="text-blue-600">Marg</span>
        </h1>

        <div className="flex items-center gap-4">
          <NavLink
            icon={<FaHome />}
            label="Dashboard"
            onClick={() => navigate("/recruiter-dashboard")}
            active={isActive("/recruiter-dashboard")}
          />
          <NavLink
            icon={<FaBriefcase />}
            label="Open Jobs"
            onClick={() => navigate("/recruiter-dashboard/open-jobs")}
            active={isActive("/recruiter-dashboard/open-jobs")}
          />
          <NavLink
            icon={<CgClose />}
            label="Closed Jobs"
            onClick={() => navigate("/recruiter-dashboard/closed-jobs")}
            active={isActive("/recruiter-dashboard/closed-jobs")}
          />

          {/* Notification Button */}
          <NotificationsDropdown userId={localStorage.getItem("UUID")} />

          {/* Settings Button */}
          <div className="relative">
            <button
              onClick={handleLogout}
              className="relative p-2 text-red-500 transition-all rounded-full hover:scale-110 hover:duration-300 hover:text-red-600"
            >
              <FaSignOutAlt size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="px-6 pt-20 pb-8 mx-auto">
        <Outlet />
      </main>

      {/* Notification Modal */}
      {openNotificationModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30"
          onClick={() => setOpenNotificationModal(false)}
        >
          <div
            className="w-full max-w-md p-6 bg-white rounded-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Notifications
              </h2>
              <button
                onClick={() => setOpenNotificationModal(false)}
                className="p-1 text-gray-400 transition-colors rounded-full hover:text-gray-600 hover:bg-gray-100"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-10 h-10 border-4 border-gray-200 rounded-full border-t-blue-600 animate-spin"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center">
                <FaBell className="w-12 h-12 mx-auto text-gray-300" />
                <p className="mt-4 text-gray-500">No notifications available</p>
              </div>
            ) : (
              <ul className="space-y-3 overflow-y-auto max-h-96">
                {notifications.map((notification) => (
                  <li
                    key={notification.id}
                    className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">
                          {notification.title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                          {notification.message}
                        </p>
                        {notification.timestamp && (
                          <p className="mt-2 text-xs text-gray-400">
                            {new Date(notification.timestamp).toLocaleString()}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        className="p-1 ml-2 text-gray-400 transition-colors rounded-full hover:text-red-500 hover:bg-red-50"
                        aria-label="Delete notification"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for navigation links
const NavLink = ({ icon, label, onClick, active }) => (
  <button
    onClick={onClick}
    className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      active ? "text-blue-600 bg-blue-50" : "text-gray-700 hover:bg-gray-100"
    }`}
  >
    <span className="mr-2">{icon}</span>
    {label}
  </button>
);

NavLink.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  active: PropTypes.bool.isRequired,
};

export default RecruiterLayout;
