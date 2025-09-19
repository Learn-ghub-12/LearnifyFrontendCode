import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase"; // Adjust path if necessary
import TabView from "./components/TabView";
import HelpModal from "./components/HelpModal";
import FeedbackModal from "./components/FeedbackModal";
import MainPage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import PersonalChatPage from "./pages/PersonalChatPage";
import PaymentPage from "./pages/PaymentPage";
import FileUploadPage from "./pages/FileUploadPage";
import NotesPage from "./pages/NotesPage";
import WelcomePage from "./pages/WelcomePage";
import LandingPage from "./pages/LandingPage";
import SummaryPage from "./pages/SummaryPage";
import MobileSharedLayout from "./components/MobileSharedLayout";
import { useIsMobile } from "./utilities/useMediaQuery";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsOfServicePage from "./pages/TermsOfServicePage";

// STEPS TO UPDATE TO GITHUB
// Access terminal for project
// Run following commands:
// git status (optional)
// git add .
// git commit -m "[WHAT I CHANGED]"
// git push origin master

// OR run
// pushall "[commit message]"

const SharedLayout = ({ user, onHelpClick, onFeedbackClick }) => {
  return (
    <div className="relative flex flex-col h-screen overflow-hidden bg-gray-800">
      {/* Tab View + Main Content */}
      <div className="flex flex-row flex-1 overflow-hidden">
        <div className="w-60 bg-gray-800 h-screen fixed left-0 z-20 shadow-2xl">
          <TabView onHelpClick={onHelpClick} onFeedbackClick={onFeedbackClick} />
        </div>
        <div className="flex-1 overflow-hidden pl-60">
          <div className="h-full overflow-hidden bg-gray-100">
            <Routes>
              <Route path="/profile" element={<MainPage user={user} />} />
              <Route path="/learnifychat" element={<PersonalChatPage user={user} />} />
              <Route path="/payment" element={<PaymentPage user={user} />} />
              <Route path="/files" element={<FileUploadPage user={user} />} />
              <Route path="/notes" element={<NotesPage user={user} />} />
              <Route path="/summary" element={<SummaryPage user={user} />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
};

// Responsive layout wrapper that chooses between mobile and desktop layouts
const ResponsiveLayout = ({ user, onHelpClick, onFeedbackClick }) => {
  const isMobile = useIsMobile();
  
  return isMobile ? (
    <MobileSharedLayout user={user} onHelpClick={onHelpClick} onFeedbackClick={onFeedbackClick} />
  ) : (
    <SharedLayout user={user} onHelpClick={onHelpClick} onFeedbackClick={onFeedbackClick} />
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="text-center h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-gray-800">
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route 
            path="/*" 
            element={
              user ? (
                <ResponsiveLayout 
                  user={user} 
                  onHelpClick={() => setShowHelpModal(true)}
                  onFeedbackClick={() => setShowFeedbackModal(true)}
                />
              ) : (
                <Navigate to="/" />
              )
            } 
          />
        </Routes>
        <HelpModal 
          isOpen={showHelpModal} 
          onClose={() => setShowHelpModal(false)} 
        />
        <FeedbackModal
          isOpen={showFeedbackModal}
          onClose={() => setShowFeedbackModal(false)}
        />
      </Router>
    </div>
  );
}

export default App;