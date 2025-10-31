/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  FaUsers,
  FaUserTie,
  FaClipboardList,
  FaChartLine,
  FaCalendarAlt,
  FaSync,
} from "react-icons/fa";
import { toast } from "react-toastify";

// Color constants
const COLORS = {
  primary: "#4f46e5",
  secondary: "#6366f1",
  success: "#10b981",
  danger: "#ef4444",
  warning: "#f59e0b",
  info: "#3b82f6",
  dark: "#1f2937",
};

export default function DashboardPage() {
  // Dashboard stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRecruiters: 0,
    pendingApplications: 0,
    totalCategories: 0,
    todaySignups: 0,
    weeklySignups: 0,
    monthlySignups: 0,
  });

  // Application status data for pie chart
  const [applicationStatus, setApplicationStatus] = useState([]);
  // User registrations over time for line chart
  const [userRegistrations, setUserRegistrations] = useState([]);
  // Category distribution for bar chart
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  // Loading state
  const [loading, setLoading] = useState(true);
  // Refresh loading state
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all required data in parallel
      const [usersRes, recruitersRes, applicationsRes, categoriesRes, jobsRes] =
        await Promise.all([
          fetch("http://localhost:9000/api/users"),
          fetch("http://localhost:9000/api/users/count"),
          fetch("http://localhost:9000/api/recruiter-applications/pending"),
          fetch("http://localhost:9000/api/categories/get"),
          fetch("http://localhost:9000/api/jobs"), // Added jobs endpoint
        ]);

      // Parse all responses
      const usersData = await usersRes.json();
      const recruitersData = await recruitersRes.json();
      const applicationsData = await applicationsRes.json();
      const categoriesData = await categoriesRes.json();
      const jobsData = await jobsRes.json(); // Parse jobs data

      // Get users for timeline analysis
      const users = usersData || [];
      const jobs = jobsData || [];

      // Set up dashboard stats
      setStats({
        totalUsers: users.length,
        totalRecruiters: recruitersData.recruiterCount,
        pendingApplications: applicationsData.length,
        totalCategories: (categoriesData.data || []).length,
        todaySignups: countTodaySignups(users),
        weeklySignups: countWeeklySignups(users),
        monthlySignups: countMonthlySignups(users),
      });

      // Set up chart data with actual jobs data
      prepareChartData(
        users,
        applicationsData,
        categoriesData.data || [],
        jobs
      );
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data: " + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refreshData = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // Helper function to count signups today
  const countTodaySignups = (users) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return users.filter((user) => {
      const createdAt = new Date(user.createdAt);
      return createdAt >= today;
    }).length;
  };

  // Helper function to count signups this week
  const countWeeklySignups = (users) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return users.filter((user) => {
      const createdAt = new Date(user.createdAt);
      return createdAt >= weekAgo;
    }).length;
  };

  // Helper function to count signups this month
  const countMonthlySignups = (users) => {
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    return users.filter((user) => {
      const createdAt = new Date(user.createdAt);
      return createdAt >= monthAgo;
    }).length;
  };

  // Prepare data for charts using actual data
  const prepareChartData = (users, applications, categories, jobs) => {
    // Prepare application status data for pie chart
    const pending = applications.length;
    const approved = users.filter((u) => u.role === "recruiter").length;
    // Count rejected applications (if available, otherwise use 0)
    const rejected = 0; // Replace with actual count if available from API

    setApplicationStatus([
      { name: "Pending", value: pending, color: COLORS.warning },
      { name: "Approved", value: approved, color: COLORS.success },
      { name: "Rejected", value: rejected, color: COLORS.danger },
    ]);

    // Prepare user registration data for line chart (last 7 days)
    const registrationData = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);

      const dayUsers = users.filter((user) => {
        const createdAt = new Date(user.createdAt);
        return createdAt >= date && createdAt < nextDay;
      }).length;

      const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      registrationData.push({ date: formattedDate, users: dayUsers });
    }

    setUserRegistrations(registrationData);

    // Prepare category distribution with actual job counts
    // Create a map to count jobs by category
    const categoryJobCounts = {};

    // Initialize all categories with 0 jobs
    categories.forEach((cat) => {
      categoryJobCounts[cat._id] = {
        name: cat.name,
        jobs: 0,
      };
    });

    // Count jobs by category
    jobs.forEach((job) => {
      if (job.category && categoryJobCounts[job.category]) {
        categoryJobCounts[job.category].jobs += 1;
      }
    });

    // Convert to array for chart
    const categoryData = Object.values(categoryJobCounts);
    setCategoryDistribution(categoryData);
  };

  // Skeleton components
  const StatCardSkeleton = () => (
    <div className="flex items-center p-6 bg-white rounded-lg shadow-md animate-pulse">
      <div className="w-10 h-10 mr-4 bg-gray-200 rounded-full"></div>
      <div className="flex-1">
        <div className="w-24 h-3 mb-2 bg-gray-200 rounded"></div>
        <div className="w-12 h-6 bg-gray-200 rounded"></div>
      </div>
    </div>
  );

  const SignupStatSkeleton = () => (
    <div className="p-6 bg-white rounded-lg shadow-md animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-20 h-5 bg-gray-200 rounded"></div>
        <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
      </div>
      <div className="w-16 h-8 mb-2 bg-gray-200 rounded"></div>
      <div className="w-32 h-3 bg-gray-200 rounded"></div>
    </div>
  );

  const ChartSkeleton = ({ height = "h-64" }) => (
    <div className="p-6 bg-white rounded-lg shadow-md animate-pulse">
      <div className="w-48 h-5 mb-6 bg-gray-200 rounded"></div>
      <div
        className={`${height} bg-gray-100 rounded flex items-center justify-center`}
      >
        <div className="w-12 h-12 border-4 border-gray-200 rounded-full border-t-gray-300 animate-spin"></div>
      </div>
    </div>
  );

  // Stats card component
  const StatCard = ({ icon, title, value, bgColor, textColor }) => (
    <div
      className={`${bgColor} rounded-lg shadow-md p-6 flex items-center transition-transform hover:scale-105`}
    >
      <div className={`${textColor} text-opacity-80 mr-4`}>{icon}</div>
      <div>
        <h3 className="text-xs font-medium tracking-wider text-gray-100 uppercase">
          {title}
        </h3>
        <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
      </div>
    </div>
  );

  // Render the dashboard with skeletons during loading
  if (loading) {
    return (
      <div className="min-h-screen p-6 bg-gray-50">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="w-64 mb-2 bg-gray-200 rounded h-7 animate-pulse"></div>
            <div className="w-48 h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="w-32 h-10 bg-gray-200 rounded animate-pulse"></div>
        </div>

        {/* Top Stats Row Skeletons */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>

        {/* User Registration Stats Skeletons */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
          <SignupStatSkeleton />
          <SignupStatSkeleton />
          <SignupStatSkeleton />
        </div>

        {/* Charts Row Skeletons */}
        <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>

        {/* Categories Chart Skeleton */}
        <ChartSkeleton height="h-80" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Dashboard Overview
          </h1>
          <p className="text-gray-500">Welcome to your admin dashboard</p>
        </div>
        <button
          onClick={refreshData}
          className="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-indigo-600 rounded-md hover:bg-indigo-700"
          disabled={refreshing}
        >
          <FaSync className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
        {refreshing ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              icon={<FaUsers size={24} />}
              title="Total Users"
              value={stats.totalUsers}
              bgColor="bg-indigo-700"
              textColor="text-white"
            />
            <StatCard
              icon={<FaUserTie size={24} />}
              title="Total Recruiters"
              value={stats.totalRecruiters}
              bgColor="bg-blue-600"
              textColor="text-white"
            />
            <StatCard
              icon={<FaClipboardList size={24} />}
              title="Pending Applications"
              value={stats.pendingApplications}
              bgColor="bg-amber-600"
              textColor="text-white"
            />
            <StatCard
              icon={<FaChartLine size={24} />}
              title="Total Categories"
              value={stats.totalCategories}
              bgColor="bg-emerald-600"
              textColor="text-white"
            />
          </>
        )}
      </div>

      {/* User Registration Stats */}
      <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
        {refreshing ? (
          <>
            <SignupStatSkeleton />
            <SignupStatSkeleton />
            <SignupStatSkeleton />
          </>
        ) : (
          <>
            <div className="p-6 transition-shadow bg-white rounded-lg shadow-md hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-800">Today</h3>
                <div className="p-2 bg-blue-100 rounded-full">
                  <FaCalendarAlt className="text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">
                {stats.todaySignups}
              </div>
              <p className="text-sm text-gray-500">New signups today</p>
            </div>

            <div className="p-6 transition-shadow bg-white rounded-lg shadow-md hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-800">This Week</h3>
                <div className="p-2 bg-indigo-100 rounded-full">
                  <FaCalendarAlt className="text-indigo-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">
                {stats.weeklySignups}
              </div>
              <p className="text-sm text-gray-500">New signups this week</p>
            </div>

            <div className="p-6 transition-shadow bg-white rounded-lg shadow-md hover:shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-800">
                  This Month
                </h3>
                <div className="p-2 bg-purple-100 rounded-full">
                  <FaCalendarAlt className="text-purple-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-800">
                {stats.monthlySignups}
              </div>
              <p className="text-sm text-gray-500">New signups this month</p>
            </div>
          </>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-2">
        {refreshing ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            {/* User Registration Chart */}
            <div className="p-6 transition-shadow bg-white rounded-lg shadow-md hover:shadow-lg">
              <h3 className="mb-4 text-lg font-medium text-gray-800">
                User Registrations (7 Days)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={userRegistrations}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="date" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.375rem",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="users"
                      name="New Users"
                      stroke={COLORS.primary}
                      strokeWidth={2}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Application Status Chart */}
            <div className="p-6 transition-shadow bg-white rounded-lg shadow-md hover:shadow-lg">
              <h3 className="mb-4 text-lg font-medium text-gray-800">
                Application Status
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={applicationStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      fill="#8884d8"
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {applicationStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} applications`, ""]}
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.375rem",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Categories Chart */}
      {refreshing ? (
        <ChartSkeleton height="h-80" />
      ) : (
        <div className="p-6 transition-shadow bg-white rounded-lg shadow-md hover:shadow-lg">
          <h3 className="mb-4 text-lg font-medium text-gray-800">
            Jobs by Category
          </h3>
          {categoryDistribution.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryDistribution}
                  margin={{ top: 5, right: 20, left: 20, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis
                    dataKey="name"
                    stroke="#6b7280"
                    angle={-45}
                    textAnchor="end"
                    height={70}
                  />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    formatter={(value) => [`${value} jobs`, "Count"]}
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.375rem",
                    }}
                  />
                  <Bar dataKey="jobs" name="Job Listings" fill={COLORS.info} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">No categories or jobs available</p>
            </div>
          )}
          {categoryDistribution.every((item) => item.jobs === 0) && (
            <div className="p-4 mt-4 text-center rounded-lg bg-gray-50">
              <p className="text-gray-600">
                There are currently no jobs in any category
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
