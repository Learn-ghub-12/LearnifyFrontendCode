import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { User, Upload, MessageCircle, FileText, CreditCard, ClipboardList, Menu } from "lucide-react";
import { HelpButton } from "./HelpModal";
import { FeedbackButton } from "./FeedbackModal";

const MobileTabView = ({ onHelpClick, onFeedbackClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Function to check if the link matches the current location
  const isActive = (path) => location.pathname === path;

  return (
    <div className="relative z-50">
      {/* Hamburger Menu Button - Left aligned */}
      <div className="fixed top-0 left-0 right-0 bg-gray-900 flex justify-start items-center h-14 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-white p-2 focus:outline-none ml-0"
        >
          <Menu className="w-8 h-8" />
        </button>
      </div>

      {/* Overlay to close menu when clicking outside */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 left-0 w-64 h-screen bg-gray-900 transform transition-transform duration-350 ease-in-out z-50 ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="p-4">
          <div className="flex justify-between items-center mb-8">
            {/* Learnify Title */}
            <div
              className="flex items-center text-3xl font-bold cursor-pointer text-purple-500 mb-6 w-full pl-2 mobile-title"
              onClick={() => {
                navigate("/");
                setIsOpen(false);
              }}
            >
              <img src="/icon.png" alt="Learnify Icon" className="w-8 h-8 mr-2 mt-1" />
              Learnify AI
            </div>
          </div>

          {/* Menu Links */}
          <nav className="space-y-2">
            <Link
              to="/profile"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-80 ${isActive('/profile') ? 'bg-gray-700 text-white' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <User className="w-5 h-5 mr-2" />
              Profile
            </Link>
            <Link
              to="/files"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-80 ${isActive('/files') ? 'bg-gray-700 text-white' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <Upload className="w-5 h-5 mr-2" />
              Context Upload
            </Link>
            <Link
              to="/learnifychat"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-80 ${isActive('/learnifychat') ? 'bg-gray-700 text-white' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Learnify Chat
            </Link>
            <Link
              to="/summary"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-80 ${isActive('/summary') ? 'bg-gray-700 text-white' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <ClipboardList className="w-5 h-5 mr-2" />
              Summary
            </Link>
            <Link
              to="/notes"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-80 ${isActive('/notes') ? 'bg-gray-700 text-white' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <FileText className="w-5 h-5 mr-2" />
              Notes
            </Link>
            <Link
              to="/payment"
              className={`flex items-center text-gray-400 py-2 px-2 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-80 ${isActive('/payment') ? 'bg-gray-700 text-white' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <CreditCard className="w-5 h-5 mr-2" />
              Payment
            </Link>
          </nav>

          {/* Feedback and Help Buttons at Bottom */}
          <div className="mt-4">
            <HelpButton onClick={onHelpClick} />
            <FeedbackButton onClick={onFeedbackClick} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileTabView;
