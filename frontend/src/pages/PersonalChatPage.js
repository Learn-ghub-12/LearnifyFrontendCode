import { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { serverTimestamp, doc, getDoc, setDoc, updateDoc, runTransaction } from 'firebase/firestore';
import { signOut } from "firebase/auth";
import MessageBubble from '../components/MessageBubble';
import { useNavigate, useLocation } from "react-router-dom";
import ChatInput from '../components/ChatInput';
import TypingBubble from '../components/TypingBubble';
import '../App.css';
import { encrypt, decrypt } from "../components/CryptUtils";
import { FiSettings, FiUpload, FiInfo } from 'react-icons/fi';

const ChatPage = () => {
  const oneDay = 24 * 60 * 60 * 1000; // 24 hrs in ms
  const navigate = useNavigate();
  const user = auth.currentUser;
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [canSend, setCanSend] = useState(true);
  const [gettingSummary, setGettingSummary] = useState(false);

  const [isFirstTime, setIsFirstTime] = useState(useLocation().state?.isFirstTime || false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [initMessages, setInitMessages] = useState(0);
  const [initSummaries, setInitSummaries] = useState(0);
  const [dailyMessages, setDailyMessages] = useState(0);
  const [didDepleteInitialMsgs, setDidDepleteInitialMsgs] = useState(false);

  const [showDepleteMsgsModal, setShowDepleteMsgsModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showOutOfMessagesModal, setShowOutOfMessagesModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [responseLength, setResponseLength] = useState('medium');
  const [tempResponseLength, setTempResponseLength] = useState('medium');

  const chatContainerRef = useRef(null); // Reference to the chat container
  const userId = user?.uid;

  const initializeUserDocument = async () => {
    if (!userId) return;
    const docRef = doc(db, "uploads", userId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      await setDoc(docRef, {}, { merge: true });
    }

    const docRef2 = doc(db, "notes", userId);
    const docSnap2 = await getDoc(docRef2);
    if (!docSnap2.exists()) {
      await setDoc(docRef2, {}, { merge: true });
    }

    const docRef3 = doc(db, "chats", userId);
    const docSnap3 = await getDoc(docRef3);
    if (!docSnap3.exists()) {
      await setDoc(docRef3, {}, { merge: true });
    }
  };

  useEffect(() => {
    if (auth.currentUser) {
      setChatId(auth.currentUser.uid);
    }
  }, []);

  useEffect(() => {
    const checkVerified = async () => {
      if (auth.currentUser) {
        if (!auth.currentUser.emailVerified) {
          alert("Please verify your email before using the app.");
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
    const fetchUserData = async () => {
      if (auth.currentUser) {
        initializeUserDocument();

        const docRef = doc(db, "users", auth.currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const userData = docSnap.data();

          if (!(userData.onboardingProcess) || userData.onboardingProcess === 0) {
            navigate("/welcome");
          }

          setInitMessages(userData.initMessages);
          setDailyMessages(userData.dailyMessages);
          setInitSummaries(userData.initSummary);
          setIsSubscribed(userData.isPaid === 1);
          setDidDepleteInitialMsgs(userData.didDepleteInitialMsgs);
          setResponseLength(userData.lengthPreference || 'medium');
          const lastLogOnTime = userData.lastLogOnTime.toDate();
          const currentTime = new Date();
          const diffDays = Math.round(Math.abs((currentTime - lastLogOnTime) / oneDay));
          if (diffDays >= 1) {
            await updateDoc(docRef, { lastLogOnTime: serverTimestamp(), dailyMessages: 3 });
          }
        }
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user, oneDay]);

  useEffect(() => {
    if (!message.trim()) {
      setCanSend(false);
    } else {
      setCanSend(true);
    }
  }, [message]);

  useEffect(() => {
    if (chatId) {
      const loadChat = async () => {
        const chatDocRef = doc(db, 'chats', chatId);
        const docSnap = await getDoc(chatDocRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const decryptedMessages = data.messages.map(message => ({
            role: message.role,
            content: decrypt(message.content),
          }));
          setMessages(decryptedMessages);
        } else {
          await setDoc(chatDocRef, {
            messages: defaultHistory.map(message => ({
              role: message.role, content: encrypt(message.content)
            }))
          });
          setMessages(defaultHistory);
        }
      };

      loadChat();
    }
  }, [chatId]);

  useEffect(() => {
    // Scroll to the bottom whenever messages change
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollIntoView({ behavior: 'auto' });
    }
  }, [messages]);

  useEffect(() => {
    if (showSettingsModal) {
      setTempResponseLength(responseLength);
    }
  }, [showSettingsModal]);

  const defaultHistory = [{ role: 'assistant', content: 'Hey, I’m Learnify! Ask me any questions at all about your topic, or if you don’t know where to start, let me know!' }];

  const getSummary = async () => {
    if (gettingSummary) return;

    const userDocRef = doc(db, 'users', chatId);
    const userDocSnap = await getDoc(userDocRef);
    const userData = userDocSnap.data();

    if (isTyping) {
      return;
    }

    // Check if the real chat has messages
    if (!(userData.didDepleteInitialMsgs) && !(userData.personalSummary)) {
      alert("You need to send at least 3 messages to start a summary!");
      return;
    }

    if (!isSubscribed && userData.initSummary <= 0) {
      setShowSummaryModal(true);
      return;
    }

    setGettingSummary(true);

    try {
      // Send personal chat messages to AI
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL_LEARNIFY}/api/summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: messages }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch summary from the AI.');
      }

      const { summary } = await response.json();

      // Save the summary to the user's context in Firebase
      const userDocRef = doc(db, 'users', chatId);
      await setDoc(
        userDocRef,
        { personalSummary: encrypt(summary) }, // Replace the 'context' field with the new summary
        { merge: true } // Preserve other fields in the document
      );
      setGettingSummary(false);

    } catch (error) {
      console.error('Error in getSummary:', error);
      alert('Failed to generate summary. Please try again later.');
    }
    finally {
      alert('Summary generated successfully!');
    }
    setGettingSummary(false);

    if (!isSubscribed) {
      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        const currentData = userDoc.data();
        const initSummaries = currentData.initSummary || 0;

        transaction.update(userDocRef, {
          initSummary: initSummaries - 1,
        });
      });
    }
  };

  const handleSendMessage = async () => {
    const userDocRef = doc(db, 'users', chatId);
    const userDocSnap = await getDoc(userDocRef);
    const userData = userDocSnap.data();

    if (!userData) {
      console.error("Error: userData is undefined");
      return;
    }

    if (!(userData.isPaid === 1) && userData.initMessages <= 0 && userData.dailyMessages <= 0) {
      setShowOutOfMessagesModal(true);
      return;
    }

    if (!message.trim()) return;
    if (!canSend) return;

    setCanSend(false);

    const chatDocRef = doc(db, 'chats', chatId);

    const uploadsDocRef = doc(db, 'uploads', chatId);
    const uploadsDocSnap = await getDoc(uploadsDocRef);

    const name = decrypt(userData.name);
    const userType = userData.userType;
    const studyPreferences = decrypt(userData.studyPreferences);

    const personalSummary = userData.personalSummary ? decrypt(userData.personalSummary) : "none for now";

    const contextMessages = uploadsDocSnap.data();
    // Extract and map content with the appropriate prefix based on the type
    const contentArray = Object.values(contextMessages).map(item => {
      let prefix = '';

      if (item.type === 'Text') {
        prefix = 'The following content is from a text: ';
      } else if (item.type === 'PDF') {
        prefix = 'The following content is from a PDF: ';
      }

      return `${prefix}${decrypt(item.content)}`;
    });

    const userUploads = contentArray.map(content => ({
      role: "system",
      content: content
    }));

    const userMessage = { role: 'user', content: message };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setMessage('');

    const aiTypingMessage = { role: 'assistant', content: '' };
    setMessages((prevMessages) => [...prevMessages, aiTypingMessage]);

    const personalPrompt = (personalSummary == null || !personalSummary.trim() === "") ? { role: 'system', content: "" } : { role: 'system', content: "This is from a coach session between the user and an AI: pick up on the learning style that works best, especially references that help the user understand the content better:\n" + personalSummary };
    const userInfoPrompt = { role: 'system', content: `The user's name is ${name}. Call them by it. They are in ${userType} (ignore if says other) and their study preferences and interests are: (${studyPreferences})` };

    let lengthPrompt = "";
    switch (responseLength) {
      case 'short':
        lengthPrompt = "\n\nRespond in 50-100 words.";
        break;
      case 'medium':
        lengthPrompt = "\n\nRespond in 100-200 words.";
        break;
      case 'lengthy':
        lengthPrompt = "\n\nRespond in 200-300 words.";
        break;
      case 'adaptive':
        lengthPrompt = "\n\nRespond as long or short as you see fit, between 50-300 words.";
        break;
    }

    const modifiedUserMessage = { role: 'user', content: message + lengthPrompt};

    setIsTyping(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL_LEARNIFY}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: [...userUploads, userInfoPrompt, personalPrompt, ...messages, modifiedUserMessage],
          chatId: 0,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI response');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          setCanSend(true);
          break;
        }
        setIsTyping(false);

        const chunk = decoder.decode(value, { stream: true });
        aiContent += chunk;

        setMessages((prevMessages) => {
          const updatedMessages = [...prevMessages];
          updatedMessages[updatedMessages.length - 1] = {
            ...aiTypingMessage,
            content: aiContent,
          };
          return updatedMessages;
        });
      }

      const firebaseMessages = [...messages, userMessage, { role: 'assistant', content: aiContent }].map((msg) => ({
        role: msg.role,
        content: encrypt(msg.content),
      }));
      await setDoc(chatDocRef, { messages: firebaseMessages });

      if (!isSubscribed) {
        await runTransaction(db, async (transaction) => {
          const userDoc = await transaction.get(userDocRef);
          const currentData = userDoc.data();

          const initMessages = currentData.initMessages || 0;
          const dailyMessages = currentData.dailyMessages || 0;

          if (initMessages > 0) {
            if (initMessages === 1 && !currentData.didDepleteInitialMsgs) {
              transaction.update(userDocRef, {
                didDepleteInitialMsgs: true
              });
              setShowDepleteMsgsModal(true);
            }
            transaction.update(userDocRef, {
              initMessages: initMessages - 1,
            });
          } else {
            transaction.update(userDocRef, {
              dailyMessages: dailyMessages - 1,
            });
          }

        });
        // TODO: Update state vars fxn
        // updateSubscriptionVars(); or something idk
      }
    } catch (error) {
      console.error('Error while fetching AI response:', error);
      setMessages((prevMessages) =>
        prevMessages.filter((msg) => msg !== aiTypingMessage && msg !== userMessage)
      );
      setIsTyping(false);
      setCanSend(true);
      alert('Something went wrong. Please try again in a bit.');
    }
  };

  const handleClearChat = async () => {
    if (window.confirm('Are you sure you want to clear the chat? Your personal summary (if generated) will be retained.')) {
      const chatDocRef = doc(db, 'chats', chatId);
      await setDoc(chatDocRef, {
        messages: defaultHistory.map(message => ({
          role: message.role, content: encrypt(message.content)
        }))
      });
      setMessages(defaultHistory);
    }
  };

  const handleSettingsChange = async (length) => {
    try {
      const userDocRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userDocRef, {
        lengthPreference: length
      });
      setResponseLength(length);
      setShowSettingsModal(false);
    } catch (error) {
      console.error("Error updating settings:", error);
      alert("Failed to update settings. Please try again.");
    }
  };

  return (
    <div className="relative flex flex-col flex-1 h-full bg-gray-900 text-white overflow-hidden">

      {isFirstTime && (
        <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-lg w-1/2 sm:w-1/3 p-6 text-center">
            <h2 className="text-[28px] font-semibold text-white mb-4">
              Welcome to Learnify AI!
            </h2>
            <p className="text-white text-[20px] mb-6" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
              This is where you'll chat with Learnify. After you send 3 messages, you can generate a summary, enabling <strong>Learnify</strong> to learn more about you, enhancing your experience.
            </p>
            {/* Close Button */}
            <button
              onClick={() => setIsFirstTime(false)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
            >
              Get Started
            </button>
          </div>
        </div>
      )}

      {showDepleteMsgsModal && (
        <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-lg w-1/2 sm:w-1/3 p-6 text-center">
            <h2 className="text-[28px] font-semibold text-white mb-4">
              You can now generate a summary!
            </h2>
            <p className="text-white text-[20px] mb-6" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
              Now that you sent enough messages, click on the button up top to generate a summary. Then, you can generate <strong>Notes</strong>!
            </p>
            {/* Close Button */}
            <button
              onClick={() => setShowDepleteMsgsModal(false)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {showOutOfMessagesModal && (
        <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-lg w-1/2 sm:w-1/3 p-6 text-center">
            <h2 className="text-[28px] font-semibold text-white mb-4">
              Oops!
            </h2>
            <p className="text-white text-[20px] mb-6" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
              You're out of daily messages. Check back tomorrow for more, or subscribe for unlimited use!
            </p>
            {/* Close Button */}
            <button
              onClick={() => setShowOutOfMessagesModal(false)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {showSummaryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg shadow-lg w-1/2 sm:w-1/3 p-6 text-center">
            <h2 className="text-[28px] font-semibold text-white mb-4">
              Oops!
            </h2>
            <p className="text-white text-[20px] mb-6" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
              You used your free summary! <strong>Subscribe</strong> to frequently update Learnify with your study habits.
            </p>
            {/* Close Button */}
            <button
              onClick={() => setShowSummaryModal(false)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {showSettingsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-hidden">
          <div className="bg-gray-800 rounded-lg p-4 md:p-6 w-full max-w-[48rem] relative">
            <h2 className="text-xl font-semibold text-white mb-2 text-center">Response Style</h2>
            <div className="space-y-4 md:space-y-6">
              <p className="text-gray-300 text-center">How would you like your responses?</p>
              <div className="grid grid-cols-2 gap-2 md:gap-4 mx-auto w-[80%] max-w-[36rem]">
                <button
                  onClick={() => setTempResponseLength('short')}
                  className={`p-2 md:p-4 rounded-lg transition-colors duration-80 ${tempResponseLength === 'short'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                    }`}
                >
                  <div className="text-base md:text-lg mb-1 md:mb-2 font-bold">Short ⚡</div>
                  <div className="text-xs md:text-sm opacity-80">(3-4 sentences)</div>
                </button>
                <button
                  onClick={() => setTempResponseLength('medium')}
                  className={`p-2 md:p-4 rounded-lg transition-colors duration-80 ${tempResponseLength === 'medium'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                    }`}
                >
                  <div className="text-base md:text-lg mb-1 md:mb-2 font-bold">Medium 🎯</div>
                  <div className="text-xs md:text-sm opacity-80">(4-6 sentences)</div>
                </button>
                <button
                  onClick={() => setTempResponseLength('lengthy')}
                  className={`p-2 md:p-4 rounded-lg transition-colors duration-80 ${tempResponseLength === 'lengthy'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                    }`}
                >
                  <div className="text-base md:text-lg mb-1 md:mb-2 font-bold">Lengthy 📚</div>
                  <div className="text-xs md:text-sm opacity-80">(6-8 sentences)</div>
                </button>
                <button
                  onClick={() => setTempResponseLength('adaptive')}
                  className={`p-2 md:p-4 rounded-lg transition-colors duration-80 ${tempResponseLength === 'adaptive'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
                    }`}
                >
                  <div className="text-base md:text-lg mb-1 md:mb-2 font-bold">Adaptive 🧠</div>
                  <div className="text-xs md:text-sm opacity-80">(As long or short as needed)</div>
                </button>
              </div>
              <div className="flex justify-center mt-4 md:mt-8 gap-3">
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors duration-80"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSettingsChange(tempResponseLength)}
                  className="w-24 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors duration-80"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top bar - Fixed position on mobile, relative on desktop */}
      <div className="p-3 px-2 sm:px-3 flex flex-row items-center bg-gray-900 gap-2 sm:gap-4 fixed sm:static top-12 sm:top-0 left-0 right-0 z-10">
        <div className="flex flex-1 justify-end gap-2 sm:gap-4">
          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-2.5 bg-gray-700 rounded-lg text-gray-400 hover:text-white hover:bg-gray-600 transition-colors duration-80 mr-auto"
            title="Settings"
          >
            <FiSettings className="w-6 h-6" />
          </button>

          {/* New File Upload Button */}
          <button
            onClick={() => window.location.href = '/files'}
            className="p-2.5 bg-gray-700 rounded-lg text-gray-400 hover:text-white hover:bg-gray-600 transition-colors duration-80"
            title="Files"
          >
            <FiUpload className="w-6 h-6" />
          </button>

          <div className="flex items-center">
            <button
              onClick={getSummary}
              disabled={gettingSummary}
              className={`min-w-[140px] text-white py-2 px-4 rounded flex items-center justify-center ${gettingSummary ? "bg-purple-700 cursor-wait" : "bg-purple-600 hover:bg-purple-700"
                }`}
            >
              {gettingSummary ? (
                <div className="flex gap-1">
                  <span className="dot w-2 h-2 bg-white rounded-full animate-bounce"></span>
                  <span className="dot w-2 h-2 bg-white rounded-full animate-bounce animation-delay-200"></span>
                  <span className="dot w-2 h-2 bg-white rounded-full animate-bounce animation-delay-400"></span>
                </div>
              ) : (
                <div className="flex items-center">
                  <span>Generate Summary</span>
                  <div className="ml-2 inline-flex items-center">
                    <div className="relative inline-flex items-center group">
                      <FiInfo className="w-4 h-4 text-white hover:text-gray-200 cursor-pointer" />
                      <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-2 min-w-[200px] p-2 text-xs text-white bg-black rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-[80ms] pointer-events-none z-20">
                        Generates a summary of your learning style from your responses. This helps Learnify tutor you better!
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </button>
            
          </div>

          <button onClick={handleClearChat} className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">
            Clear Chat
          </button>
        </div>
      </div>

      {/* Chat Messages Container - Adjusted with proper padding to prevent overlap */}
      <div className="flex-1 overflow-y-auto p-5 pr-2 custom-scrollbar mt-24 sm:mt-0 mb-20 sm:mb-0 max-h-[calc(100vh-12rem)] sm:max-h-[calc(100vh-10rem)]">
        {messages.map((msg, index) => (
          <div
            className={`w-full flex ${msg.role === "user" ? "justify-end" : "justify-start"
              } ${msg.role === "user" ? "sm:pr-32" : "sm:pl-32"}`}
            key={index}
          >
            <MessageBubble content={msg.content} role={msg.role} />
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start sm:pl-32">
            <div className="bg-[#4A4A4A] px-2 py-2 rounded-[20px] inline-block">
              <TypingBubble />
            </div>
          </div>
        )}

        {/* Dummy element for scrolling */}
        <div ref={chatContainerRef}></div>
      </div>

      {/* Chat Input - Fixed at the bottom with proper styling */}
      <div className="p-4 w-full flex justify-center sm:relative fixed bottom-0 left-0 right-0 bg-gray-900 z-10 sm:mt-auto">
        <ChatInput message={message} setMessage={setMessage} handleSendMessage={handleSendMessage} canSend={canSend} />
      </div>
    </div>
  );
};

export default ChatPage;
