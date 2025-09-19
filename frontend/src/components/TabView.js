import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { User, Upload, MessageCircle, FileText, CreditCard, ClipboardList } from "lucide-react";
import { HelpButton } from "./HelpModal";
import { FeedbackButton } from "./FeedbackModal";

const TabView = ({ onHelpClick, onFeedbackClick }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Function to check if the link matches the current location
  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Sidebar */}
      <div className="w-60 bg-gray-900 p-4 h-screen fixed left-0 z-20 border-r-2 border-gray-800 shadow-2xl flex flex-col">
        <div>
          {/* Learnify Title */}
          <div
            className="flex items-center text-3xl font-bold cursor-pointer text-purple-500 mb-6 w-full pl-2"
            onClick={() => navigate("/")}
          >
            <img src="/icon.png" alt="Learnify Icon" className="w-8 h-8 mr-2 mt-1" />
            Learnify AI
          </div>

          {/* Menu Links */}
          <nav className="space-y-2">
            <Link
              to="/profile"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md ${isActive('/profile') ? 'bg-gray-700 text-white' : ''}`}
            >
              <User className="w-5 h-5 mr-2" />
              Profile
            </Link>
            <Link
              to="/files"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md ${isActive('/files') ? 'bg-gray-700 text-white' : ''}`}
            >
              <Upload className="w-5 h-5 mr-2" />
              Context Upload
            </Link>
            <Link
              to="/learnifychat"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md ${isActive('/learnifychat') ? 'bg-gray-700 text-white' : ''}`}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Learnify Chat
            </Link>
            <Link
              to="/summary"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md ${isActive('/summary') ? 'bg-gray-700 text-white' : ''}`}
            >
              <ClipboardList className="w-5 h-5 mr-2" />
              Summary
            </Link>
            <Link
              to="/notes"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md ${isActive('/notes') ? 'bg-gray-700 text-white' : ''}`}
            >
              <FileText className="w-5 h-5 mr-2" />
              Notes
            </Link>
            <Link
              to="/payment"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md ${isActive('/payment') ? 'bg-gray-700 text-white' : ''}`}
            >
              <CreditCard className="w-5 h-5 mr-2" />
              Payment
            </Link>
          </nav>
        </div>

        {/* Feedback and Help Buttons at Bottom */}
        <div className="mt-auto">
          <HelpButton onClick={onHelpClick} />
          <FeedbackButton onClick={onFeedbackClick} />
        </div>
      </div>
    </>
  );
};

export default TabView;
