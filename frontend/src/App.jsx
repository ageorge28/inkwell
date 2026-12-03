import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from './store/auth';
import Navbar from '@/components/Navbar';
import ProtectedRoute from '@/components/ProtectedRoute';
import Home from '@/pages/Home';
import StoryPage from '@/pages/StoryPage';
import AuthPage from '@/pages/AuthPage';
import Pricing from '@/pages/Pricing';
import Profile from '@/pages/Profile';
import Write from '@/pages/Write';
import MyStories from '@/pages/MyStories';
import Feed from '@/pages/Feed';
import ReadingList from '@/pages/ReadingList';
import Billing from '@/pages/Billing';
import Invoice from '@/pages/Invoice';

export default function App() {
  const token = useAuthStore(s => s.token);
  const setUser = useAuthStore(s => s.setUser);

  // On load, refresh the user so premium status is never stale.
  useEffect(() => {
    if (token)
      api
        .get('/me')
        .then(res => setUser(res.data.data))
        .catch(() => {});
  }, [token, setUser]);

  return (
    <div className="min h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/story/:slug" element={<StoryPage />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/write" element={<Write />} />
            <Route path="/write/:id" element={<Write />} />
            <Route path="/my-stories" element={<MyStories />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/reading-list" element={<ReadingList />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/billing/:id" element={<Invoice />} />
          </Route>
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}
