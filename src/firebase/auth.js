const API_URL = "https://class-sharing-1.onrender.com/api/auth";

export const signupUser = async (name, email, password) => {
  const response = await fetch(`${API_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Signup failed");
  }

  localStorage.setItem("classsharing_token", data.token);
  localStorage.setItem("classsharing_user", JSON.stringify(data.user));

  return data.user;
};

export const loginUser = async (email, password) => {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  localStorage.setItem("classsharing_token", data.token);
  localStorage.setItem("classsharing_user", JSON.stringify(data.user));

  return data.user;
};

export const logoutUser = async () => {
  localStorage.removeItem("classsharing_token");
  localStorage.removeItem("classsharing_user");
};

export const getCurrentUser = async () => {
  const token = localStorage.getItem("classsharing_token");

  if (!token) return null;

  const response = await fetch(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    await logoutUser();
    return null;
  }

  const data = await response.json();

  localStorage.setItem(
    "classsharing_user",
    JSON.stringify(data.user)
  );

  return data.user;
};