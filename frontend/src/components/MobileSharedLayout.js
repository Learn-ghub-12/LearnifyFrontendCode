import React from "react";
import { Routes, Route } from "react-router-dom";
import MobileTabView from "./MobileTabView";
import MainPage from "../pages/ProfilePage";
import PersonalChatPage from "../pages/PersonalChatPage";
import PaymentPage from "../pages/PaymentPage";
import FileUploadPage from "../pages/FileUploadPage";
import NotesPage from "../pages/NotesPage";
import SummaryPage from "../pages/SummaryPage";

const MobileSharedLayout = ({ user, onHelpClick, onFeedbackClick }) => {
  return (
    <div className="overflow-x-hidden overflow-y-auto relative flex flex-col h-screen bg-gray-800 mobile-layout">
      {/* Mobile Tab View */}
      <MobileTabView onHelpClick={onHelpClick} onFeedbackClick={onFeedbackClick} />
      
      {/* Main Content - Full width for mobile with padding to avoid hamburger overlap */}
      <div className="flex-1 pt-14 mobile-content-wrapper"> {/* Added top padding to push content below hamburger */}
        <div className="h-full bg-gray-100 mobile-content-inner">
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
  );
};

export default MobileSharedLayout;
