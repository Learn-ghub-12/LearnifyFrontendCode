import axios from 'axios';

const API_URL = 'http://localhost:5000'; // REPLACE ON PROD!!!

/**
 * Sends the chat history to the backend to get a response from OpenAI.
 * @param {Array} history - Array of messages (e.g., [{ role: 'user', content: 'Hello' }]).
 * @returns {Promise<Object>} - The new message from OpenAI.
 */
export const getOpenAIResponse = async (history) => {
  try {
    const response = await axios.post(`${API_URL}/api/chat`, { history });
    return response.data; // Expecting the backend to return { role: 'assistant', content: '...' }
  } catch (error) {
    console.error('Error fetching response from OpenAI:', error);
    throw new Error('Failed to get response from OpenAI.');
  }
};
