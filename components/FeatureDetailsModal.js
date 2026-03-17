"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import CommentInput from "./CommentInput";

export default function FeatureDetailsModal({ isOpen, onClose, feature, onStatusChange, onPriorityChange }) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    if (isOpen && feature) {
      fetchComments();
    }
  }, [isOpen, feature]);

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/features/${feature.id}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (error) {
      console.error("Failed to fetch comments", error);
    }
  };

  if (!isOpen || !feature) return null;

  const handleStatusSelect = async (newStatus) => {
    setIsStatusDropdownOpen(false);
    if (newStatus === feature.status) return;
    
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/features/${feature.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        onStatusChange(feature.id, newStatus);
      } else {
        console.error("Failed to update status");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePrioritySelect = async (newPriority) => {
    setIsPriorityDropdownOpen(false);
    if (newPriority === feature.priority) return;
    
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/features/${feature.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority: newPriority }),
      });
      if (response.ok) {
        onPriorityChange(feature.id, newPriority);
      } else {
        console.error("Failed to update priority");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePostComment = async (text) => {
    setIsSubmittingComment(true);
    try {
      const res = await fetch(`/api/features/${feature.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const newComment = await res.json();
        setComments([...comments, newComment]);
      } else {
        const data = await res.json();
        alert(data.error || "Houve um erro ao enviar seu comentário.");
      }
    } catch (error) {
      console.error("Failed to post comment", error);
      alert("Houve um erro de comunicação com o servidor.");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Helper to parse markdown-like mentions into styled JSX spans
  const renderCommentText = (text) => {
    const mentionRegex = /\[@([^\]]+)\]\(user:([^)]+)\)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      // match[1] is the user name, match[2] is the user id
      parts.push(
        <span key={match.index} className="mention-highlight">
          @{match[1]}
        </span>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content premium glass" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <X size={24} />
        </button>
        
        <div className="modal-two-columns">
          {/* LEFT COLUMN: Feature Details */}
          <div className="modal-left-panel">
            <div className="modal-header">
              <h2>{feature.title}</h2>
              <div className="status-badge-container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <button 
                    className={`status-badge interactive ${feature.status || "sugerida"}`}
                    onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                    disabled={isUpdating}
                    title="Clique para alterar o status"
                  >
                    {feature.status === "em desenvolvimento" ? "Em Desenvolvimento" : 
                     feature.status === "implantada" ? "Implantada" : 
                     feature.status === "planejada" ? "Planejada" : "Sugerida"}
                  </button>
                  {isStatusDropdownOpen && (
                    <div className="status-dropdown glass">
                      <div className="status-option" onClick={() => handleStatusSelect("sugerida")}>
                        <span className="status-badge sugerida">Sugerida</span>
                      </div>
                      <div className="status-option" onClick={() => handleStatusSelect("planejada")}>
                        <span className="status-badge planejada">Planejada</span>
                      </div>
                      <div className="status-option" onClick={() => handleStatusSelect("em desenvolvimento")}>
                        <span className="status-badge em desenvolvimento">Em Desenvolvimento</span>
                      </div>
                      <div className="status-option" onClick={() => handleStatusSelect("implantada")}>
                        <span className="status-badge implantada">Implantada</span>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ position: 'relative' }}>
                  <button 
                    className={`priority-badge interactive ${feature.priority || "desejavel"}`}
                    onClick={() => setIsPriorityDropdownOpen(!isPriorityDropdownOpen)}
                    disabled={isUpdating}
                    title="Clique para alterar a prioridade"
                  >
                    {feature.priority === "imprenscindivel" ? "Imprenscindível" : 
                     feature.priority === "perfumaria" ? "Perfumaria" : "Desejável"}
                  </button>
                  {isPriorityDropdownOpen && (
                    <div className="status-dropdown glass">
                      <div className="status-option" onClick={() => handlePrioritySelect("imprenscindivel")}>
                        <span className="priority-badge imprenscindivel">Imprenscindível</span>
                      </div>
                      <div className="status-option" onClick={() => handlePrioritySelect("desejavel")}>
                        <span className="priority-badge desejavel">Desejável</span>
                      </div>
                      <div className="status-option" onClick={() => handlePrioritySelect("perfumaria")}>
                        <span className="priority-badge perfumaria">Perfumaria</span>
                      </div>
                    </div>
                  )}
                </div>

                {isUpdating && <span className="updating-loader" style={{ fontSize: '0.75rem' }}>...</span>}
              </div>
            </div>
            
            <div className="feature-details-content">
              <p className="feature-description-full">{feature.description}</p>
              
              <div className="tags">
                {feature.tags?.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>


              <div className="feature-meta">
                <span className="meta-item">
                  <strong>Votos:</strong> {feature._count?.votes || 0}
                </span>
                <span className="meta-item">
                  <strong>Criado em:</strong> {new Date(feature.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Comments */}
          <div className="modal-right-panel glass-inset">
            <h3 className="comments-title">Comentários ({comments.length})</h3>
            
            <div className="comments-list">
              {comments.length === 0 ? (
                <div className="no-comments">Nenhum comentário ainda.</div>
              ) : (
                comments.map(c => (
                  <div key={c.id} className="comment-thread-item">
                    {c.user.image ? (
                      <Image src={c.user.image} alt={c.user.name} width={32} height={32} className="comment-avatar" />
                    ) : (
                      <div className="comment-avatar-placeholder">{c.user.name?.charAt(0) || '?'}</div>
                    )}
                    <div className="comment-body">
                      <div className="comment-header">
                        <span className="comment-author">{c.user.name}</span>
                        <span className="comment-date">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="comment-text">{renderCommentText(c.text)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="comment-input-area">
              <CommentInput onSubmit={handlePostComment} isSubmitting={isSubmittingComment} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
