import React, { useState } from 'react';

const ContextModal = ({ show, onClose, onSave }) => {
  const [contextText, setContextText] = useState('');

  if (!show) return null; // Render nothing if modal is closed

  const countWords = (text) => {
    return text.trim().split(/\s+/).filter(Boolean).length; // Split by whitespace and filter out empty strings
  };

  const wordCount = countWords(contextText);
  const maxWords = 1000;

  const handleSave = () => {
    if (wordCount > maxWords) {
      alert(`You have exceeded the word limit of ${maxWords} words. Please shorten your context.`);
      return;
    }
    onSave(contextText);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-3/4 max-w-lg">
        <h2 className="text-xl font-semibold mb-4 text-white">
          Add Context for Learnify
        </h2>
        <textarea
          value={contextText}
          onChange={(e) => setContextText(e.target.value)}
          placeholder="This can be your notes, source text, or any other information."
          className="w-full h-48 border border-gray-700 rounded p-2 resize-none bg-gray-900 text-white focus:outline-none focus:border-blue-500"
        />
        <p className="text-right text-sm text-gray-400">
          {wordCount}/{maxWords} words
        </p>
        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition-all"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContextModal;
