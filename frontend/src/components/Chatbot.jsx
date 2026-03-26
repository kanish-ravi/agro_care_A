import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ReactMarkdown from "react-markdown";
import { useAuth } from "@/contexts/AuthContext";
import { apiPost } from "@/lib/api";
import chatbotIcon from "@/assets/Chat Icon.png";

const CHAT_API_URL = "/api/ai/chatbot";

const Chatbot = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "👋 Hello! I'm **AgroBot**, your AI farming assistant. Please tell your queries." },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const handleOpen = () => {
      setOpen(true);
      // Ensure greeting is present; no need to duplicate
      if (messages.length === 0) {
        setMessages([
          { role: "assistant", content: "👋 Hello! I'm **AgroBot**, your AI farming assistant. Please tell your queries." },
        ]);
      }
    };
    window.addEventListener("agrocare:open-chatbot", handleOpen);
    return () => window.removeEventListener("agrocare:open-chatbot", handleOpen);
  }, [messages.length]);

  const send = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = { role: "user", content: input.trim() };
    const allMsgs = [...messages, userMsg];
    setMessages(allMsgs);
    setInput("");
    setIsLoading(true);

    try {
      const userLocation = user?.location?.name || `${user?.location?.city || ""}, ${user?.location?.state || ""}`;
      const data = await apiPost(CHAT_API_URL, {
        messages: allMsgs.map((m) => ({ role: m.role, content: m.content })),
        userLocation,
      });

      const reply = data.reply || "Sorry, I could not generate a response right now.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Sorry, I encountered an error: ${e?.message || "Unknown error"}` },
      ]);
    }
    setIsLoading(false);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full shadow-green flex items-center justify-center hover:scale-110 transition-transform overflow-hidden bg-gradient-to-br from-emerald-600 via-green-600 to-amber-400"
          >
            <img
              src={chatbotIcon}
              alt="Chatbot icon"
              className="w-6 h-6 object-contain filter brightness-110 contrast-125"
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-80 h-96 md:w-96 md:h-[500px] bg-card border border-border rounded-2xl shadow-xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={chatbotIcon} alt="Chatbot icon" className="w-5 h-5 object-contain filter brightness-110 contrast-125" />
                <div>
                  <h4 className="font-semibold text-sm">AgroBot</h4>
                  <p className="text-xs opacity-80">AI Farming Assistant</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="hover:bg-primary-foreground/10 rounded-full p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <img src={chatbotIcon} alt="Chatbot icon" className="w-4 h-4 object-contain filter brightness-110 contrast-125" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none [&_p]:m-0 [&_ul]:m-0 [&_ol]:m-0">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-accent-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <div className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <img src={chatbotIcon} alt="Chatbot icon" className="w-4 h-4 object-contain filter brightness-110 contrast-125" />
                  </div>
                  <div className="bg-secondary px-3 py-2 rounded-xl">
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border">
              <form
                onSubmit={(e) => { e.preventDefault(); send(); }}
                className="flex gap-2"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about farming..."
                  className="flex-1 h-9 text-sm"
                  disabled={isLoading}
                />
                <Button type="submit" size="icon" className="h-9 w-9" disabled={isLoading || !input.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
