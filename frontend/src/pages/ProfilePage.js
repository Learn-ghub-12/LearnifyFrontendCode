import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "../App.css";
import { encrypt, decrypt } from "../components/CryptUtils";

const ProfilePage = ({ user }) => {
  const [name, setName] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState(0);
  const navigate = useNavigate();
  //const customerPortalLink = "https://billing.stripe.com/p/login/test_dR601i4Bqg39dzOaEE";
  const customerPortalLink = "https://billing.stripe.com/p/login/00g0021BF7Ihbqo000";

  // Updated progress data
  const [initialChatsUsed, setInitialChatsUsed] = useState(0);
  const initialChatsTotal = 5;
  const [dailyChatsUsed, setDailyChatsUsed] = useState(0);
  const dailyChatsTotal = 3;
  const [notesGenerated, setNotesGenerated] = useState(subscriptionStatus === 1 ? 5 : 1);
  const notesTotal = subscriptionStatus === 1 ? 5 : 1;

  const [loading, setLoading] = useState(true);

  const [showEditProfileModal, setshowEditProfileModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newStudyGoal, setNewStudyGoal] = useState("");

  const [personalSummary, setPersonalSummary] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      if (auth.currentUser) {
        const docRef = doc(db, "users", auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const userData = docSnap.data();
          if (userData) {
            if (userData.onboardingProcess === 0) {
              navigate("/welcome");
            }
            setName(decrypt(userData.name) || "");
            setInitialChatsUsed(userData.initMessages || 0);
            setDailyChatsUsed(userData.dailyMessages || 0);
            setSubscriptionStatus(userData.isPaid || 0);
            setPersonalSummary(decrypt(userData?.personalSummary ?? "") || "");
            if (userData.isPaid) {
              setNotesGenerated(userData.dailyNotes);
            } else {
              setNotesGenerated(userData.initNotes);
            }
            setNewName(decrypt(userData.name) || "");
            setNewStudyGoal(decrypt(userData.studyPreferences) || "");
          }
        }
      }
      setLoading(false);
    };

    if (user) {
      fetchUserData();
    } else {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    const checkVerified = async () => {
      if (auth.currentUser) {
        if (!auth.currentUser.emailVerified) {
          handleLogout();
        }
      }
    };

    if (user) {
      checkVerified();
    } else {
      navigate("/");
    }
  }, [user, navigate]);


  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error.message);
    }
  };

  useEffect(() => {
    const adjustScale = () => {
      const container = document.querySelector(".profile-container");
      if (!container) return;

      // Reset any previous transformations
      container.style.transform = "none";

      // Temporarily remove constraints to measure natural width and height
      const originalWidth = container.style.width;
      const originalHeight = container.style.height;
      const originalOverflow = container.style.overflow;

      container.style.width = "max-content";
      container.style.height = "auto";
      container.style.overflow = "visible";

      // Get the natural dimensions
      const naturalWidth = container.getBoundingClientRect().width;
      const naturalHeight = container.getBoundingClientRect().height;

      // Restore original properties
      container.style.width = originalWidth;
      container.style.height = originalHeight;
      container.style.overflow = originalOverflow;

      // Use more viewport space (95% width, 90% height)
      const viewportWidth = window.innerWidth * 0.95;
      const viewportHeight = window.innerHeight * 0.9;

      // Calculate scale factors
      const widthScaleFactor = viewportWidth / naturalWidth;
      const heightScaleFactor = viewportHeight / naturalHeight;

      // Use the smaller scale factor, but never scale up (max 1.0)
      const scaleFactor = Math.min(widthScaleFactor, heightScaleFactor, 1);

      // Apply the scale factor
      container.style.transform = `scale(${scaleFactor})`;
    };

    // Run on mount and resize
    adjustScale();
    window.addEventListener("resize", adjustScale);
    return () => window.removeEventListener("resize", adjustScale);
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#1e2533] text-white">
        <p>Loading...</p>
      </div>
    );
  }

  const updateProfile = async () => {
    const userDoc = doc(db, "users", auth.currentUser.uid);
    await updateDoc(userDoc, {
      name: encrypt(newName),
      studyPreferences: encrypt(newStudyGoal),
    }, { merge: true });
    setName(newName);
    setshowEditProfileModal(false);
  };

  const deleteSummary = async () => {
    if (!personalSummary || personalSummary === "") {
      alert("You don't have a personal summary to delete.");
      return;
    }
    if (window.confirm("Are you sure you want to delete your personal summary? This action cannot be undone.")) {
      const userDoc = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userDoc, {
        personalSummary: "",
      }, { merge: true });
      setPersonalSummary("");
    }
  };

  return (
    <div className="h-full w-full bg-[#1e2533] flex items-center justify-center overflow-auto py-4">
      <div className="profile-container w-full max-w-6xl bg-[#1e2533] flex flex-col items-center p-6 mx-auto"
        style={{ transformOrigin: "center" }}>
        <div className="w-full text-white">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold">Profile</h1>
            <button
              onClick={() => window.confirm("Are you sure you want to log out?") && handleLogout()}
              className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium profile-logout-button transition-colors duration-[80ms]"
            >
              Logout
            </button>
          </div>

          <div className="divide-y divide-gray-700">
            {[{ label: "Name:", value: name }, { label: "Email:", value: auth.currentUser.email ?? "No email found" }].map((item, index) => (
              <div key={index} className="flex justify-between items-center py-3">
                <span className="font-semibold text-lg">{item.label}</span>
                <span className="text-lg truncate max-w-[60%] text-right">{item.value}</span>
              </div>
            ))}
            <div className="flex justify-between items-center py-3">
              <span className="font-semibold text-lg">Plan:</span>
              <span className={`text-lg ${subscriptionStatus === 1 ? "shine-text" : "text-white"}`}>
                {subscriptionStatus === 1 ? "Paid Plan" : "Free Plan"}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              className="py-2 px-4 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors duration-[80ms]"
              onClick={() => deleteSummary()}
            >
              Delete Summary
            </button>

            <button
              className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors duration-[80ms]"
              onClick={() => setshowEditProfileModal(true)}
            >
              Edit Profile
            </button>
            <a
              href={`${customerPortalLink}?prefilled_email=${auth.currentUser.email}`}
              className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors duration-[80ms]"
              target="_blank"
              rel="noopener noreferrer"
            >
              Manage Billing
            </a>
          </div>

          <div className="divide-y divide-gray-700">
            {subscriptionStatus === 0 ? (
              [
                { label: "Initial Chats", used: initialChatsUsed, total: (initialChatsTotal < initialChatsUsed ? 5 : 3) },
                { label: "Daily Chats", used: dailyChatsUsed, total: dailyChatsTotal },
                { label: "Note Generations", used: notesGenerated, total: notesTotal }
              ].map((item, index) => (
                <div key={index} className="py-3">
                  <p className="font-semibold text-lg mb-2">{item.label}</p>
                  <div className="relative w-full h-4 bg-gray-500 rounded-full">
                    <div className="absolute top-0 left-0 h-full bg-purple-500 rounded-full transition-all duration-[80ms]" style={{ width: `${(item.used / item.total) * 100}%` }}></div>
                  </div>
                  <p className="text-sm mt-1">{item.used} / {item.total} available</p>
                </div>
              ))
            ) : (
              <>
                <div className="py-3">
                  <p className="font-semibold text-lg mb-2">Daily Chats</p>
                  <p className="text-green-400 text-lg">Unlimited</p>
                </div>
                <div className="py-3">
                  <p className="font-semibold text-lg mb-2">Daily Note Generations</p>
                  <div className="relative w-full h-4 bg-gray-500 rounded-full">
                    <div className="absolute top-0 left-0 h-full bg-purple-500 rounded-full transition-all duration-[80ms]" style={{ width: `${(notesGenerated / notesTotal) * 100}%` }}></div>
                  </div>
                  <p className="text-sm mt-1">{notesGenerated} / {notesTotal} available</p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="absolute bottom-4 right-4 text-gray-500 text-sm">
          {auth.currentUser ? `UID: ${auth.currentUser.uid}` : "Loading..."}
        </div>

        {showEditProfileModal && (
          <div className="fixed inset-0 bg-gray-800 bg-opacity-90 flex justify-center items-center p-4 z-50">
            <div className="bg-gray-700 p-6 rounded-lg shadow-lg w-full max-w-md text-white">
              <h2 className="text-xl font-bold mb-4">Edit Profile</h2>
              <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
              <input className="w-full p-2 mb-4 bg-black text-white rounded" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <label className="block text-sm font-medium text-gray-300 mb-1">Study Preferences</label>
              <textarea className="w-full p-2 rounded bg-black text-white" style={{ minHeight: '100px' }} value={newStudyGoal} onChange={(e) => setNewStudyGoal(e.target.value)} />
              <div className="flex justify-end gap-4 mt-4">
                <button onClick={() => setshowEditProfileModal(false)} className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-500 transition-colors duration-[80ms]">Cancel</button>
                <button onClick={updateProfile} className="bg-purple-500 px-4 py-2 rounded hover:bg-purple-600 transition-colors duration-[80ms]">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
