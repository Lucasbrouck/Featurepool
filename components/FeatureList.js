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
              <span className={`status-badge ${feature.status || "planejada"}`}>
                {feature.status === "em desenvolvimento" ? "Em Desenvolvimento" : 
                 feature.status === "implantada" ? "Implantada" : "Planejada"}
              </span>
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
