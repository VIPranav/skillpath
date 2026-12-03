import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider, ToastProvider } from './design';
import { AuthProvider, ProtectedRoute } from './auth';
import { AppShell, MentorProvider } from './layout';

// Agent 2: Entry and Discovery
import { HomePage } from './pages/home/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { OnboardingPage } from './pages/onboarding/OnboardingPage';
import { CatalogPage } from './pages/catalog/CatalogPage';
import { AssessmentPage } from './pages/assessment/AssessmentPage';

// Agent 3: Dashboard, Insights & Mentor
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { RoadmapPage } from './pages/roadmap/RoadmapPage';
import { MatchPage } from './pages/match/MatchPage';
import { AgentLogPage } from './pages/agent-log/AgentLogPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { CertificationsPage } from './pages/profile/CertificationsPage';
import { PublicProfilePage } from './pages/profile/PublicProfilePage';
import { MentorDrawer } from './components/mentor/MentorDrawer';

// Agent 4: Learning Games & Mock Interview
import { LearnPage } from './pages/learn/LearnPage';
import { InterviewPage } from './pages/learn/InterviewPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MentorProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Entry & Auth Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<Navigate to="/login" replace />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/u/:slug" element={<PublicProfilePage />} />
                <Route path="/public/profile/:slug" element={<PublicProfilePage />} />

                {/* Onboarding (Protected, full-screen playful flow) */}
                <Route
                  path="/onboarding"
                  element={
                    <ProtectedRoute>
                      <OnboardingPage />
                    </ProtectedRoute>
                  }
                />

                {/* Authenticated App Shell Routes */}
                <Route
                  element={
                    <ProtectedRoute>
                      <AppShell mentorSlot={<MentorDrawer />} />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/assessment" element={<AssessmentPage />} />
                  <Route path="/catalog" element={<CatalogPage />} />
                  <Route path="/roadmap" element={<RoadmapPage />} />
                  <Route path="/match" element={<MatchPage />} />
                  <Route path="/agent-log" element={<AgentLogPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/profile/certifications" element={<CertificationsPage />} />
                  <Route path="/learn" element={<LearnPage />} />
                  <Route path="/interview" element={<InterviewPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </MentorProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
