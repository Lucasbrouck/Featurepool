"use client";

import { useState, useEffect, useRef } from "react";
import { X, Plus, ChevronRight } from "lucide-react";

export default function FeatureForm({ isOpen, onClose, onFeatureCreated, onVoteExisting }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("desejavel");
  const [tagInput, setTagInput] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [allExistingTags, setAllExistingTags] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Similar features states
  const [similarFeatures, setSimilarFeatures] = useState([]);
  const [selectedSimilarId, setSelectedSimilarId] = useState(null);

  const suggestionRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchTags();
    }
  }, [isOpen]);

  const fetchTags = async () => {
    try {
      const response = await fetch("/api/tags");
      const data = await response.json();
      if (Array.isArray(data)) setAllExistingTags(data);
    } catch (err) {
      console.error("Failed to fetch tags", err);
    }
  };

  useEffect(() => {
    if (tagInput.trim()) {
      const filtered = allExistingTags.filter(tag =>
        tag.toLowerCase().includes(tagInput.toLowerCase()) &&
        !selectedTags.includes(tag)
      );
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [tagInput, selectedTags, allExistingTags]);

  if (!isOpen) return null;

  const handleSubmit = async (e, forceCreate = false) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/features", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          tags: selectedTags,
          priority,
          forceCreate,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        onFeatureCreated();
        onClose();
        resetForm();
      } else if (response.status === 409 && data.similar) {
        setSimilarFeatures(data.similar);
      } else {
        setError(data.error || "Ocorreu um erro");
      }
    } catch (err) {
      setError("Falha ao comunicar com o servidor");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPriority("desejavel");
    setTagInput("");
    setSelectedTags([]);
    setSimilarFeatures([]);
    setSelectedSimilarId(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addTag = (tag) => {
    const formattedTag = tag.trim();
    if (formattedTag && !selectedTags.includes(formattedTag)) {
      setSelectedTags([...selectedTags, formattedTag]);
      setTagInput("");
      setSuggestions([]);
    }
  };

  const removeTag = (tagToRemove) => {
    setSelectedTags(selectedTags.filter(t => t !== tagToRemove));
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content glass" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{similarFeatures.length > 0 ? "Sugerir Feature" : "Sugerir Feature"}</h2>
        </div>

        {similarFeatures.length > 0 ? (
          <div className="similar-features-view">
            <p className="similar-warning">Essas features similares foram encontradas, continue adicionando um voto em uma delas ou criando uma nova.</p>
            <div className="similar-list">
              {similarFeatures.map(sf => (
                <div
                  key={sf.id}
                  className={`similar-card ${selectedSimilarId === sf.id ? 'selected' : ''}`}
                  onClick={() => setSelectedSimilarId(sf.id)}
                >
                  <div className="similar-card-content">
                    <h3>{sf.title}</h3>
                    <p>{sf.description}</p>
                  </div>
                  <div className="similar-card-votes">
                    <span>{sf._count?.votes || 0} votos</span>
                    <ChevronRight size={20} />
                  </div>
                </div>
              ))}
            </div>
            {error && <p className="error-message">{error}</p>}
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleSubmit(null, true)}
                disabled={loading}
              >
                {loading ? "Criando..." : "Continuar mesmo assim"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!selectedSimilarId}
                onClick={() => {
                  onVoteExisting(selectedSimilarId);
                  handleClose();
                }}
              >
                Votar na feature existente
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => handleSubmit(e, false)}>
            <div className="form-group">
              <label>Título</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ex: Modo Escuro"
                required
              />
            </div>

            <div className="form-group">
              <label>Descrição</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Descreva a funcionalidade..."
                rows={4}
                required
              />
            </div>

            <div className="form-group">
              <label>Prioridade</label>
              <div className="priority-selector-group">
                <button
                  type="button"
                  className={`priority-select-btn imprenscindivel ${priority === "imprenscindivel" ? "active" : ""}`}
                  onClick={() => setPriority("imprenscindivel")}
                >
                  Imprenscindível
                </button>
                <button
                  type="button"
                  className={`priority-select-btn desejavel ${priority === "desejavel" ? "active" : ""}`}
                  onClick={() => setPriority("desejavel")}
                >
                  Desejável
                </button>
                <button
                  type="button"
                  className={`priority-select-btn perfumaria ${priority === "perfumaria" ? "active" : ""}`}
                  onClick={() => setPriority("perfumaria")}
                >
                  Perfumaria
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Tags</label>
              <div className="tag-input-container">
                <div className="tag-input-wrapper">
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(tagInput);
                      }
                    }}
                    placeholder="UI, Backend, Mobile..."
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-icon"
                    onClick={() => addTag(tagInput)}
                  >
                    <Plus size={20} />
                  </button>

                  {suggestions.length > 0 && (
                    <div className="tag-suggestions" ref={suggestionRef}>
                      {suggestions.map(tag => (
                        <div
                          key={tag}
                          className="suggestion-item"
                          onClick={() => addTag(tag)}
                        >
                          {tag}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="selected-tags">
                  {selectedTags.map(tag => (
                    <span key={tag} className="tag-pill">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)}>
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Verificando..." : "Criar Postagem"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
