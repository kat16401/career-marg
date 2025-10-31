// src/hooks/useAuth.js
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { signupUser, loginUser, logoutUser, getCurrentUser } from "../api/auth";

export const useSignup = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: signupUser,
    onSuccess: (data) => {
      toast.success("Account created successfully!");
      navigate("/login");
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message;
      toast.error(errorMessage);
    },
  });
};

export const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      // Determine dashboard based on role
      let dashboardPath = "/";
      switch (data.role) {
        case "admin":
          dashboardPath = "/admin-dashboard";
          break;
        case "recruiter":
          dashboardPath = "/recruiter-dashboard";
          break;
        case "jobseeker":
          dashboardPath = "/jobseeker-dashboard";
          break;
        default:
          dashboardPath = "/";
      }

      toast.success(`Welcome back, ${data.name}!`);
      navigate(dashboardPath);
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        "Login failed. Please check your credentials.";
      toast.error(errorMessage);
    },
  });
};

export const useLogout = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      toast.success("Logged out successfully");
      navigate("/login");
    },
    onError: (error) => {
      toast.error("Logout failed. Please try again.");
      console.error("Logout error:", error);
    },
  });
};

export const useCurrentUser = () => {
  return useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Additional hook for protected routes
export const useAuth = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  return {
    isAuthenticated: !!token,
    role,
    token,
  };
};
