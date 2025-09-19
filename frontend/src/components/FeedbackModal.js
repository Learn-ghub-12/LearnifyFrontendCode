import React from 'react';
import { MessageSquare } from "lucide-react";

const FeedbackModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[100]">
            <div className="bg-gray-800 rounded-lg shadow-lg w-3/4 md:w-1/2 p-4 md:p-8 max-h-[90vh] overflow-y-auto">
                {/* Modal Title */}
                <h2 className="text-xl font-semibold text-white mb-4">We value your feedback!</h2>

                {/* Feedback Information */}
                <div className="text-white text-base space-y-4 mb-6">
                    <p className="hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                        Your thoughts and suggestions help us improve Learnify AI.
                    </p>
                    <p className="hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                        Please share your experience, report any issues, or suggest new features. We're constantly working to make Learnify better for you.
                    </p>
                </div>

                {/* Contact Email */}
                <p className="text-white text-base mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                    Send your feedback to 
                    <a href="mailto:learnify.ai.05@gmail.com" className="text-blue-400 ml-1">learnify.ai.05@gmail.com</a> and we'll review it as soon as possible.
                </p>

                {/* Close Button */}
                <div className="flex justify-end">
                    <button
                        onClick={onClose}
                        className="bg-purple-500 hover:bg-purple-600 text-white font-medium py-1.5 px-3 md:py-2 md:px-4 rounded-md transition-colors duration-[80ms] text-base"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export const FeedbackButton = ({ onClick }) => (
    <button
        onClick={onClick}
        className="absolute bottom-20 left-8 right-8 flex items-center justify-center bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-md font-medium transition-colors duration-[80ms]"
    >
        <MessageSquare className="w-5 h-5 mr-2" />
        Feedback
    </button>
);

export default FeedbackModal;
