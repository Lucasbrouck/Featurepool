"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

export default function CommentInput({ onSubmit, isSubmitting }) {
  const [text, setText] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionUsers, setMentionUsers] = useState([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (showMentions && mentionQuery.length > 0) {
      const fetchUsers = async () => {
        try {
          const res = await fetch(`/api/users?q=${encodeURIComponent(mentionQuery)}`);
          if (res.ok) {
            const data = await res.json();
            setMentionUsers(data);
          }
        } catch (error) {
          console.error("Failed to fetch users", error);
        }
      };
      
      const timer = setTimeout(fetchUsers, 300);
      return () => clearTimeout(timer);
    } else {
      setMentionUsers([]);
    }
  }, [mentionQuery, showMentions]);

  const handleChange = (e) => {
    const val = e.target.value;
    const pos = e.target.selectionStart;
    setText(val);
    setCursorPosition(pos);

    // Check for '@' mention
    const textBeforeCursor = val.slice(0, pos);
    const lastAtPos = textBeforeCursor.lastIndexOf("@");
    
    // Only trigger if '@' is at start of string or preceded by space
    if (lastAtPos !== -1 && (lastAtPos === 0 || textBeforeCursor[lastAtPos - 1] === " ")) {
      const query = textBeforeCursor.slice(lastAtPos + 1);
      // Valid query: no spaces after @ yet
      if (!query.includes(" ")) {
        setShowMentions(true);
        setMentionQuery(query);
        return;
      }
    }
    
    setShowMentions(false);
  };

  const insertMention = (user) => {
    const textBeforeCursor = text.slice(0, cursorPosition);
    const lastAtPos = textBeforeCursor.lastIndexOf("@");
    const textAfterCursor = text.slice(cursorPosition);
    
    // Insert markdown style mention for highlighting later: [@Name](user:id)
    const mentionText = `[@${user.name}](user:${user.id}) `;
    
    const newText = text.slice(0, lastAtPos) + mentionText + textAfterCursor;
    setText(newText);
    setShowMentions(false);
    
    // Maintain focus
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isSubmitting) {
      onSubmit(text);
      setText("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <div className="relative w-full">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onClick={(e) => setCursorPosition(e.target.selectionStart)}
          onKeyUp={(e) => setCursorPosition(e.target.selectionStart)}
          placeholder="Escreva um comentário... Use @ para marcar alguém"
          className="comment-textarea glass-input"
          disabled={isSubmitting}
          rows={3}
        />
        
        {showMentions && mentionUsers.length > 0 && (
          <div className="mentions-dropdown glass">
            {mentionUsers.map(u => (
              <div 
                key={u.id} 
                className="mention-item"
                onClick={() => insertMention(u)}
              >
                {u.image ? (
                  <Image src={u.image} alt={u.name} width={24} height={24} className="mention-avatar" />
                ) : (
                  <div className="mention-avatar-placeholder">{u.name?.charAt(0) || '?'}</div>
                )}
                <span>{u.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="comment-actions">
        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={!text.trim() || isSubmitting}
        >
          {isSubmitting ? "Enviando..." : "Comentar"}
        </button>
      </div>
    </form>
  );
}
