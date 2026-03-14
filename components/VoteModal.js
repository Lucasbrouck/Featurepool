"use client";

import { useState } from "react";

export default function VoteModal({ isOpen, onClose, onVote }) {
  const [companyId, setCompanyId] = useState("");

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Seu Voto é Importante!</h2>
        </div>
        
        <div className="form-group">
            <label>Company ID (Opcional)</label>
            <input 
              value={companyId}
              onChange={e => setCompanyId(e.target.value)}
              placeholder="Digite o Company ID da sua empresa..."
              autoFocus
            />
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => onVote(null)}>
              Votar Anonimamente
            </button>
            <button className="btn btn-primary" onClick={() => onVote(companyId)}>
              Confirmar com Company ID
            </button>
          </div>
      </div>
    </div>
  );
}
