"use client";

import { ChevronUp } from "lucide-react";

export default function FeatureList({ features, onUpvoteClick, onFeatureClick }) {
  if (features.length === 0) {
    return <div className="glass" style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
      Nenhuma feature sugerida ainda. Seja o primeiro!
    </div>;
  }

  return (
    <div className="feature-list">
      {features.map((feature) => (
        <div 
          key={feature.id} 
          className="feature-card glass clickable-card"
          onClick={() => onFeatureClick(feature)}
        >
          <div className="feature-content">
            <div className="feature-header">
              <h2>{feature.title}</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span className={`status-badge ${feature.status || "sugerida"}`}>
                  {feature.status === "em desenvolvimento" ? "Em Desenvolvimento" : 
                   feature.status === "implantada" ? "Implantada" : 
                   feature.status === "planejada" ? "Planejada" : "Sugerida"}
                </span>
                <span className={`priority-badge ${feature.priority || "desejavel"}`}>
                  {feature.priority === "imprenscindivel" ? "Imprenscindível" : 
                   feature.priority === "perfumaria" ? "Perfumaria" : "Desejável"}
                </span>
              </div>
            </div>
            <p>{feature.description}</p>
            <div className="tags">
              {feature.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </div>

          <div className="vote-section" onClick={(e) => e.stopPropagation()}>
            <button 
              className="upvote-btn"
              onClick={() => onUpvoteClick(feature.id)}
            >
              <ChevronUp size={24} />
            </button>
            <span className="vote-count">{feature._count?.votes || 0}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
