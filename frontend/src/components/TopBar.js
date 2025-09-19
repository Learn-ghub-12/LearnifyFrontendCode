import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const TopBar = ({ additionalButtons }) => {
  // Hook to navigate programmatically
  const navigate = useNavigate();
  // State to control the visibility of the help modal
  const [showHelpModal, setShowHelpModal] = useState(false);

  return (
    <>
      {/* Top bar container */}
      <div className="fixed top-0 left-0 w-full bg-gray-900 text-white flex justify-between items-center px-6 h-14 shadow-md z-10">
        {/* App Name */}
        <div
          className="text-xl font-semibold cursor-pointer"
          onClick={() => navigate("/")}
        >
          Learnify
        </div>

        {/* Dynamic Buttons (passed as props) */}
        <div className="flex gap-2">
          {additionalButtons?.map((button, index) => (
            <button
              key={index} // Unique key for each button
              onClick={button.onClick} // Trigger button-specific action
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md font-medium"
            >
              {button.label}
            </button>
          ))}

          {/* Help Button to open the modal */}
          <button
            onClick={() => setShowHelpModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md font-medium"
          >
            Help
          </button>
        </div>
      </div>

      {/* Help Modal */}
      {showHelpModal && (
        <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          {/* Modal Content */}
          <div className="bg-gray-800 rounded-lg shadow-lg w-3/4 md:w-1/2 p-8">
            {/* Modal Title */}
            <h2 className="text-2xl font-semibold text-white mb-4">Need Help?</h2>

            {/* Help Text with Support Email */}
            <p className="text-white text-lg mb-6">
              If you have questions or need assistance, feel free to reach out to our
              <a href="mailto:learnify.ai.05@gmail.com" className="text-blue-400 ml-1">support team</a>,
              and we'll get back as soon as possible.
            </p>

            {/* Close Button */}
            <div className="flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)} // Close the modal
                className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TopBar;
