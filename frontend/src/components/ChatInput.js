import { useRef, useEffect } from "react";
//import "App.css" from "../App.css";

const ChatInput = ({ message, setMessage, handleSendMessage, canSend }) => {
    const textareaRef = useRef(null);

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (message.trim() && canSend) {
                handleSendMessage();
            }
        }
    };

    const adjustTextareaHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = "auto";  // Reset height to auto to allow shrinking
            textarea.style.height = `${Math.min(textarea.scrollHeight, 96)}px`;  // Cap height at 6rem (96px)
            textarea.style.overflowY = textarea.scrollHeight > 96 ? "auto" : "hidden";  // Show scrollbar if needed
        }
    };

    useEffect(() => {
        adjustTextareaHeight();  // Adjust height when the message changes
    }, [message]);

    return (
        <div className="chat-input-container flex items-center gap-2 w-full px-4 sm:px-8 md:px-16 lg:px-32 xl:px-60 py-2">
            <textarea
                ref={textareaRef}
                className="chat-input flex-grow bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none resize-none custom-scrollbar"
                style={{
                    height: "3rem",  // Fixed height
                    minHeight: "3rem",  // Minimum height (1 line)
                    maxHeight: "6rem",  // Maximum height (3 lines)
                    lineHeight: "1.5rem",  // Set line height to ensure accurate expansion
                    fontSize: "18px",
                    padding: "16px",  // Adjust width to account for button
                    overflowY: "auto", // Always show scrollbar when needed
                }}
                value={message}
                onChange={(e) => {
                    setMessage(e.target.value);
                    adjustTextareaHeight();
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                rows="1"
            />
            <button
                onClick={handleSendMessage}
                className="send-button flex-shrink-0 flex justify-center items-center rounded-full transition-all"
                style={{
                    backgroundColor: canSend ? "#6B46C1" : "#b37dff",
                    color: "#ffffff",
                    cursor: canSend ? "pointer" : "not-allowed",
                    opacity: canSend ? 1 : 0.5,
                    width: "56px",  // Fixed width to maintain circular shape
                    height: "56px", // Fixed height to match width
                    padding: "0",   // Remove padding to center content perfectly
                }}
                disabled={!canSend}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    width="28px"
                    height="28px"
                >
                    <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
                </svg>
            </button>
        </div>
    );
};

export default ChatInput;
