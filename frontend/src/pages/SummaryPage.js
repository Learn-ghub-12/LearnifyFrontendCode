import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { decrypt } from "../components/CryptUtils";

const SummaryPage = () => {
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [summary, setSummary] = useState('');
    const [showSummaryModal, setShowSummaryModal] = useState(false);
    const summaryTextRef = useRef(null);

    useEffect(() => {
        const fetchData = async () => {
            if (auth.currentUser) {
                const docRef = doc(db, "users", auth.currentUser.uid);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const userData = docSnap.data();
                    setIsSubscribed(userData.isPaid === 1);

                    if (userData.personalSummary) {
                        setSummary(decrypt(userData.personalSummary));
                    } else {
                        setShowSummaryModal(true);
                    }
                }
            }
        };
        fetchData();
    }, []);

    // Effect to ensure text is fully visible on mobile
    useEffect(() => {
        const fixTextTruncation = () => {
            if (summaryTextRef.current) {
                // Force text to be visible on mobile
                summaryTextRef.current.style.whiteSpace = 'normal';
                summaryTextRef.current.style.overflow = 'visible';
                summaryTextRef.current.style.textOverflow = 'clip';
                summaryTextRef.current.style.wordBreak = 'break-word';
                summaryTextRef.current.style.maxHeight = 'none';
                summaryTextRef.current.style.webkitLineClamp = 'unset';
            }
        };

        fixTextTruncation();

        // Also run when window resizes
        window.addEventListener('resize', fixTextTruncation);
        return () => window.removeEventListener('resize', fixTextTruncation);
    }, [summary]);

    return (
        <div className="bg-gray-900 min-h-screen flex flex-col">
            {/* Main Content Container */}
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-3xl flex flex-col items-center relative">
                    <div
                        className={`bg-gray-800 rounded-lg shadow-lg p-6 ${(summary && !isSubscribed) || showSummaryModal ? 'blur-lg' : ''} 
        sm:transform sm:scale-110 text-center`}
                    >
                        <h1 className="text-2xl font-bold mb-4 text-purple-400">Your Personal Summary</h1>

                        {/* Summary Content */}
                        <div className="text-gray-300">
                            <p
                                ref={summaryTextRef}
                                className="leading-relaxed"
                                style={{
                                    whiteSpace: 'normal',
                                    overflow: 'visible',
                                    textOverflow: 'clip',
                                    wordBreak: 'break-word',
                                    maxHeight: 'none'
                                }}
                            >
                                {isSubscribed ? summary : "Subscribe to view your personal summary and learning insights!"}
                            </p>
                        </div>
                    </div>

                    {/* Summary Missing Modal - Improved appearance */}
                    {showSummaryModal && (
                        <div className="absolute inset-0 flex items-center justify-center p-4">
                            <div className="bg-gray-800 rounded-lg shadow-xl w-[90%] max-w-md p-6 text-center z-10 border border-purple-800">
                                <h2 className="text-2xl font-semibold text-white mb-4">Summary Needed</h2>
                                <p className="text-white text-lg mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                                    You need to generate a summary before you can view anything here.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Subscription Required Modal - Improved appearance */}
                    {summary && !isSubscribed && (
                        <div className="absolute inset-0 flex items-center justify-center p-4">
                            <div className="bg-gray-800 rounded-lg shadow-xl w-[90%] max-w-md p-6 text-center z-10 border border-purple-800">
                                <h2 className="text-2xl font-semibold text-white mb-4">Subscribe to View</h2>
                                <p className="text-white text-lg mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                                    Subscribe to see your personal summary and learning insights!
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SummaryPage;