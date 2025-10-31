// src/api/auth.js
import axios from "axios";

const BASE_URL = "http://localhost:9000/api";

const signupUser = async ({ name, email, password, role, interests }) => {
  const { data } = await axios.post(`${BASE_URL}/auth/signup`, {
    name,
    email,
    password,
    role,
    interests,
  });
  return data;
};

const loginUser = async ({ email, password }) => {
  const { data } = await axios.post(`${BASE_URL}/auth/login`, {
    email,
    password,
  });

  // Store minimal necessary data in localStorage
  localStorage.setItem("token", data.token);
  localStorage.setItem("UUID", data._id);
  localStorage.setItem("role", data.role);
  localStorage.setItem("name", data.name);

  // Store the rest in sessionStorage
  sessionStorage.setItem("userData", JSON.stringify(data));

  return data;
};

const logoutUser = async () => {
  try {
    await axios.post(`${BASE_URL}/auth/logout`, null, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    // Clear all auth-related storage
    localStorage.removeItem("token");
    localStorage.removeItem("UUID");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    sessionStorage.removeItem("userData");
  } catch (error) {
    console.error("Logout failed", error);
    throw error;
  }
};

const getCurrentUser = async () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const { data } = await axios.get(`${BASE_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return data;
  } catch (error) {
    console.error("Failed to fetch current user", error);
    return null;
  }
};

export { signupUser, loginUser, logoutUser, getCurrentUser };
