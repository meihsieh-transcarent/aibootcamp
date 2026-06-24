import React, { useState, useRef, useEffect } from 'react';
import styles from './Care.module.css';
import { careMessages } from '../../store/memberData';
import type { CareMessage } from '../../store/memberData';
import Avatar from '../../components/ui/Avatar/Avatar';
import { SendIcon } from '../../components/ui/Icons';

const CANNED_RESPONSE = "Thanks for your message, James! I'll look into this and get back to you shortly. You can also call us at (888) 555-0100 if you need immediate assistance.";

function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

const Care: React.FC = () => {
  const [messages, setMessages] = useState<CareMessage[]>(careMessages);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend() {
    const text = inputText.trim();
    if (!text || sending) return;

    const newMsg: CareMessage = {
      id: `msg${Date.now()}`,
      from: 'member',
      text,
      timestamp: new Date().toISOString(),
      read: true,
    };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setSending(true);

    setTimeout(() => {
      const reply: CareMessage = {
        id: `msg${Date.now() + 1}`,
        from: 'navigator',
        navigatorName: 'Sarah Mitchell',
        text: CANNED_RESPONSE,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setMessages(prev => [...prev, reply]);
      setSending(false);
    }, 1500);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className={styles.page}>
      {/* Messages area */}
      <div className={styles.messagesArea}>
        <div className={styles.messagesList}>
          {messages.map(msg => (
            <div
              key={msg.id}
              className={[
                styles.messageRow,
                msg.from === 'member' ? styles.memberRow : styles.navigatorRow,
              ].join(' ')}
            >
              {msg.from === 'navigator' && (
                <Avatar initials="SM" size="sm" className={styles.navAvatar} />
              )}
              <div className={[
                styles.bubble,
                msg.from === 'member' ? styles.memberBubble : styles.navigatorBubble,
              ].join(' ')}>
                {msg.from === 'navigator' && msg.navigatorName && (
                  <p className={styles.navName}>{msg.navigatorName}</p>
                )}
                <p className={styles.bubbleText}>{msg.text}</p>
                <p className={styles.bubbleTime}>{formatTime(msg.timestamp)}</p>
              </div>
            </div>
          ))}
          {sending && (
            <div className={[styles.messageRow, styles.navigatorRow].join(' ')}>
              <Avatar initials="SM" size="sm" className={styles.navAvatar} />
              <div className={[styles.bubble, styles.navigatorBubble, styles.typing].join(' ')}>
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input area */}
      <div className={styles.inputArea}>
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          placeholder="Type a message..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={sending}
        />
        <button
          className={[styles.sendBtn, inputText.trim() ? styles.sendActive : ''].filter(Boolean).join(' ')}
          onClick={handleSend}
          disabled={!inputText.trim() || sending}
          aria-label="Send message"
        >
          <SendIcon size={18} />
        </button>
      </div>
    </div>
  );
};

export default Care;
