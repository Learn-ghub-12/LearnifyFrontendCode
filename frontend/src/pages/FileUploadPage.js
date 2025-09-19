import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, setDoc, updateDoc, getDoc, deleteDoc, deleteField } from "firebase/firestore";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import '../App.css';
import { encrypt, decrypt } from "../components/CryptUtils";
import { Trash, Edit } from "lucide-react";
import { useNavigate } from "react-router-dom";

const FileUploadPage = () => {
    const user = auth.currentUser;
    const navigate = useNavigate();
    const [firstTime, setFirstTime] = useState(false);
    const [uploads, setUploads] = useState([]);
    const [textInput, setTextInput] = useState("");
    const [showTextInputModal, setShowTextInputModal] = useState(false);
    const [showTextEditModal, setShowTextEditModal] = useState(false);
    const [usedWords, setUsedWords] = useState(0);
    const [usedPDFStorage, setUsedPDFStorage] = useState(0);
    const [textTitle, setTextTitle] = useState("");
    const [name, setName] = useState("");
    const [isPaid, setIsPaid] = useState(0);
    const [upload, setUpload] = useState();

    const [MAX_TEXT_WORDS, setMAX_TEXT_WORDS] = useState(650);
    const [MAX_PDF_STORAGE, setMAX_PDF_STORAGE] = useState(2048 * 2048);

    const userId = user?.uid;

    const initializeUserDocument = async () => {
        if (!userId) return;
        const docRef = doc(db, "uploads", userId);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) {
            await setDoc(docRef, {}, { merge: true });
        }
    };

    const updateProgressBars = async () => {
        const docRef = doc(db, "uploads", userId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            const uploads = Object.entries(data).map(([key, value]) => ({
                key,
                ...value,
            }));
            setUploads(uploads);

            const totalWords = uploads
                .filter((item) => item.type === "Text")
                .reduce((acc, item) => acc + item.size, 0);
            const totalPDFSize = uploads
                .filter((item) => item.type === "PDF")
                .reduce((acc, item) => acc + item.size, 0);

            setUsedWords(totalWords);
            setUsedPDFStorage(totalPDFSize);
        }
    }

    const checkSubscriptionStatus = async () => {
        if (!userId) return;
        const docRef = doc(db, "users", userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const data = docSnap.data();
            const isPaid = data.isPaid == 1;

            // Set subscription details
            setIsPaid(isPaid);
            setMAX_TEXT_WORDS(isPaid ? 3000 : 650);
            setMAX_PDF_STORAGE(isPaid ? 10 * 1024 * 1024 : 2048 * 2048);
            setFirstTime(data.onboardingProcess && data.onboardingProcess === 1);

            // Fetch uploads data if the user is free
            if (!isPaid) {
                const docRef = doc(db, "uploads", userId);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    const uploads = Object.entries(data).map(([key, value]) => ({
                        key,
                        ...value,
                    }));
                    setUploads(uploads);

                    // Calculate total word count and PDF size
                    const totalWords = uploads
                        .filter((item) => item.type === "Text")
                        .reduce((acc, item) => acc + item.size, 0);
                    const totalPDFSize = uploads
                        .filter((item) => item.type === "PDF")
                        .reduce((acc, item) => acc + item.size, 0);

                    setUsedWords(totalWords);
                    setUsedPDFStorage(totalPDFSize);

                    // Check if the user has exceeded limits
                    if (totalWords > 650 || totalPDFSize > 2048 * 2048) {
                        alert("Your uploads will be adjusted to meet the free plan limits.");
                    }
                    if (totalWords > 650) {
                        await deleteExcessData(uploads, "Text", totalWords, 650, "words");
                        updateProgressBars();
                    }

                    if (totalPDFSize > 2048 * 2048) {
                        await deleteExcessData(uploads, "PDF", totalPDFSize, 2048 * 2048, "PDF storage");
                        updateProgressBars();
                    }
                }
            }
        }
    };

    // Function to delete excess data
    const deleteExcessData = async (uploads, type, totalSize, limit, storageType) => {
        const excessData = uploads
            .filter((item) => item.type === type)
            .sort((a, b) => b.size - a.size);  // Sort descending by size

        let currentSize = totalSize;
        let index = 0;

        // Delete data until the size is within limits
        while (currentSize > limit && index < excessData.length) {
            const itemToDelete = excessData[index];

            // Construct the correct document reference for the user's upload document
            const itemDocRef = doc(db, "uploads", userId);

            // Delete the specific field representing the note (using uploadKey)
            await updateDoc(itemDocRef, {
                [itemToDelete.key]: deleteField(), // This deletes the field (text or pdf) inside the userId document
            });

            // Update local state by removing the item
            setUploads((prevUploads) =>
                prevUploads.filter((upload) => upload.key !== itemToDelete.key)
            );

            // Adjust size and proceed
            currentSize -= itemToDelete.size;
            index++;
        }
    };

    const finishFirstTime = async () => {
        const docRef = doc(db, "users", auth.currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const userData = docSnap.data();
            await setDoc(docRef, { onboardingProcess: 2 }, { merge: true });
            setFirstTime(false);
        }
    }

    useEffect(() => {
        if (!userId) return;

        const fetchUploads = async () => {
            await initializeUserDocument();
            const docRef = doc(db, "uploads", userId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();
                const uploads = Object.entries(data).map(([key, value]) => ({
                    key,
                    ...value,
                }));
                setUploads(uploads);

                const totalWords = uploads
                    .filter((item) => item.type === "Text")
                    .reduce((acc, item) => acc + item.size, 0);
                const totalPDFSize = uploads
                    .filter((item) => item.type === "PDF")
                    .reduce((acc, item) => acc + item.size, 0);

                setUsedWords(totalWords);
                setUsedPDFStorage(totalPDFSize);
            }

            const userDocRef = doc(db, "users", userId);
            const userDocSnap = await getDoc(userDocRef);
            if (userDocSnap.exists()) {
                const data = userDocSnap.data();
                setName(data.name.split(" ")[0]);
            }
        };

        fetchUploads();
        checkSubscriptionStatus();
    }, [userId]);

    const handleTextUpload = async () => {
        if (!userId || !textInput) return;

        if (!textTitle) {
            alert("Please enter a title for your text.");
            return;
        }

        const wordCount = textInput.trim().split(/\s+/).length;
        if (usedWords + wordCount > MAX_TEXT_WORDS) {
            alert("Exceeds maximum word limit!");
            return;
        }

        const uploadKey = `text_${Date.now()}`;
        const docRef = doc(db, "uploads", userId);

        await initializeUserDocument();
        await updateDoc(docRef, {
            [uploadKey]: {
                name: encrypt(textTitle),
                type: "Text",
                content: encrypt(textInput),
                size: wordCount,
            },
        });

        setShowTextInputModal(false);
        setTextInput("");
        setTextTitle("");
        setUploads((prev) => [
            ...prev,
            { key: uploadKey, name: encrypt(textTitle), content: encrypt(textInput), type: "Text", size: wordCount },
        ]);
        setUsedWords((prev) => prev + wordCount);
    };

    const handleTextEdit = async () => {
        if (!userId || !textInput) return;

        if (!textTitle) {
            alert("Please enter a title for your text.");
            return;
        }

        const wordCount = textInput.trim().split(/\s+/).length;
        if (usedWords + wordCount - upload.size > MAX_TEXT_WORDS) {
            alert("Exceeds maximum word limit!");
            return;
        }

        const uploadKey = upload.key;
        const docRef = doc(db, "uploads", userId);

        await initializeUserDocument();
        await updateDoc(docRef, {
            [uploadKey]: {
                name: encrypt(textTitle),
                type: "Text",
                content: encrypt(textInput),
                size: wordCount,
            },
        });

        setShowTextEditModal(false);
        setTextInput("");
        setTextTitle("");

        const oldWordCount = upload.size;

        setUploads((prev) =>
            prev.map((item) =>
                item.key === uploadKey
                    ? { ...item, name: encrypt(textTitle), content: encrypt(textInput), size: wordCount }
                    : item
            )
        );
        setUsedWords((prev) => prev - oldWordCount + wordCount);
    };


    const handlePDFUpload = async (event) => {
        if (!userId || !event.target.files.length) return;

        const file = event.target.files[0];
        const fileReader = new FileReader();
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        fileReader.onload = async (e) => {
            const typedArray = new Uint8Array(e.target.result);
            const pdfDoc = await pdfjsLib.getDocument(typedArray).promise;

            let fullText = "";
            for (let i = 1; i <= pdfDoc.numPages; i++) {
                const page = await pdfDoc.getPage(i);
                const textContent = await page.getTextContent();
                fullText += textContent.items.map((item) => item.str).join(" ") + "\n";
            }

            const pdfSize = file.size;
            if (usedPDFStorage + pdfSize > MAX_PDF_STORAGE) {
                alert("Exceeds maximum PDF storage limit!");
                return;
            }

            const uploadKey = `pdf_${Date.now()}`;
            const docRef = doc(db, "uploads", userId);

            await initializeUserDocument();
            await updateDoc(docRef, {
                [uploadKey]: {
                    name: encrypt(file.name),
                    type: "PDF",
                    content: encrypt(fullText),
                    size: pdfSize,
                },
            });

            setUploads((prev) => [
                ...prev,
                { key: uploadKey, name: encrypt(file.name), content: encrypt(fullText), type: "PDF", size: pdfSize },
            ]);
            setUsedPDFStorage((prev) => prev + pdfSize);
        };

        fileReader.readAsArrayBuffer(file);
    };

    const handleDelete = async (upload) => {
        if (!userId) return;

        const docRef = doc(db, "uploads", userId);
        await updateDoc(docRef, {
            [upload.key]: deleteField(),
        });

        setUploads((prev) => prev.filter((item) => item.key !== upload.key));
        if (upload.type === "Text") {
            setUsedWords((prev) => prev - upload.size);
        } else if (upload.type === "PDF") {
            setUsedPDFStorage((prev) => prev - upload.size);
        }
    };

    return (
        <div className="p-6 bg-gray-900 text-white flex flex-col h-full relative">
            {firstTime && name && (
                <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg shadow-lg w-1/2 sm:w-1/3 p-6 text-center">
                        <h2 className="text-[28px] font-semibold text-white mb-4">
                            Hey, {decrypt(name).split(" ")[0]}!
                        </h2>
                        <p className="text-white text-[20px] mb-6" style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            Here, you can upload source text or PDF files for the topics you want to learn more about.
                        </p>
                        {/* Close Button */}
                        <button
                            onClick={() => finishFirstTime()}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}

            <h1 className="text-2xl font-semibold mb-4">Context Upload</h1>

            <div className="flex flex-wrap gap-4 mb-6">
                <button
                    onClick={() => setShowTextInputModal(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded flex-1 md:flex-none md:w-fit"
                >
                    Upload Text
                </button>
                <label className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded cursor-pointer flex-1 md:flex-none md:w-fit text-center">
                    Upload PDF
                    <input type="file" accept="application/pdf" onChange={handlePDFUpload} hidden />
                </label>
                <button
                    onClick={() => navigate("/notes", {
                        state: { showCreateModal: true },
                    })}
                    className={`relative ${uploads.length === 0 ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"} text-white px-4 py-2 rounded flex-1 md:flex-none md:w-fit`}
                    disabled={uploads.length === 0}
                >
                    <span>Generate Notes</span>
                    {uploads.length === 0 && (
                        <span className="tooltip min-w-[150px] absolute left-1/2 transform -translate-x-1/2 top-full mt-2 p-1 text-xs text-white bg-black rounded">
                            You need at least one upload to generate notes.
                        </span>
                    )}
                </button>
            </div>


            {/* Scrollable Container */}
            <div className="flex-grow min-h-0 overflow-y-auto pr-2 custom-scrollbar">
                <div className="pr-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
                    {uploads.length === 0 && (
                        <div className="flex items-center justify-center h-full">
                            <h1 className="text-3xl text-gray-400 text-center">No uploads yet</h1>
                        </div>
                    )}

                    {uploads.map((upload) => (
                        <div
                            key={upload.key}
                            className="p-3 bg-gray-800 rounded-xl shadow flex justify-between items-center text-white mb-2 h-20"
                        >
                            {/* Name, Preview, and Actions */}
                            <div className="flex items-center gap-3 w-full min-w-0">
                                {/* File Name */}
                                <h3 className="font-bold whitespace-nowrap mt-3 ml-2 max-w-[75%] truncate overflow-hidden text-ellipsis">
                                    {decrypt(upload.name).endsWith('.pdf') && <span className="text-purple-400">PDF </span>}
                                    {upload.name ? decrypt(upload.name).replace(/\.pdf$/, '') : '...'}:
                                </h3>

                                {/* Preview Text (Truncated) */}
                                <p className="text-gray-400 text-2xl truncate flex-1 overflow-hidden mt-3">
                                    {upload.content ? decrypt(upload.content) : '...'}
                                </p>

                                {/* Edit Button (If Text File) */}
                                {upload.type === "Text" && (
                                    <button
                                        onClick={() => {
                                            setTextTitle(decrypt(upload.name));
                                            setTextInput(decrypt(upload.content));
                                            setUpload(upload);
                                            setShowTextEditModal(true);
                                        }}
                                        className="text-blue-400 hover:text-white transition duration-100"
                                    >
                                        <Edit className="w-6 h-6" />
                                    </button>
                                )}

                                {/* Delete Button */}
                                <button
                                    onClick={() => {
                                        if (window.confirm(`Are you sure you want to delete ${decrypt(upload.name).replace(/\.pdf$/, '')}?`)) {
                                            handleDelete(upload)
                                        }
                                    }}
                                    className="p-2 flex items-center justify-center"
                                >
                                    <Trash className="w-6 h-6 text-red-500 transition duration-100 hover:text-white" />
                                </button>
                            </div>
                        </div>
                    ))}
                    { }
                </div>
            </div>

            <div className="mt-6 flex space-x-6">
                {[
                    {
                        value: usedWords,
                        max: MAX_TEXT_WORDS,
                        color: "bg-purple-600",
                        label: "Words",
                    },
                    {
                        value: usedPDFStorage,
                        max: MAX_PDF_STORAGE,
                        color: "bg-purple-400",
                        label: "MB PDF",
                        isMB: true,
                    },
                ].map(({ value, max, color, label, isMB }, index) => {
                    const percentage = (value / max) * 100;
                    return (
                        <div key={index} className="flex-1">
                            <div className="h-6 w-full bg-gray-700 rounded-full mt-2 overflow-hidden">
                                <div
                                    className={`${color} h-6 transition-all`}
                                    style={{
                                        width: value > 0 ? `${percentage}%` : "0%",
                                        borderRadius: percentage < 5 ? "6px" : "9999px",
                                    }}
                                ></div>
                            </div>
                            <div className="text-left text-gray-400 text-sm mt-2">
                                <span>
                                    {isMB
                                        ? `${value === 0 ? 0 : (value / 1048576).toFixed(2)}/${max / 1048576}`
                                        : `${value}/${max}`}{" "}
                                    {label}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>


            {showTextInputModal && (
                <div className="absolute inset-0 bg-gray-800 bg-opacity-90 flex justify-center items-center">
                    <div className="bg-gray-700 p-6 rounded shadow-lg w-2/3 h-2/3 text-white flex flex-col">
                        <h2 className="text-xl font-bold mb-4">Enter Text</h2>
                        {/* Title Field */}
                        <input
                            value={textTitle}
                            onChange={(e) => setTextTitle(e.target.value)}
                            className="w-full p-2 mb-4 bg-black text-white placeholder-gray-400"
                            placeholder="Enter a title for your text"
                        />
                        {/* Textarea for Text Input */}
                        <textarea
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            className="w-full p-2 rounded bg-black text-white placeholder-gray-400 flex-grow min-h-[100px]"
                            placeholder="This can be your notes, source text, or any other information."
                        />
                        {/* Word Count */}
                        <div className="text-right text-gray mt-2 text-sm">
                            Word Count: {textInput.trim().split(/\s+/).length}/{MAX_TEXT_WORDS - usedWords}
                        </div>
                        {/* Buttons */}
                        <div className="flex justify-end gap-4 mt-4">
                            <button
                                onClick={() => setShowTextInputModal(false)}
                                className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-500 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleTextUpload}
                                className="bg-purpleAccent text-white px-4 py-2 rounded hover:bg-purple-600 transition-all disabled:opacity-50"
                            >
                                Upload
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showTextEditModal && (
                <div className="absolute inset-0 bg-gray-800 bg-opacity-90 flex justify-center items-center">
                    <div className="bg-gray-700 p-6 rounded shadow-lg w-2/3 h-2/3 text-white flex flex-col">
                        <h2 className="text-xl font-bold mb-4">Edit Upload</h2>
                        {/* Title Field */}
                        <input
                            value={textTitle}
                            onChange={(e) => setTextTitle(e.target.value)}
                            className="w-full p-2 mb-4 bg-black text-white placeholder-gray-400"
                            placeholder="Enter a title for your text"
                        />
                        {/* Textarea for Text Input */}
                        <textarea
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            className="w-full p-2 rounded bg-black text-white placeholder-gray-400 flex-grow min-h-[100px]"
                            placeholder="This can be your notes, source text, or any other information."
                        />
                        {/* Word Count */}
                        <div className="text-right text-gray mt-2 text-sm">
                            Word Count: {textInput.trim().split(/\s+/).length}/{MAX_TEXT_WORDS - usedWords + upload.size}
                        </div>
                        {/* Buttons */}
                        <div className="flex justify-end gap-4 mt-4">
                            <button
                                onClick={() => { setShowTextEditModal(false); setTextTitle(''); setTextInput('') }}
                                className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-500 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleTextEdit}
                                className="bg-purpleAccent text-white px-4 py-2 rounded hover:bg-purple-600 transition-all disabled:opacity-50"
                            >
                                Update
                            </button>
                        </div>
                    </div>
                </div>

            )}
        </div>
    );
};

export default FileUploadPage;