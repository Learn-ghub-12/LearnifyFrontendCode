import React from 'react';
import { HelpCircle } from "lucide-react";

const HelpModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[100]">
            <div className="bg-gray-800 rounded-lg shadow-lg w-3/4 md:w-1/2 p-4 md:p-8 max-h-[90vh] overflow-y-auto">
                {/* Modal Title */}
                <h2 className="text-xl md:text-2xl font-semibold text-white mb-4">Need Help?</h2>

                {/* Help Features */}
                <ul className="text-white text-base md:text-lg space-y-4 mb-6">
                    <li className="hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                        <span className="font-semibold">Context Upload:</span> Upload any relevant content that you want to learn.
                    </li>
                    <li className="hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                        <span className="font-semibold">Learnify Chat:</span> Your personal AI assistant! Ask questions, or if you don't know where to start, just say so and dive into a conversation!
                    </li>
                    <li className="hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                        <span className="font-semibold">Generate Summary:</span> Get a summary of your study style from your chats with Learnify! This helps Learnify tailor its tutoring approach.
                    </li>
                    <li className="hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                        <span className="font-semibold">Notes:</span> Create personalized notes from any combination of your uploads, customized to your needs and understanding.
                    </li>
                </ul>

                {/* Support Email */}
                <p className="text-white text-base md:text-lg mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                    Need more help? Email <a href="mailto:learnify.ai.05@gmail.com" className="text-blue-400 ml-1">learnify.ai.05@gmail.com</a>, and we'll get back to you as soon as possible.
                </p>

                {/* Close Button */}
                <div className="flex justify-end">
                    <button
                        onClick={onClose}
                        className="bg-gray-600 hover:bg-gray-700 text-white font-medium py-1.5 px-3 md:py-2 md:px-4 rounded-md transition-colors duration-[80ms] text-sm md:text-base"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export const HelpButton = ({ onClick }) => (
    <button
        onClick={onClick}
        className="absolute bottom-6 left-8 right-8 flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-md font-medium transition-colors duration-[80ms]"
    >
        <HelpCircle className="w-5 h-5 mr-2" />
        How to use
    </button>
);

export default HelpModal;
