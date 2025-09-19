import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { useState, useEffect } from "react";
import Pricing from "../components/Pricing";
import { useNavigate } from "react-router-dom";

//const customerPortalLink = "https://billing.stripe.com/p/login/test_dR601i4Bqg39dzOaEE";
const customerPortalLink = "https://billing.stripe.com/p/login/00g0021BF7Ihbqo000";

const PaymentPage = () => {
    const user = auth.currentUser;
    const [loading, setLoading] = useState(true);
    const [uid, setUid] = useState(null);

    const [isSubscribed, setIsSubscribed] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            if (auth.currentUser) {
                const docRef = doc(db, "users", auth.currentUser.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const userData = docSnap.data();
                    setIsSubscribed(userData.isPaid === 1);
                }
            }
            setLoading(false);
        };

        if (user) {
            fetchUserData();
        }
    }, [user]);

    // useEffect(() => {
    //     console.log("isSubbed:", isSubscribed);
    // }, [isSubscribed]);

    useEffect(() => {
        setUid(auth.currentUser?.uid || null);
    }, []);

    useEffect(() => {
        if (!user && !loading) {
            navigate("/"); // Redirect if user is not logged in and after loading completes
        }
    }, [loading, user, navigate]);

    if(loading) {
        return (
            <div className="h-full flex items-center justify-center bg-gray-800 text-white">
                <p>Loading...</p>
            </div>
        );
    }

    if (isSubscribed) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white px-4 py-8 md:py-12">
                <div className="max-w-3xl text-center">
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">Thanks for Subscribing! 🎉</h2>
                    <p className="text-base md:text-lg text-gray-300 mb-6">
                        You now have access to premium features to enhance your learning experience!
                    </p>

                    {/* Feature List */}
                    <div className="bg-gray-800 p-5 md:p-6 rounded-lg shadow-lg">
                        <h3 className="text-lg md:text-xl font-semibold mb-4">Your Plan Includes:</h3>
                        <ul className="text-gray-300 space-y-2 md:space-y-3 text-left">
                            {[
                                "Unlimited Chatting with Learnify",
                                "2000 Word Upload Limit",
                                "10 MB PDF Upload Limit",
                                "5 Note Generations/day",
                                "Unlimited Summary Generations",
                                "Cancel anytime",
                            ].map((feature, index) => (
                                <li key={index} className="flex items-start space-x-2">
                                    <span className="text-green-400 flex-shrink-0 mt-0.5">✔</span>
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Manage Billing Button */}
                    <a
                        href={`${customerPortalLink}?prefilled_email=${auth.currentUser.email}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 md:py-3 px-5 md:px-6 rounded-lg shadow-md transition w-full md:w-auto max-w-xs mx-auto"
                    >
                        Manage Billing
                    </a>
                </div>
            </div>
        );
    }

    if (!uid) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
                <p>Please log in to manage subscriptions.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-900 text-white">
            <div className="flex-grow flex items-center justify-center py-4">
                <Pricing loading={loading} userEmail={auth.currentUser.email} />
            </div>
        </div>
    );
};

export default PaymentPage;