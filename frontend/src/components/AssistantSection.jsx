import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
} from 'lucide-react';
import { INITIAL_CHAT } from '../data/assistant.js';
import {
  AI_SUGGESTIONS,
  KNOWLEDGE_ENTRIES,
  queryGlowSkinAI,
} from '../data/knowledgeBase.js';
import { api } from '../services/api.js';

export default function AssistantSection({ chat, onUpdateChat, skinProfile, products }) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [feedback, setFeedback] = useState({});
  const messagesRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTo({
        top: messagesRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [chat, isTyping]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const submitPrompt = async (rawText) => {
    const prompt = rawText.trim();
    if (!prompt || isTyping) return;

    const userMsg = { from: 'you', text: prompt };
    const nextWithUser = [...chat, userMsg];
    onUpdateChat(nextWithUser);
    setMessage('');
    setIsTyping(true);

    try {
      const apiResult = await api.askAssistant(prompt, skinProfile);
      if (apiResult?.answer) {
        onUpdateChat([
          ...nextWithUser,
          {
            from: 'assistant',
            text: apiResult.answer,
            category: apiResult.category || 'AI Guidance',
            sourceName: apiResult.sourceName || 'GlowSkin AI',
            sourceUrl: apiResult.sourceUrl || 'https://www.aad.org/',
          },
        ]);
        setIsTyping(false);
        return;
      }
    } catch {
      // Fallback to local knowledge base if API is unreachable
    }

    timerRef.current = window.setTimeout(() => {
      const result = queryGlowSkinAI(prompt, { skinProfile, products });
      onUpdateChat([
        ...nextWithUser,
        {
          from: 'assistant',
          text: result.text,
          category: result.category,
          sourceName: result.source?.name,
          sourceUrl: result.source?.url,
        },
      ]);
      setIsTyping(false);
    }, 280);
  };

  const sendChat = (event) => {
    event.preventDefault();
    submitPrompt(message);
  };

  const handleClear = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsTyping(false);
    setFeedback({});
    onUpdateChat(INITIAL_CHAT);
  };

  return (
    <section className="assistant-section ai-studio-section" id="assistant">
      <div className="ai-studio-intro">
        <div className="ai-orb-wrap">
          <span className="assistant-orb ai-orb-lg">
            <Sparkles size={24} />
          </span>
          <span className="ai-live-chip">
            <i /> Ready to help
          </span>
        </div>

        <span className="section-kicker">GLOWSKIN AI COMPANION</span>
        <h2>
          Ask anything about <em>your skin.</em>
        </h2>
        <p>
          Get calm, plain-language guidance on skin types, 18+ ingredients, safe pairings,
          sunscreen, acne, dark spots, and daily routines—backed by trusted dermatology sources.
        </p>

        <div className="ai-trust-row">
          <span>
            <BookOpen size={14} /> {KNOWLEDGE_ENTRIES.length} curated topics
          </span>
          <span>
            <ShieldCheck size={14} /> Source-cited & safe
          </span>
        </div>

        {skinProfile && (
          <div className="ai-profile-card">
            <span className="ai-profile-badge">PERSONALIZED</span>
            <div>
              <strong>{skinProfile.headline}</strong>
              <small>Focus: {skinProfile.focus} · Sensitivity: {skinProfile.sensitivity}</small>
            </div>
          </div>
        )}

        <div className="ai-prompt-block">
          <span className="ai-prompt-label">Try asking</span>
          <div className="ai-prompt-grid">
            {AI_SUGGESTIONS.map((item) => (
              <button
                type="button"
                key={item.label}
                className="ai-prompt-card"
                onClick={() => submitPrompt(item.prompt)}
              >
                <Sparkles size={13} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="chat-box ai-chat-panel">
        <div className="ai-chat-header">
          <div className="ai-chat-identity">
            <span className="ai-avatar bot header-avatar">
              <Sparkles size={15} />
            </span>
            <div>
              <strong>GlowSkin AI</strong>
              <small>Educational skincare assistant</small>
            </div>
          </div>

          <div className="ai-header-actions">
            <span className="ai-count-pill">{chat.length} msgs</span>
            {chat.length > 1 && (
              <button
                type="button"
                className="chat-clear-btn"
                onClick={handleClear}
                aria-label="Clear conversation"
              >
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="chat-messages ai-chat-stream" ref={messagesRef}>
          {chat.map((entry, index) => {
            const isBot = entry.from === 'assistant';
            return (
              <div key={index} className={`ai-msg-row ${entry.from}`}>
                <span className={`ai-avatar ${isBot ? 'bot' : 'user'}`} aria-hidden="true">
                  {isBot ? <Sparkles size={13} /> : <User size={13} />}
                </span>

                <div className={`ai-bubble ${entry.from}`}>
                  {isBot && entry.category && (
                    <span className="bubble-category">{entry.category}</span>
                  )}
                  <div className="bubble-text">{entry.text}</div>
                  {isBot && entry.sourceUrl && (
                    <div className="bubble-footer">
                      <a
                        href={entry.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="bubble-source"
                      >
                        {entry.sourceName} <ExternalLink size={10} />
                      </a>
                      <span className="bubble-feedback">
                        <button
                          type="button"
                          className={feedback[index] === 'up' ? 'active' : ''}
                          aria-label="Helpful answer"
                          onClick={() => setFeedback((prev) => ({ ...prev, [index]: 'up' }))}
                        >
                          <ThumbsUp size={11} />
                        </button>
                        <button
                          type="button"
                          className={feedback[index] === 'down' ? 'active' : ''}
                          aria-label="Not helpful"
                          onClick={() => setFeedback((prev) => ({ ...prev, [index]: 'down' }))}
                        >
                          <ThumbsDown size={11} />
                        </button>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="ai-msg-row assistant">
              <span className="ai-avatar bot" aria-hidden="true">
                <Sparkles size={13} />
              </span>
              <div className="ai-bubble assistant ai-typing-bubble" aria-label="GlowSkin AI is typing">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
        </div>

        <form className="ai-composer" onSubmit={sendChat}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about skin types, niacinamide, SPF, acne, or routines..."
            aria-label="Ask GlowSkin AI a skincare question"
          />
          <button
            type="submit"
            className="ai-send-btn"
            disabled={!message.trim() || isTyping}
            aria-label="Send question"
          >
            <ArrowUp size={18} />
          </button>
        </form>

        <div className="ai-footer-note">
          <span>Educational guidance only — not medical diagnosis or treatment.</span>
          <span className="ai-key-hint">Press Enter ↵</span>
        </div>
      </div>
    </section>
  );
}
