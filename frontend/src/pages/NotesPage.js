import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { serverTimestamp, doc, setDoc, getDoc, updateDoc, deleteField, onSnapshot, runTransaction } from "firebase/firestore";
import "../App.css";
import { marked } from "marked";
import { useNavigate, useLocation } from "react-router-dom";
import { renderToString } from "katex";
import { ArrowLeft, Edit } from 'lucide-react';
import "katex/dist/katex.min.css";
import '../App.css';
import { encrypt, decrypt } from "../components/CryptUtils";

const NotesPage = () => {
    const oneDay = 24 * 60 * 60 * 1000; // 24 hrs in ms
    const user = auth.currentUser;
    const userId = user?.uid;
    const [notes, setNotes] = useState([]);
    const [newNoteName, setNewNoteName] = useState("");
    const [selectedUploads, setSelectedUploads] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(useLocation().state?.showCreateModal || false);
    const [currentViewNote, setCurrentViewNote] = useState(null);
    const [uploads, setUploads] = useState([]);
    const [canUse, setCanUse] = useState(true);
    const [hasUploads, setHasUploads] = useState(false);

    const [isSubscribed, setIsSubscribed] = useState(false);
    const [notesToUse, setNotesToUse] = useState(0);
    const [showFreeDepleteModal, setShowFreeDepleteModal] = useState(false);
    const [showPayDepleteModal, setShowPayDepleteModal] = useState(false);
    const [showGeneratingModal, setShowGeneratingModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [currentEditNote, setCurrentEditNote] = useState(null);
    const [editNoteName, setEditNoteName] = useState("");

    const initializeNotesCollection = async () => {
        if (!userId) return;
        const notesRef = doc(db, "notes", userId);
        const notesSnap = await getDoc(notesRef);
        if (!notesSnap.exists()) {
            await setDoc(notesRef, {}, { merge: true });
        }
    };

    useEffect(() => {
        const fetchUserData = async () => {
            if (auth.currentUser) {
                const docRef = doc(db, "users", auth.currentUser.uid);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const userData = docSnap.data();
                    setIsSubscribed(userData.isPaid == 1);
                }
            }
        };

        if (user) {
            fetchUserData();
        }
    }, [user]);

    useEffect(() => {
        const checkSubscription = async () => {
            const docRef = doc(db, "users", auth.currentUser.uid);
            const docSnap = await getDoc(docRef);
            const userData = docSnap.data();

            if (isSubscribed) {
                const lastLogOnTime = userData.lastLogOnTime.toDate();
                const currentTime = new Date();
                const diffDays = Math.round(Math.abs((currentTime - lastLogOnTime) / oneDay));
                if (diffDays >= 1) {
                    await setDoc(docRef, { lastLogOnTime: serverTimestamp(), dailyNotes: 5 }, { merge: true });
                }
                setNotesToUse(userData.dailyNotes);
            } else {
                setNotesToUse(userData.initNotes);
            }
        }
        checkSubscription();
    }, [isSubscribed]);

    useEffect(() => {
        if (!userId) return;
        checkPersonalSummary();
        const notesRef = doc(db, "notes", userId);
        const unsubscribe = onSnapshot(notesRef, (snapshot) => {
            if (snapshot.exists()) {
                setNotes(
                    Object.entries(snapshot.data()).map(([key, value]) => ({
                        key,
                        ...value,
                    }))
                        .sort((a, b) => b.key.split("_")[1] - a.key.split("_")[1])
                );
            } else {
                setNotes([]);
            }
        });

        const fetchUploads = async () => {
            const uploadsRef = doc(db, "uploads", userId);
            const uploadsSnap = await getDoc(uploadsRef);
            if (uploadsSnap.exists() && uploadsSnap.data() && Object.keys(uploadsSnap.data()).length > 0) {
                setHasUploads(true);
                setUploads(
                    Object.entries(uploadsSnap.data()).map(([key, value]) => ({
                        key,
                        ...value,
                    }))
                );
            } else {
                setHasUploads(false);
            }
        };

        fetchUploads();
        return unsubscribe;
    }, [userId]);

    useEffect(() => {
        const initializeUserDocument = async () => {
            if (!userId) return;
            const docRef = doc(db, "notes", userId);
            const docSnap = await getDoc(docRef);
            if (!docSnap.exists()) {
                await setDoc(docRef, {}, { merge: true });
            }
        };
        initializeUserDocument();
    }, [userId]);

    const preprocessContent = (text) => {
        return text
            .replace(/(\$\$(.*?)\$\$|\\\[(.*?)\\\])/gs, (match, p1, p2, p3) => { // Block math
                const content = (p2 || p3 || "").trim(); // Extract content between delimiters
                try {
                    return renderToString(content, {
                        throwOnError: false,
                        displayMode: true, // Block math
                    });
                } catch (e) {
                    return match; // Return original if rendering fails
                }
            })
            .replace(/(\$(.*?)\$|\\\((.*?)\\\))/gs, (match, p1, p2, p3) => { // Inline math
                const content = (p2 || p3 || "").trim(); // Extract content between delimiters
                try {
                    return renderToString(content, {
                        throwOnError: false,
                        displayMode: false, // Inline math
                    });
                } catch (e) {
                    return match; // Return original if rendering fails
                }
            });
    };

    const handleCreateNote = async () => {
        const userDocRef = doc(db, 'users', userId);
        const userDocSnap = await getDoc(userDocRef);
        const userData = userDocSnap.data();

        const dailyNotes = userData.dailyNotes;
        const initNotes = userData.initNotes;

        // 1. Validate quota and note limits first

        if (isSubscribed) {
            if (dailyNotes <= 0) {
                setShowPayDepleteModal(true);
                return;
            }
        } else {
            if (initNotes <= 0) {
                setShowFreeDepleteModal(true);
                return;
            }
        }

        if (notes.length >= 15) {
            alert("You have reached the maximum limit of 15 notes.");
            return;
        }

        if (selectedUploads.length === 0) {
            alert("Please select at least one upload.");
            return;
        }

        if(!canUse) {
            if(!window.confirm("It is highly recommended to have a personal summary before you generate notes. Would you still like to continue?")) {
                return;
            }
        }

        if(!newNoteName || newNoteName.trim() === "") {
            alert("Please enter a note name.");
            return;
        }

        if (!userId) return;

        // 2. Read the user's document for required info
        if (!userData.studyPreferences || userData.studyPreferences.trim() === "") {
            alert("No study preferences found");
            return;
        }

        // 3. Read the uploads so we can pass along the content for AI generation
        const uploadsDocRef = doc(db, "uploads", userId);
        const uploadsDocSnap = await getDoc(uploadsDocRef);
        if (!uploadsDocSnap.exists()) {
            alert("No uploads found");
            return;
        }
        const contextMessages = uploadsDocSnap.data();

        // Build content from uploads – add a prefix based on type
        const contentArray = Object.values(contextMessages).map((item) => {
            let prefix = "";
            if (item.type === "Text") {
                prefix = "The following content is from a text: ";
            } else if (item.type === "PDF") {
                prefix = "The following content is from a PDF: ";
            }
            return `${prefix}${decrypt(item.content)}`;
        });
        const uploadsContent = contentArray.map((content) => ({
            role: "system",
            content: content,
        }));

        // 4. Prepare additional context for the AI
        const name = decrypt(userData.name);
        const noteNamePrompt = {
            role: "system",
            content: `For context, the name of the notes is: ${newNoteName} and the user's name is: ${name ?? "not provided"}`,
        };
        const userSummaryPrompt = {
            role: "user",
            content: `For context, the user summary from a tutor is: ${decrypt(userData.personalSummary ?? "none for now")}, and the user's study preferences are: ${decrypt(userData.studyPreferences)}`,
        };

        const messages = [...uploadsContent, noteNamePrompt, userSummaryPrompt];
        console.log(messages);

        // 5. Create a note entry in Firestore with status "creating" (pending)
        const noteKey = `note_${Date.now()}`;
        const notesRef = doc(db, "notes", userId);
        await updateDoc(notesRef, {
            [noteKey]: {
                name: encrypt(newNoteName),
                status: "creating",
                uploads: selectedUploads,
                content: "Creating notes, please wait...",
            },
        });

        console.log(messages);

        setShowCreateModal(false);
        setShowGeneratingModal(true);

        // 6. Call the backend to generate the note content
        try {
            const response = await fetch(
                `${process.env.REACT_APP_BACKEND_URL_LEARNIFY}/api/notes`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ history: messages }),
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch summary from the AI.");
            }

            const { notes: generatedContent } = await response.json();

            // 7. Now deduct the note count (only on successful generation).
            // Using a transaction to ensure the update is atomic.
            await runTransaction(db, async (transaction) => {
                const userDoc = await transaction.get(userDocRef);
                const currentData = userDoc.data();
                if (isSubscribed) {
                    transaction.update(userDocRef, {
                        dailyNotes: currentData.dailyNotes - 1,
                    });
                } else {
                    transaction.update(userDocRef, {
                        initNotes: currentData.initNotes - 1,
                    });
                }
            });

            // 8. Update the note with the AI-generated content and mark as "viewed"
            await updateDoc(notesRef, {
                [noteKey]: {
                    name: encrypt(newNoteName),
                    uploads: selectedUploads,
                    content: encrypt(generatedContent),
                    status: "viewed",
                },
            });
        } catch (error) {
            console.error("Error in handleCreateNote:", error);
            alert("Failed to generate notes; please try again in a bit.");

            await updateDoc(notesRef, {
                [noteKey]: deleteField(),
            });
        }

        setNewNoteName("");
        setSelectedUploads([]);
        setShowCreateModal(false);
    };

    const handleDeleteNote = async (noteKey) => {
        if (!userId) return;

        const notesRef = doc(db, "notes", userId);
        await updateDoc(notesRef, {
            [noteKey]: deleteField(),
        });

        setCurrentViewNote(null); // Go back to the main screen
    };

    const handleEditNote = async () => {
        if (!userId || !editNoteName || !currentEditNote) return;

        const notesRef = doc(db, "notes", userId);
        await updateDoc(notesRef, {
            [currentEditNote.key]: {
                ...currentEditNote,
                name: encrypt(editNoteName),
            },
        });

        setShowEditModal(false);
        setEditNoteName("");
        setCurrentEditNote(null);
    };

    const checkPersonalSummary = async () => {
        const userDocRef = doc(db, 'users', userId);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.data().personalSummary) {
            setCanUse(true);
        } else {
            setCanUse(false);
        }
    }

    if (currentViewNote) {
        const sanitizedContent = preprocessContent(decrypt(currentViewNote.content));

        return (
            <div className="p-6 bg-gray-900 text-white flex flex-col h-full">
                <div className="flex justify-between items-center">
                    <button
                        onClick={() => setCurrentViewNote(null)}
                        className="text-white p-2 rounded-full flex items-center"
                    >
                        <ArrowLeft className="w-7 h-7" /> {/* Icon with optional margin */}
                    </button>
                    <button
                        onClick={() => {
                            if (window.confirm("Are you sure you want to delete this note?")) {
                                handleDeleteNote(currentViewNote.key);
                            }
                        }}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
                    >
                        Delete
                    </button>
                </div>
                <div className="notes-container">
                    <div
                        className="notes-scrollable notes-content"
                        style={{
                            backgroundColor: "transparent",
                            maxHeight: "calc(100vh - 200px)",
                            overflowY: "auto",
                            overflowX: "hidden",
                            wordWrap: "break-word",
                            whiteSpace: "normal",
                            wordBreak: "break-word",
                        }}
                        dangerouslySetInnerHTML={{
                            __html: marked(sanitizedContent.trim()).trim(),
                        }}
                    ></div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative p-6 bg-gray-900 text-white flex flex-col h-full">
            {showGeneratingModal && (
                <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-lg w-full sm:w-1/2 sm:w-1/3 p-6 text-center">
                        <h2 className="text-[28px] font-semibold text-white mb-4">
                            Generating Notes!
                        </h2>
                        <p className="text-white text-[20px] mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            Your notes are being generated! This may take a few minutes at best. You can use other parts of Learnify, but <strong>please don't refresh the page</strong> while this happens!
                        </p>
                        {/* Close Button */}
                        <button
                            onClick={() => setShowGeneratingModal(false)}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}
            {showPayDepleteModal && (
                <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-lg w-full sm:w-1/2 sm:w-1/3 p-6 text-center">
                        <h2 className="text-[28px] font-semibold text-white mb-4">
                            Oops!
                        </h2>
                        <p className="text-white text-[20px] mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            You're out of daily note generations! Check back tomorrow for more.
                        </p>
                        {/* Close Button */}
                        <button
                            onClick={() => setShowPayDepleteModal(false)}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}
            {showFreeDepleteModal && (
                <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-lg w-full sm:w-1/2 sm:w-1/3 p-6 text-center">
                        <h2 className="text-[28px] font-semibold text-white mb-4">
                            Oops!
                        </h2>
                        <p className="text-white text-[20px] mb-6 hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            You already used your free note generation! <br></br>If you want to generate more notes, you can subscribe for 5 daily note generations!
                        </p>
                        {/* Close Button */}
                        <button
                            onClick={() => setShowFreeDepleteModal(false)}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}
            <h1 className="text-2xl font-semibold mb-4">Notes</h1>

            {/* Desktop: Original 3-column grid, Mobile: Stack layout */}
            <div className="sm:grid sm:grid-cols-3 sm:gap-4">
                {/* Plus button - Full width on mobile, normal grid item on desktop */}
                <button
                    onClick={hasUploads ? () => setShowCreateModal(true) : null}
                    className={`p-4 rounded shadow text-white flex items-center justify-center transition-all relative w-full mb-4 sm:w-auto sm:mb-0
                    ${hasUploads ? "bg-blue-600 hover:bg-blue-700 cursor-pointer" : "bg-gray-400 cursor-not-allowed"}`}
                    disabled={!hasUploads}
                >
                    <span className="text-4xl font-bold">+</span>
                    {!hasUploads && (
                        <span className="tooltip absolute left-1/2 transform -translate-x-1/2 bottom-full mb-2 p-1 text-xs text-white bg-black rounded">
                            You need at least one upload to generate notes.
                        </span>
                    )}
                </button>

                {/* Notes - Original grid on desktop, stack on mobile */}
                {notes.slice(0, 15).map((note) => (
                    <div key={note.key} className="p-4 bg-gray-800 rounded shadow mb-4 sm:mb-0">
                        <h2 className="font-bold mb-2 truncate whitespace-nowrap overflow-hidden text-ellipsis">{decrypt(note.name)}</h2>
                        {note.status === "creating" ? (
                            <span className="text-purple-600">Creating...</span>
                        ) : (
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => setCurrentViewNote(note)}
                                    className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded w-full sm:w-auto transition-all duration-[80ms]"
                                >
                                    View
                                </button>
                                <button
                                    onClick={() => {
                                        setCurrentEditNote(note);
                                        setEditNoteName(decrypt(note.name));
                                        setShowEditModal(true);
                                    }}
                                    className="flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded w-full sm:w-auto transition-all duration-[80ms]"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {showCreateModal && (
                <div className="absolute inset-0 bg-gray-800 bg-opacity-90 flex justify-center items-center p-4">
                    <div className="bg-gray-700 p-6 rounded-lg shadow-lg w-full sm:w-2/3 md:w-1/2 lg:w-1/3 max-h-[90vh] text-white flex flex-col">
                        <h2 className="text-xl font-bold mb-4">Create Note</h2>
                        <input
                            type="text"
                            value={newNoteName}
                            onChange={(e) => setNewNoteName(e.target.value)}
                            placeholder="Note Name"
                            className="w-full mb-4 p-3 rounded bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <h3 className="mb-2 font-semibold">Select Uploads:</h3>
                        <div
                            className="overflow-y-auto mb-4 max-h-[calc(4*3rem)]"
                            style={{
                                scrollbarWidth: 'thin',
                                scrollbarColor: '#6B7280 transparent'
                            }}
                        >
                            {uploads.length === 0 ? (
                                <p className="text-gray-400 text-center py-2">No uploads available</p>
                            ) : (
                                uploads.map((upload) => {
                                    const isSelected = selectedUploads.includes(upload.key);
                                    return (
                                        <div
                                            key={upload.key}
                                            onClick={() => {
                                                setSelectedUploads((prev) =>
                                                    prev.includes(upload.key)
                                                        ? prev.filter((key) => key !== upload.key)
                                                        : [...prev, upload.key]
                                                );
                                            }}
                                            className={`py-2 pl-2 mb-1 rounded cursor-pointer transition-all flex items-center ${isSelected
                                                ? 'bg-purple-600 text-white'
                                                : 'hover:bg-gray-600 text-gray-200'
                                                }`}
                                        >
                                            <div className={`w-5 h-5 ml-0 mr-3 rounded-sm flex items-center justify-center ${isSelected ? 'bg-white' : 'border border-gray-400'
                                                }`}>
                                                {isSelected && (
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-600" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                )}
                                            </div>
                                            <span className="truncate w-[30ch] md:w-[50ch]">{decrypt(upload.name)}</span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                        <style jsx>{`
                            div::-webkit-scrollbar {
                                width: 6px;
                            }
                            div::-webkit-scrollbar-track {
                                background: transparent;
                            }
                            div::-webkit-scrollbar-thumb {
                                background-color: #6B7280;
                                border-radius: 20px;
                            }
                        `}</style>
                        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-2">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-500 transition-all w-full sm:w-auto order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateNote}
                                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition-all w-full sm:w-auto order-1 sm:order-2"
                                disabled={selectedUploads.length === 0 || !newNoteName}
                            >
                                Create Note
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showEditModal && (
                <div className="absolute inset-0 bg-gray-800 bg-opacity-90 flex justify-center items-center p-4">
                    <div className="bg-gray-700 p-6 rounded-lg shadow-lg w-full sm:w-2/3 md:w-1/2 lg:w-1/3 text-white flex flex-col">
                        <h2 className="text-xl font-bold mb-4">Edit Note Name</h2>
                        <input
                            type="text"
                            value={editNoteName}
                            onChange={(e) => setEditNoteName(e.target.value)}
                            placeholder="Note Name"
                            className="w-full mb-4 p-3 rounded bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-2">
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditNoteName("");
                                    setCurrentEditNote(null);
                                }}
                                className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-500 transition-all duration-[80ms] w-full sm:w-auto order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleEditNote}
                                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition-all duration-[80ms] w-full sm:w-auto order-1 sm:order-2"
                                disabled={!editNoteName}
                            >
                                Update
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* {!canUse && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
                    <div className="bg-gray-800 rounded-lg shadow-lg w-full sm:w-2/3 p-8 text-center">
                        <h2 className="text-[32px] font-semibold text-white mb-4">
                            Whoops!
                        </h2>
                        <p className="text-white text-[24px] hyphens-auto" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            You need to generate a personal summary in <strong>Learnify Chat</strong> before you can use <strong>Notes</strong>.
                        </p>
                    </div>
                </div>
            )} */}
        </div>
    );
};

export default NotesPage;