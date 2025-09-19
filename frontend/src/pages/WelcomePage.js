import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { serverTimestamp, updateDoc, getDoc, doc } from "firebase/firestore";
import "./WelcomePage.css"; // Custom CSS for transitions and animations
import { encrypt, decrypt } from "../components/CryptUtils";

const WelcomePage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    name: auth.currentUser?.displayName || "",
    userType: "",
    studyPreferences: "",
  });
  const [name, setName] = useState(formData.name || auth.currentUser?.displayName || "");
  const [studyPreferences, setStudyPreferences] = useState("");
  const [transitionDirection, setTransitionDirection] = useState("enter");
  const [isAnimating, setIsAnimating] = useState(false); // Prevents overlapping animations

  useEffect(() => {
    if (auth.currentUser) {
      const fetchUserData = async () => {
        const userRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.onboardingProcess > 1) {
            navigate("/profile");
          }
        }
      };
      fetchUserData();
    }
  }, [auth.currentUser]);

  const handleNext = async () => {
    if (step === 0 && !name.trim()) {
      alert("Please enter your name.");
      return;
    }
    if (step === 0) {
      setFormData((prev) => ({ ...prev, name: encrypt(name) }));
    }
    if (step === 1 && !formData.userType) {
      alert("Please select an option.");
      return;
    }
    if (step === 2) {
      const wordCount = studyPreferences.trim().split(/\s+/).length;
      if (wordCount < 5) {
        alert("Your response must be at least 5 words.");
        return;
      }
      if (wordCount > 50) {
        alert("Your response must be less than 50 words.");
        return;
      }
      const updatedFormData = {
        ...formData,
        studyPreferences: encrypt(
          studyPreferences
            .split(/\s+/)
            .slice(0, 50)
            .join(" ")
        )
      };
      setFormData(updatedFormData);
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        await updateDoc(userRef, {
          ...updatedFormData,
          onboardingProcess: 1,
          initMessages: 3,
          dailyMessages: 3,
          initNotes: 1,
          dailyNotes: 5,
          initSummary: 1,
          didDepleteInitialMsgs: false,
          lastLogOnTime: serverTimestamp(),
        }, { merge: true });
        navigate("/learnifychat", {
          state: { isFirstTime: true },
        });
      } catch (err) {
        console.error("Error saving data:", err);
        alert("Something went wrong. Please try again.");
      }
      return;
    }

    if (!isAnimating) {
      setTransitionDirection("exit");
      setIsAnimating(true);

      setTimeout(() => {
        setStep((prev) => prev + 1);
        setTransitionDirection("prepare-enter");
      }, 350);

      setTimeout(() => {
        setTransitionDirection("enter");
        setIsAnimating(false);
      }, 400);
    }
  };

  const handlePrevious = () => {
    if (step > 0 && !isAnimating) {
      setTransitionDirection("exit-back");
      setIsAnimating(true);

      setTimeout(() => {
        setStep((prev) => prev - 1);
        setTransitionDirection("prepare-enter-back");
      }, 350);

      setTimeout(() => {
        setTransitionDirection("enter-back");
        setIsAnimating(false);
      }, 400);
    }
  };

  return (
    <div className="welcome-page bg-gray-800 min-h-screen flex justify-center items-center text-white">
      <div className={`onboarding-container ${transitionDirection}`}>
        {/* Back Button */}
        {step > 0 && (
          <button
            onClick={handlePrevious}
            className="back-button"
          >
            ← Back
          </button>
        )}

        {/* Container for scaling */}
        <div className="slides-container">
          {/* Step 1: Confirm Name */}
          {step === 0 && (
            <div className="slide-content">
              <div className="slide-inner">
                <h1 className="text-4xl font-bold mb-4 text-center">Welcome!</h1>
                <p className="text-xl text-gray-300 text-center mb-8">
                  Let's get started. First, what should we call you?
                </p>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-[80%] block mx-auto px-6 py-4 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-4 focus:ring-purpleAccent text-xl"
                  placeholder="e.g. John"
                />
                <button
                  onClick={handleNext}
                  className="mt-8 bg-purpleAccent w-[80%] block mx-auto py-4 rounded-lg text-white font-bold text-xl hover:bg-purple-700 transition"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 2: User Type */}
          {step === 1 && (
            <div className="slide-content">
              <div className="slide-inner">
                <h1 className="text-4xl font-bold mb-4 text-center">Hey, {name.split(" ")[0]}!</h1>
                <p className="text-xl text-gray-300 text-center mb-8">
                  Which of the following best describes you?
                </p>
                <div className="flex flex-col space-y-6 w-full">
                  {[
                    { label: "Elementary School", emoji: "📚" },
                    { label: "Middle School", emoji: "🏫" },
                    { label: "High School", emoji: "🎒" },
                    { label: "College / University", emoji: "🎓" },
                    { label: "Other", emoji: "🌟" },
                  ].map(({ label, emoji }) => (
                    <button
                      key={label}
                      onClick={() => setFormData({ ...formData, userType: label })}
                      className={`selection-btn flex items-center justify-center gap-2 text-lg sm:text-xl md:text-2xl px-4 py-3 w-full max-w-[90%] overflow-hidden text-ellipsis ${formData.userType === label ? "selected" : ""
                        }`}
                      style={{ minWidth: "10rem", maxWidth: "20rem", whiteSpace: "nowrap" }}
                    >
                      {emoji} {label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleNext}
                  className="mt-8 bg-purpleAccent w-[50%] block mx-auto py-4 rounded-lg text-white font-bold text-xl hover:bg-purple-700 transition"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Study Preferences */}
          {step === 2 && (
            <div className="slide-content">
              <div className="slide-inner">
                <h1 className="text-4xl font-bold mb-4 text-center">Your Interests and Study Preferences</h1>
                <p className="text-xl text-gray-300 text-center mb-8">
                  What interests you, and how do you prefer to be tutored? This helps Learnify personalize your experience.
                </p>
                <textarea
                  value={studyPreferences}
                  onChange={(e) =>
                    setStudyPreferences(e.target.value)
                  }
                  className="w-full px-6 py-4 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-4 focus:ring-purpleAccent text-xl"
                  placeholder="e.g. I like Super Smash Bros, and I learn the best through real life examples."
                  rows={5}
                ></textarea>
                {/* Word Count Display */}
                <div className="text-right mt-2 text-gray-400">
                  {studyPreferences.trim().split(/\s+/).filter(Boolean).length} / 50 words
                </div>
                <button
                  onClick={handleNext}
                  className="mt-4 bg-purpleAccent w-[60%] block mx-auto py-4 rounded-lg text-white font-bold text-xl hover:bg-purple-700 transition"
                >
                  Finish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;