import '../App.css';
import { marked } from 'marked';
import { renderToString } from 'katex';
import 'katex/dist/katex.min.css'; // Import KaTeX CSS

const MessageBubble = ({ content, role }) => {
  if (!content || typeof content !== 'string') {
    return null; // Prevent rendering if message is invalid
  }

  const bubbleClass = role === 'user' ? 'message-bubble--user' : 'message-bubble--chatgpt';

  // Preprocess content: parse Markdown and render LaTeX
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

  const sanitizedContent = preprocessContent(content);

  return (
    <div
      className={`message-bubble ${bubbleClass}`}
      style={{
        backgroundColor: role === 'user' ? '#5A2A7F' : '#4A4A4A',
        borderRadius: '20px',
        padding: '15px',
        color: 'white',
        maxWidth: '70%',
        alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
        margin: '10px 0',
      }}
    >
      <div
        className="message-text"
        style={{
          margin: 0,
          fontSize: '16px !important',
          lineHeight: '1.5',
          whiteSpace: 'pre-wrap',
        }}
        
        dangerouslySetInnerHTML={{
          __html: marked(sanitizedContent.trim()).trim(),
        }}

      ></div>
    </div>
  );
};

export default MessageBubble;