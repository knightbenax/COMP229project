import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import AddToolModal from './components/AddToolModal';
import Profile from './pages/Profile';
import Catalog from './pages/Catalog';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import MyProfile from './pages/MyProfile';
import ProtectedRoute from './components/ProtectedRoutes';
import BorrowRequests from './pages/BorrowRequests';
import CreateBorrowRequest from './pages/CreateBorrowRequest';

export default function App() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [latestTool, setLatestTool] = useState(null);

  const handleAccountDeleted = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-zinc-50 text-zinc-900">
        <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

        <Routes>
          <Route path="/" element={<Catalog latestTool={latestTool} />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/profile"
            element={<Profile onAccountDeleted={handleAccountDeleted} />}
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
