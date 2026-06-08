import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Pages
import { Home } from './pages/Home';
import { PostDetails } from './pages/PostDetails';
import { Auth } from './pages/Auth';
import { WriteEdit } from './pages/WriteEdit';
import { Bookmarks } from './pages/Bookmarks';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/posts/:slug" element={<PostDetails />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/write" element={<WriteEdit />} />
              <Route path="/edit/:slug" element={<WriteEdit />} />
              <Route path="/bookmarks" element={<Bookmarks />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
