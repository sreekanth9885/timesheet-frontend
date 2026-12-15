import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import type { RootState } from "../store";
import { logOut } from "../features/auth/authSlice";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function AuthSessionTimeout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const token = useSelector((state: RootState) => state.auth.token);

  const sessionExpiresAt = useSelector(
    (state: RootState) => state.auth.sessionExpiresAt,
  );

  useEffect(() => {
    if (!token || !sessionExpiresAt) return;

    const logout = () => {
      dispatch(logOut());

      navigate("/login", { replace: true });

      fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      }).catch(() => {});
    };

    const remainingTime = sessionExpiresAt - Date.now();

    if (remainingTime <= 0) {
      logout();
      return;
    }

    const timer = window.setTimeout(logout, remainingTime);

    return () => window.clearTimeout(timer);
  }, [token, sessionExpiresAt, dispatch, navigate]);

  return null;
}
