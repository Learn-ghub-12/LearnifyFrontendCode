import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  setPersistence,
  browserLocalPersistence,
  sendPasswordResetEmail,
  sendEmailVerification,
  deleteUser,
} from "firebase/auth";
import { setDoc, doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { EyeIcon, EyeOffIcon } from '@heroicons/react/solid';
import { FaGoogle } from 'react-icons/fa';
import '../App.css';

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);

  const [isLoginMode, setIsLoginMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  const validatePassword = (password) => {
    const requirements = {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>_-]/.test(password),
      doesMatch: confirmPassword === password && password !== "",
    };
    return requirements;
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    if (!isLoginMode) {
      setShowPasswordRequirements(true);
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!!user && user.emailVerified) {
        navigate("/learnifychat");
      };
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 1024);
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleEmailAction = async () => {
    setError("");
    setSuccess("");
    setLoading(true);

    if (!isLoginMode) {
      const requirements = validatePassword(password);
      if (!Object.values(requirements).every(Boolean)) {
        setError("Password does not meet the requirements.");
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
    }

    if (!email || !password) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    try {
      await setPersistence(auth, browserLocalPersistence);
      if (isLoginMode) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (!user.emailVerified) {
          // If email is unverified, delete the account
          await deleteUser(user);
          setError("Your email is unverified; your account has been deleted. Please sign up again.");
          setLoading(false);
          return;
        }

        navigate("/learnifychat");
      } else {
        const signInMethods = await fetchSignInMethodsForEmail(auth, email);

        if (signInMethods.length > 0) {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          const user = userCredential.user;

          if (!user.emailVerified) {
            await deleteUser(user);
            return;
          }
        }

        // Create a new account
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Send verification email
        await sendEmailVerification(user);
        setSuccess(`A verification email has been sent to ${email}. Please verify.`);
        setShowVerification(true);

        const interval = setInterval(async () => {
          await user.reload();
          if (user.emailVerified) {
            clearInterval(interval);
            setSuccess("Your email has been verified!");

            const userDocRef = doc(db, "users", user.uid);
            await setDoc(userDocRef, {
              name: user.displayName || "Anonymous",
              email: user.email || "no.email@gmail.com",
              userType: "",
              studyPreferences: "",
              onboardingProcess: 0,
            });

            navigate("/welcome");
          }
        }, 2000);
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const resendVerificationEmail = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (user) {
        await sendEmailVerification(user);
        setSuccess(`Verification email resent to ${email}.`);
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const checkVerificationStatus = async () => {
    const user = auth.currentUser;
    if (user) {
      await user.reload(); // Refresh user data
      if (user.emailVerified) {
        setShowVerification(false);
        setSuccess("Your email is verified! You can now log in.");
      } else {
        setShowVerification(true);
        setError("Your email is not verified. Please verify your email.");
      }
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const signInMethods = await fetchSignInMethodsForEmail(auth, user.email);
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (signInMethods.length > 0 || userDocSnap.exists()) {
        navigate("/learnifychat");
      } else {
        await setDoc(userDocRef, {
          name: user.displayName || "Anonymous",
          email: user.email,
          onboardingProcess: 0,
        });
        navigate("/welcome");
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError("");
    setSuccess("");
    setResetLoading(true);
    try {
      if (!email) {
        setError("Please enter your email to reset the password.");
        return;
      }
      await sendPasswordResetEmail(auth, email);
      setSuccess("Password reset email sent! Check your inbox.");
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setResetLoading(false);
    }
  };

  const formatAuthError = (error) => {
    if (!error) return "An unknown error occurred. Please try again.";

    const errorMap = [
      { key: "auth/invalid-email", message: "Invalid Email! Try again." },
      { key: "auth/user-disabled", message: "This account has been disabled." },
      { key: "auth/user-not-found", message: "No account found with this email." },
      { key: "auth/wrong-password", message: "Incorrect password. Please try again." },
      { key: "auth/email-already-in-use", message: "Email already registered. Please log in instead." },
      { key: "auth/weak-password", message: "Password is too weak. Choose a stronger one." },
      { key: "auth/missing-email", message: "Please enter your email." },
      { key: "auth/network-request-failed", message: "Network error. Check your connection." },
      { key: "auth/popup-closed-by-user", message: "Google sign-in popup closed. Try again." },
      { key: "auth/cancelled-popup-request", message: "Google sign-in request canceled. Try again." },
    ];

    const foundError = errorMap.find(({ key }) => error.message.includes(key));
    console.log(error.message);
    return foundError ? foundError.message : "Authentication error. Please try again.";
  };

  return (
    <div className="bg-gray-900 h-screen flex flex-col justify-center items-center px-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-md">
        <h1
          className="text-3xl font-bold text-purple-600 text-center mb-6 cursor-pointer"
          onClick={() => navigate("/")}
        >
          Learnify AI
        </h1>

        {error && (
          <p
            className="text-white-500 text-center mb-6 w-full"
            style={{ wordBreak: "break-word", overflowWrap: "break-word", whiteSpace: "normal" }}
          >
            {error}
          </p>
        )}
        {success && (
          <p
            className="text-green-500 text-center mb-4 w-full"
            style={{ wordBreak: "break-word", overflowWrap: "break-word", whiteSpace: "normal" }}
          >
            {success}
          </p>
        )}

        {showVerification ? (
          /** Verification UI **/
          <div className="text-center">
            <button
              onClick={resendVerificationEmail}
              className="bg-blue-500 text-white px-4 py-2 my-2 rounded-lg hover:bg-blue-600 transition"
            >
              Resend Verification Email
            </button>
            <div className="flex justify-center">
              <button
                onClick={checkVerificationStatus}
                className="text-gray-400 hover:text-gray-200 transition focus:outline-none block mt-2"
              >
                I have verified my email
              </button>
            </div>
          </div>
        ) : (
          /** Login / Sign-up UI **/
          <>
            <div className="flex justify-center mb-4">
              <button
                onClick={() => setIsLoginMode(true)}
                className={`px-4 py-2 rounded-l-lg text-white font-bold transition ${isLoginMode ? "bg-purple-500" : "bg-gray-700 hover:bg-gray-600"
                  }`}
              >
                Login
              </button>
              <button
                onClick={() => setIsLoginMode(false)}
                className={`px-4 py-2 rounded-r-lg text-white font-bold transition ${!isLoginMode ? "bg-purple-500" : "bg-gray-700 hover:bg-gray-600"
                  }`}
              >
                Sign Up
              </button>
            </div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none mb-4"
            />
            <div className="relative w-full max-h-[40px] mb-4 flex items-center bg-gray-700 rounded-lg">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={handlePasswordChange}
                className="w-full px-4 py-2 bg-transparent text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="px-3 text-gray-400 hover:text-white transition duration-200 ease-in-out"
              >
                {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>

            {!isLoginMode && (
              <div className="relative w-full max-h-[40px] mb-6 flex items-center bg-gray-700 rounded-lg">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-transparent text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="px-3 text-gray-400 hover:text-white transition duration-200 ease-in-out"
                >
                  {showConfirmPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            )}

            {/* Password Requirements */}
            {!isLoginMode && showPasswordRequirements && (
              <div className="rounded-md bg-gray-700 p-4 space-y-2">
                <h3 className="text-sm font-medium text-white mb-2">Password Requirements:</h3>
                <ul className="text-sm space-y-1">
                  <li className={`flex items-center ${validatePassword(password).minLength ? 'text-green-400' : 'text-gray-300'}`}>
                    <span className="mr-2">{validatePassword(password).minLength ? '✓' : '○'}</span>
                    At least 8 characters
                  </li>
                  <li className={`flex items-center ${validatePassword(password).hasUppercase ? 'text-green-400' : 'text-gray-300'}`}>
                    <span className="mr-2">{validatePassword(password).hasUppercase ? '✓' : '○'}</span>
                    One uppercase letter
                  </li>
                  <li className={`flex items-center ${validatePassword(password).hasLowercase ? 'text-green-400' : 'text-gray-300'}`}>
                    <span className="mr-2">{validatePassword(password).hasLowercase ? '✓' : '○'}</span>
                    One lowercase letter
                  </li>
                  <li className={`flex items-center ${validatePassword(password).hasNumber ? 'text-green-400' : 'text-gray-300'}`}>
                    <span className="mr-2">{validatePassword(password).hasNumber ? '✓' : '○'}</span>
                    One number
                  </li>
                  <li className={`flex items-center ${validatePassword(password).hasSpecial ? 'text-green-400' : 'text-gray-300'}`}>
                    <span className="mr-2">{validatePassword(password).hasSpecial ? '✓' : '○'}</span>
                    One special character
                  </li>
                  <li className={`flex items-center ${validatePassword(password).doesMatch ? 'text-green-400' : 'text-gray-300'}`}>
                    <span className="mr-2">{validatePassword(password).doesMatch ? '✓' : '○'}</span>
                    Passwords match
                  </li>
                </ul>
              </div>
            )}

            <div className="w-full border-t border-gray-600 my-6"></div>

            <button
              onClick={handleEmailAction}
              disabled={loading}
              className="w-full bg-purple-600 py-2 rounded-lg text-white font-bold hover:bg-purple-700 transition disabled:opacity-50"
            >
              {loading ? "Processing..." : isLoginMode ? "Login" : "Sign Up"}
            </button>

            <div className="text-center my-4">
              <span className="text-white font-bold">OR</span>
            </div>
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full bg-black border border-gray-600 py-2 rounded-full text-white font-medium flex items-center justify-center space-x-3 hover:bg-gray-900 transition disabled:opacity-50 shadow-md"
            >
              <FaGoogle className="w-5 h-5 text-white" />
              <span>{loading ? "Processing..." : "Continue with Google"}</span>
            </button>
          </>
        )}
      </div>

      {!showVerification && (
        <div className="mt-6">
          <button
            onClick={handlePasswordReset}
            disabled={resetLoading}
            className="text-gray-400 hover:underline focus:outline-none"
          >
            {resetLoading ? "Sending reset email..." : "Forgot Password?"}
          </button>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
