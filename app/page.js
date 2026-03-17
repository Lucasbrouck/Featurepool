"use client";

import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import FeatureList from "@/components/FeatureList";
import FeatureForm from "@/components/FeatureForm";
import VoteModal from "@/components/VoteModal";
import SearchBar from "@/components/SearchBar";
import FeatureDetailsModal from "@/components/FeatureDetailsModal";
import { Plus, LogOut } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const { data: session, status } = useSession();
  const [features, setFeatures] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [votingFeatureId, setVotingFeatureId] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voteError, setVoteError] = useState(null);

  const fetchFeatures = async () => {
    try {
      const response = await fetch("/api/features");
      const data = await response.json();
      setFeatures(data);
    } catch (error) {
      console.error("Error fetching features:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  const handleStatusChange = (featureId, newStatus) => {
    // Update the list
    setFeatures(features.map(f => 
      f.id === featureId ? { ...f, status: newStatus } : f
    ));
    // Update the currently selected feature in the modal
    if (selectedFeature && selectedFeature.id === featureId) {
      setSelectedFeature({ ...selectedFeature, status: newStatus });
    }
  };

  const handlePriorityChange = (featureId, newPriority) => {
    setFeatures(features.map(f => 
      f.id === featureId ? { ...f, priority: newPriority } : f
    ));
    if (selectedFeature && selectedFeature.id === featureId) {
      setSelectedFeature({ ...selectedFeature, priority: newPriority });
    }
  };

  const handleVote = async (clientCode) => {
    const featureId = votingFeatureId;
    setVotingFeatureId(null);
    setVoteError(null);

    try {
      const response = await fetch(`/api/features/${featureId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientCode }),
      });

      if (response.ok) {
        fetchFeatures();
      } else {
        const data = await response.json();
        setVoteError(data.error || "Erro ao votar.");
        setTimeout(() => setVoteError(null), 3000);
      }
    } catch (error) {
      console.error("Error voting:", error);
      setVoteError("Falha na comunicação com o servidor.");
      setTimeout(() => setVoteError(null), 3000);
    }
  };

  if (status === "loading") {
    return <div style={{ textAlign: 'center', padding: '100px' }}>Verificando sessão...</div>;
  }

  if (status === "unauthenticated") {
    return (
      <main className="login-wall">
        <div className="glass login-card">
          <h1>FeaturePoll</h1>
          <p>Faça login para visualizar, sugerir e votar em funcionalidades.</p>
          <button 
            className="btn btn-primary login-btn" 
            onClick={() => signIn("google")}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', background: 'white', color: '#475569', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Entrar com Google
          </button>
        </div>
      </main>
    );
  }

  return (
    <main>
      <header>
        <div className="header-left">
          {session?.user?.image && (
            <Image 
              src={session.user.image} 
              alt={session.user.name || "User"} 
              width={40} 
              height={40} 
              className="header-avatar" 
            />
          )}
          <h1>FeaturePoll</h1>
          <button 
            className="btn btn-secondary logout-btn" 
            onClick={() => signOut()} 
            title="Sair da conta"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <LogOut size={18} /> Sair
          </button>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setIsFormOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={20} /> Nova Feature
        </button>
      </header>
      
      <SearchBar value={searchQuery} onChange={setSearchQuery} />

      <div className="filters-container glass">
        <div className="filter-group">
          <span className="filter-label">Status:</span>
          <div className="filter-options">
            <button className={`filter-btn ${!selectedStatus ? 'active' : ''}`} onClick={() => setSelectedStatus(null)}>Todos</button>
            <button className={`filter-btn sugerida ${selectedStatus === 'sugerida' ? 'active' : ''}`} onClick={() => setSelectedStatus('sugerida')}>Sugerida</button>
            <button className={`filter-btn planejada ${selectedStatus === 'planejada' ? 'active' : ''}`} onClick={() => setSelectedStatus('planejada')}>Planejada</button>
            <button className={`filter-btn em-desenvolvimento ${selectedStatus === 'em desenvolvimento' ? 'active' : ''}`} onClick={() => setSelectedStatus('em desenvolvimento')}>Em Desenvolvimento</button>
            <button className={`filter-btn implantada ${selectedStatus === 'implantada' ? 'active' : ''}`} onClick={() => setSelectedStatus('implantada')}>Implantadas</button>
          </div>
        </div>
        
        <div className="filter-group">
          <span className="filter-label">Prioridade:</span>
          <div className="filter-options">
            <button className={`filter-btn ${!selectedPriority ? 'active' : ''}`} onClick={() => setSelectedPriority(null)}>Todas</button>
            <button className={`filter-btn imprenscindivel ${selectedPriority === 'imprenscindivel' ? 'active' : ''}`} onClick={() => setSelectedPriority('imprenscindivel')}>Imprenscindível</button>
            <button className={`filter-btn desejavel ${selectedPriority === 'desejavel' ? 'active' : ''}`} onClick={() => setSelectedPriority('desejavel')}>Desejável</button>
            <button className={`filter-btn perfumaria ${selectedPriority === 'perfumaria' ? 'active' : ''}`} onClick={() => setSelectedPriority('perfumaria')}>Perfumaria</button>
          </div>
        </div>
      </div>

      {voteError && (
        <div className="error-toast glass">
          {voteError}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Carregando...</div>
      ) : (
        <FeatureList 
          features={features.filter(feature => {
            const query = searchQuery.toLowerCase();
            const matchesSearch = !query || 
              feature.title.toLowerCase().includes(query) ||
              feature.description?.toLowerCase().includes(query) ||
              feature.tags.some(tag => tag.toLowerCase().includes(query)) ||
              feature.votes?.some(vote => vote.clientCode?.toLowerCase().includes(query));

            const matchesStatus = !selectedStatus || feature.status === selectedStatus || (!feature.status && selectedStatus === 'sugerida');
            const matchesPriority = !selectedPriority || feature.priority === selectedPriority || (!feature.priority && selectedPriority === 'desejavel');

            return matchesSearch && matchesStatus && matchesPriority;
          })} 
          onUpvoteClick={(id) => setVotingFeatureId(id)} 
          onFeatureClick={(feature) => setSelectedFeature(feature)}
        />
      )}

      <FeatureForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onFeatureCreated={fetchFeatures}
        onVoteExisting={(id) => {
          setIsFormOpen(false);
          setVotingFeatureId(id);
        }}
      />

      <VoteModal 
        isOpen={!!votingFeatureId} 
        onClose={() => setVotingFeatureId(null)} 
        onVote={handleVote}
      />

      <FeatureDetailsModal 
        isOpen={!!selectedFeature}
        onClose={() => setSelectedFeature(null)}
        feature={selectedFeature}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
      />
    </main>
  );
}
