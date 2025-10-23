import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Header from "./components/Header";
import Home from "./pages/Home";
import HostingGames from "./pages/HostingGames";
import MyAccount from "./pages/MyAccount";
import Tickets from "./pages/Tickets";
import Asistenta from "./pages/Asistenta";
import AdminDashboard from "./pages/AdminDashboard";
import ServerManagement from "./pages/ServerManagement";
import WalletPage from "./pages/WalletPage";
import AffiliatePage from "./pages/AffiliatePage";
import { Toaster } from "./components/ui/sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Auth Context
export const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.get(`${API}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        setUser(res.data);
        setLoading(false);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setToken(null);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (token, user) => {
    localStorage.setItem('token', token);
    setToken(token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-red-500 text-2xl animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <div className="App">
        <BrowserRouter>
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/gazduire" element={<HostingGames />} />
            <Route path="/my-account" element={user ? <MyAccount /> : <Navigate to="/" />} />
            <Route path="/tickets" element={user ? <Tickets /> : <Navigate to="/" />} />
            <Route path="/asistenta" element={<Asistenta />} />
            <Route path="/admin" element={user?.is_admin ? <AdminDashboard /> : <Navigate to="/" />} />
            <Route path="/server/:serverId" element={user ? <ServerManagement /> : <Navigate to="/" />} />
            <Route path="/wallet" element={user ? <WalletPage /> : <Navigate to="/" />} />
            <Route path="/affiliate" element={user ? <AffiliatePage /> : <Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </div>
    </AuthContext.Provider>
  );
}

import React from 'react';
export default App;
