import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Login } from "@/features";
import { useSelector } from "react-redux";
import { RootState } from "@/api/store";

const PublicRoutes: React.FC = () => {
  const accessToken = useSelector(
    (state: RootState) => state.auth.userData["im-accessToken"],
  );

  const location = useLocation();
  if (accessToken) {
    return (
      <Navigate to="/portal/dashboard" state={{ from: location }} replace />
    );
  }

  return (
    <Routes>
      <Route index element={<Login />} />
      <Route path="/sign-in" element={<Login />} />
      {/* <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/resetpassword" element={<ResetPassword />} />
      <Route path="/sign-up" element={<SignUp />} /> */}
    </Routes>
  );
};

export default PublicRoutes;
