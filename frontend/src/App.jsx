import React, { useState, useRef, useEffect } from "react";
import { FaArrowDown, FaPaperPlane } from "react-icons/fa";
import { io } from "socket.io-client";
import ReactMarkdown from 'react-markdown'

const App = () => {
  // const [Socket, setSocket] = useState(null);

  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([
    { role: "bot", text: "Hi! I'm your AI assistant. How can I help you today?", time: new Date() },
  ]);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const chatContainerRef = useRef(null);

  // Auto scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [chat, isTyping]);

  // Show scroll button when user scrolls up
  const handleScroll = () => {
    const container = chatContainerRef.current;
    if (!container) return;
    setShowScrollBtn(container.scrollTop < container.scrollHeight - container.clientHeight - 100);
  };

  const scrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  };

  const socketRef = useRef(null);

  useEffect(() => {
    let socketInstance = io("http://localhost:3000");
    socketRef.current = socketInstance;

    socketInstance.on('aimessage-response', (data) => {
      setIsTyping(false);
      setChat((prev) => [
        ...prev,
        { role: "bot", text: data.response, time: new Date() }
      ])
    })
    return () => {
      socketInstance.disconnect();
    }
  }, [])

  const sendMessage = () => {
    if (!message.trim()) return;

    setChat((prev) => [
      ...prev,
      { role: "user", text: message, time: new Date() }
    ]);

    socketRef.current.emit("aimessage", message);

    setMessage("");
    setIsTyping(true);
    // setTimeout(() => {
    //   setIsTyping(false);
    //   setChat((prev) => [
    //     ...prev,
    //     { role: "bot", text: "This is a placeholder AI response.", time: new Date() },
    //   ]);
    // }, 1500);
  };


  return (
    <div className="h-screen w-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="flex flex-col w-full max-w-3xl h-full bg-black/40 backdrop-blur-lg border border-gray-700 rounded-2xl shadow-2xl overflow-hidden relative">

        {/* Chat Area */}
        <div
          className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
          ref={chatContainerRef}
          onScroll={handleScroll}
        >
          {chat.map((msg, idx) => (
            <div
              key={idx}
              className={`flex mb-2 ${msg.role === "user" ? "justify-end" : "justify-start"
                }`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-xs sm:max-w-md relative animate-fadeIn ${msg.role === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-gray-700/60 text-gray-100 rounded-bl-none"
                  }`}
              >
                <div className="prose prose-sm prose-invert max-w-none">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
                <span className="block text-[10px] text-gray-300 mt-1 text-right">
                  {msg.time.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start animate-fadeIn">
              <div className="bg-gray-700/60 text-gray-100 px-4 py-2 rounded-2xl rounded-bl-none flex items-center gap-1">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            </div>
          )}
        </div>

        {/* Scroll-to-bottom Button */}
        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-20 right-4 bg-blue-600 hover:bg-blue-700 p-2 rounded-full shadow-lg transition-all"
          >
            <FaArrowDown className="text-white" />
          </button>
        )}

        {/* Input Area */}
        <div className="p-4 bg-black/50 border-t border-gray-700 flex items-center gap-2">
          <input
            type="text"
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 bg-gray-800/70 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button
            onClick={sendMessage}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all flex items-center gap-2"
          >
            <FaPaperPlane />
          </button>
        </div>
      </div>

      {/* Custom Scrollbar + Animations + Typing Dots */}
      <style>
        {`
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background-color: rgba(156, 163, 175, 0.5);
            border-radius: 3px;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeIn {
            animation: fadeIn 0.3s ease-in-out;
          }
          @keyframes blink {
            0%, 80%, 100% { opacity: 0; }
            40% { opacity: 1; }
          }
          .typing-dot {
            width: 6px;
            height: 6px;
            background-color: white;
            border-radius: 50%;
            display: inline-block;
            animation: blink 1.4s infinite both;
          }
          .typing-dot:nth-child(2) {
            animation-delay: 0.2s;
          }
          .typing-dot:nth-child(3) {
            animation-delay: 0.4s;
          }
        `}
      </style>
    </div>
  );
}

export default App