"use client";

import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar-container glass">
      <Search size={20} className="search-icon" />
      <input
        type="text"
        className="search-input"
        placeholder="Buscar por nome, descrição, tag ou Company ID..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
