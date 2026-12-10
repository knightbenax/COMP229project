import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AddToolModal from './components/AddToolModal';
import Catalog from './pages/Catalog';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import CreateBorrowRequest from './pages/CreateBorrowRequest';
import BorrowRequests from './pages/BorrowRequests';

export default function App() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [latestTool, setLatestTool] = useState(null);

  const handleAccountDeleted = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/signin';
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-zinc-50 text-zinc-900">
          <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

          <Routes>
            <Route path="/" element={<Catalog latestTool={latestTool} />} />
            <Route path="/login" element={<SignIn />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route
              path="/profile"
              element={<Profile onAccountDeleted={handleAccountDeleted} />}
            />
            <Route
              path="/borrow-requests/new/:toolId"
              element={<CreateBorrowRequest />}
            />
            <Route
              path="/borrow-requests"
              element={<BorrowRequests />}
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