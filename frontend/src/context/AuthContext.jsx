import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("safarsquad_token")
  );
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("safarsquad_user");
    return raw ? JSON.parse(raw) : null;
  });

  const saveSession = (authData) => {
    const nextToken = authData.token;
    const nextUser = authData.user || {
      _id: authData._id,
      name: authData.name,
      email: authData.email,
      city: authData.city,
      travelVibes: authData.travelVibes,
    };

    localStorage.setItem("safarsquad_token", nextToken);
    localStorage.setItem("safarsquad_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem("safarsquad_token");
    localStorage.removeItem("safarsquad_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        saveSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);