import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Sparkles, Loader2 } from "lucide-react";

const QUICK_PROMPTS = [
  "3-day trip budget plan?",
  "Smart packing checklist",
  "How to split trip expenses?",
];

// Pan-India smart fallback generator so any user from any city gets a helpful reply
function getSmartFallbackReply(question) {
  const q = question.toLowerCase();

  if (q.includes("hi") || q.includes("hello") || q.includes("hey") || q.includes("hii")) {
    return "👋 Hey traveler! Tell me your starting city, destination, or number of days — I'll help you plan the itinerary, packing list, and per-person squad budget!";
  }
  if (
    q.includes("manali") ||
    q.includes("shimla") ||
    q.includes("himachal") ||
    q.includes("kangra") ||
    q.includes("kasol")
  ) {
    return "🏔️ Hill Station Trip Plan:\n• Ideal Duration: 3–4 Days\n• Est. Budget (Squad Split): ₹4,500 – ₹7,000/person\n• Must-Pack: Warm jacket, power bank, valid ID, and comfortable shoes.\n• Tip: Split a local cab with 4 squad members to cut travel costs by 60%!";
  }
  if (q.includes("spiti") || q.includes("ladakh") || q.includes("leh")) {
    return "❄️ High-Altitude Expedition Checklist:\n• Acclimatize on Day 1 & stay hydrated.\n• Carry thermal layers, sunglasses, sunscreen, and basic altitude meds.\n• Est. Squad Budget: ₹12,000 – ₹18,000 for 6–7 days.";
  }
  if (q.includes("goa") || q.includes("gokarna") || q.includes("beach")) {
    return "🏖️ Coastal Squad Escape:\n• Ideal Duration: 3–4 Days\n• Est. Budget (Squad Split): ₹5,000 – ₹8,500/person\n• Tip: Renting scooters or a self-drive car together saves big on local commute!";
  }
  if (q.includes("pack") || q.includes("list")) {
    return "🎒 Smart SafarSquad Packing List:\n1. Government ID & digital tickets\n2. Weather-appropriate layers + light jacket\n3. Power bank & charging cables\n4. Basic first-aid & personal meds\n5. Reusable water bottle & travel snacks";
  }
  if (q.includes("split") || q.includes("budget") || q.includes("expense") || q.includes("cost")) {
    return "💰 Smart Squad Budget Breakdown (3-Day Trip):\n• Shared Stay / Homestay: ~₹1,500 – ₹2,500/person\n• Shared Cab / Fuel Split: ~₹1,200 – ₹2,000/person\n• Food & Activities: ~₹1,500 – ₹2,000/person\nPost your trip on 'Plan a Trip' to find co-travelers and split these costs!";
  }
  if (q.includes("weekend") || q.includes("near")) {
    return "🚗 Weekend Trip Ideas:\nTell me your starting city (e.g., Delhi, Mumbai, Bangalore, Jaipur, Pune) and I'll suggest the best 2–3 day roadtrips & trekking spots near you!";
  }
  return "🧭 SafarBot Assistant:\nI can help you plan itineraries, estimate per-person squad budgets, and build packing checklists for any destination across India! Type your destination or starting city to begin.";
}

export default function TravelChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! I'm SafarBot 🧭 — your AI Co-Travel Planner. Tell me your starting city or destination to get itineraries, budget splits, and packing tips!",
    },
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const sendMessage = async (customText) => {
    const query = (customText ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setInput("");
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      const systemPrompt =
        "You are SafarBot, a helpful, concise AI travel assistant inside the SafarSquad co-traveler web app. Keep answers practical, friendly, under 90 words, and focus on any Indian destination the user asks about, budget splitting, safety, and itineraries.";

      const payload = {
        contents: [{ parts: [{ text: query }] }],
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
      };

      let response;
      for (let attempt = 0; attempt < 2; attempt++) {
        response = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (response.ok) break;
        await new Promise((res) => setTimeout(res, 1000 * Math.pow(2, attempt)));
      }

      if (response && response.ok) {
        const result = await response.json();
        const replyText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (replyText) {
          setMessages((prev) => [...prev, { role: "bot", text: replyText }]);
          setLoading(false);
          return;
        }
      }

      const fallback = getSmartFallbackReply(query);
      setMessages((prev) => [...prev, { role: "bot", text: fallback }]);
    } catch {
      const fallback = getSmartFallbackReply(query);
      setMessages((prev) => [...prev, { role: "bot", text: fallback }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="safarbot-wrapper">
      {isOpen && (
        <div className="safarbot-window" role="dialog" aria-label="SafarBot AI Assistant">
          <div className="safarbot-header">
            <div className="safarbot-title">
              <Sparkles size={16} />
              <div>
                <strong>SafarBot AI</strong>
                <span>Trip & Budget Assistant</span>
              </div>
            </div>
            <button
              type="button"
              className="safarbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={18} />
            </button>
          </div>

          <div className="safarbot-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`safarbot-bubble ${msg.role === "user" ? "user" : "bot"}`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="safarbot-bubble bot safarbot-typing">
                <Loader2 size={14} className="spin-icon" />
                <span>Planning your answer...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="safarbot-chips">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="safarbot-chip"
                onClick={() => sendMessage(chip)}
                disabled={loading}
              >
                {chip}
              </button>
            ))}
          </div>

          <form className="safarbot-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Enter destination or city..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="safarbot-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open AI Travel Chatbot"
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
        <span>{isOpen ? "Close" : "Ask SafarBot"}</span>
      </button>
    </div>
  );
}