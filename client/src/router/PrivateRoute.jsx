import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'

const PrivateRoute = () => {
  const { admin } = useAuth();

  return admin ? <Outlet /> : <Navigate to="/home" replace />;
};

export default PrivateRoute;