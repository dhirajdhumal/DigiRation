import React, { createContext, useState } from "react";

export const AuthContext = createContext();

const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("loggedInUser")) || null
  );

  return (
    <>
      <AuthContext value={{ user, setUser }}>{children}</AuthContext>
    </>
  );
};

export default AuthContextProvider;
