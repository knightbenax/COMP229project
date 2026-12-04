
import { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import Navbar from './components/Navbar';
import AddToolModal from './components/AddToolModal';
import ProtectedRoute from './components/ProtectedRoutes';

import { AuthProvider } from './context/AuthContext';

import Catalog from './pages/Catalog';
import SignIn from './pages/Signin';
import SignUp from './pages/Signup';
import MyProfile from './pages/MyProfile';

import BorrowRequests from './pages/BorrowRequests';
import CreateBorrowRequest from './pages/CreateBorrowRequest';

export default function App() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [latestTool, setLatestTool] = useState(null);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
          <Navbar
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />

          <Routes>
            <Route
              path="/"
              element={<Catalog latestTool={latestTool} />}
            />

            {/* Authentication routes */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route
              path="/login"
              element={<Navigate to="/signin" replace />}
            />

            {/* Protected user profile */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MyProfile />
                </ProtectedRoute>
              }
            />

            {/* Borrow Requests routes */}
            <Route
              path="/borrow-requests"
              element={
                <ProtectedRoute>
                  <BorrowRequests />
                </ProtectedRoute>
              }
            />

            <Route
              path="/borrow-requests/new/:toolId"
              element={
                <ProtectedRoute>
                  <CreateBorrowRequest />
                </ProtectedRoute>
              }
            />
          </Routes>

          <AddToolModal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            onToolAdded={(tool) => setLatestTool(tool)}
          />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
