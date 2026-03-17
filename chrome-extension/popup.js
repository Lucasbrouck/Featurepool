const API_BASE_URL = 'https://featurepool-production.up.railway.app/api';

let allFeatures = [];
let currentVotingFeatureId = null;

// DOM Elements
const searchView = document.getElementById('search-view');
const addView = document.getElementById('add-view');
const searchInput = document.getElementById('searchInput');
const resultsList = document.getElementById('resultsList');
const showAddFormBtn = document.getElementById('showAddFormBtn');
const backBtn = document.getElementById('backBtn');
const addFeatureForm = document.getElementById('addFeatureForm');
const voteModal = document.getElementById('vote-modal');
const companyIdInput = document.getElementById('companyIdInput');
const confirmVoteBtn = document.getElementById('confirmVoteBtn');
const cancelVoteBtn = document.getElementById('cancelVoteBtn');
const votingForText = document.getElementById('votingForText');
const featureTitleInput = document.getElementById('featureTitle');
const featureDescInput = document.getElementById('featureDesc');
const submitFeatureBtn = document.getElementById('submitFeatureBtn');

// Setup
document.addEventListener('DOMContentLoaded', () => {
  fetchFeatures();

  // Search logic
  searchInput.addEventListener('input', (e) => {
    renderFeatures(e.target.value);
  });

  // View toggles
  showAddFormBtn.addEventListener('click', () => {
    searchView.classList.add('hidden');
    addView.classList.remove('hidden');
  });

  backBtn.addEventListener('click', () => {
    addView.classList.add('hidden');
    searchView.classList.remove('hidden');
  });

  // Create Feature
  addFeatureForm.addEventListener('submit', handleCreateFeature);

  // Vote Modal
  cancelVoteBtn.addEventListener('click', () => {
    voteModal.classList.add('hidden');
    companyIdInput.value = '';
    currentVotingFeatureId = null;
  });

  confirmVoteBtn.addEventListener('click', handleVote);
});

async function fetchFeatures() {
  try {
    const res = await fetch(`${API_BASE_URL}/features`);
    if (res.ok) {
      allFeatures = await res.json();
      renderFeatures(searchInput.value);
    } else {
      resultsList.innerHTML = '<div class="text-gray text-center mt-12">Erro ao carregar roteador Next.js</div>';
    }
  } catch (error) {
    resultsList.innerHTML = '<div class="text-gray text-center mt-12">Servidor (featurepool-production.up.railway.app) indisponível.</div>';
  }
}

function renderFeatures(query = '') {
  resultsList.innerHTML = '';
  const lowerQuery = query.toLowerCase();

  const filtered = allFeatures.filter(f => {
    if (!query) return true;
    return f.title.toLowerCase().includes(lowerQuery) || 
           (f.description && f.description.toLowerCase().includes(lowerQuery));
  });

  if (filtered.length === 0) {
    resultsList.innerHTML = '<div class="text-gray text-center p-12">Nenhuma funcionalidade bate com a busca.</div>';
    return;
  }

  const topResults = filtered.slice(0, 3);

  topResults.forEach(feature => {
    const div = document.createElement('div');
    div.className = 'feature-item';
    
    div.innerHTML = `
      <div class="feature-info">
        <h4 class="feature-title" title="${feature.title}">${feature.title}</h4>
        <div class="feature-votes">
          <strong>${feature._count?.votes || 0}</strong> votos
        </div>
      </div>
      <button class="btn btn-vote" data-id="${feature.id}" data-title="${escapeHTML(feature.title)}">+1 Votar</button>
    `;
    
    // Add Click listener for vote
    const voteBtn = div.querySelector('.btn-vote');
    voteBtn.addEventListener('click', () => {
      openVoteModal(feature.id, feature.title);
    });

    resultsList.appendChild(div);
  });
}

function openVoteModal(id, title) {
  currentVotingFeatureId = id;
  votingForText.textContent = `Votando em: "${title}"`;
  voteModal.classList.remove('hidden');
  companyIdInput.focus();
}

async function handleVote() {
  if (!currentVotingFeatureId) return;

  const clientCode = companyIdInput.value.trim();
  const originalText = confirmVoteBtn.textContent;
  confirmVoteBtn.textContent = '...';
  confirmVoteBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE_URL}/features/${currentVotingFeatureId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientCode })
    });

    if (res.ok) {
      voteModal.classList.add('hidden');
      companyIdInput.value = '';
      currentVotingFeatureId = null;
      await fetchFeatures(); // Refresh count
    } else {
      const data = await res.json();
      alert(data.error || "Erro ao votar.");
    }
  } catch (error) {
    alert("Erro de servidor ao votar.");
  } finally {
    confirmVoteBtn.textContent = originalText;
    confirmVoteBtn.disabled = false;
  }
}

let allAvailableTags = [];
let currentTags = [];
let currentFocus = -1;

const featureTagsInput = document.getElementById('featureTags');
const selectedTagsContainer = document.getElementById('selectedTags');
const tagSuggestionsContainer = document.getElementById('tagSuggestions');

// Fetch available tags on load
async function fetchAvailableTags() {
  try {
    const res = await fetch(`${API_BASE_URL}/tags`);
    if (res.ok) {
      allAvailableTags = await res.json();
    }
  } catch (error) {
    console.error("Failed to fetch tags for autocomplete");
  }
}
fetchAvailableTags();

// Autocomplete logic
featureTagsInput.addEventListener('input', function() {
  const val = this.value.trim();
  closeAllLists();
  
  // Don't show suggestions if empty or if it contains a comma (user is typing multiple tags at once)
  if (!val || val.includes(',')) return false;
  
  currentFocus = -1;
  
  // Filter tags that start with the input value or contain it
  const matchedTags = allAvailableTags.filter(tag => 
    tag.toLowerCase().includes(val.toLowerCase()) && 
    !currentTags.includes(tag)
  );
  
  if (matchedTags.length === 0) return false;
  
  tagSuggestionsContainer.innerHTML = '';
  tagSuggestionsContainer.classList.remove('hidden');
  
  matchedTags.forEach(tag => {
    const b = document.createElement("div");
    b.className = "suggestion-item";
    
    // Highlight matching part
    const matchIndex = tag.toLowerCase().indexOf(val.toLowerCase());
    if (matchIndex >= 0) {
      b.innerHTML = tag.substring(0, matchIndex) + 
                    "<strong>" + tag.substring(matchIndex, matchIndex + val.length) + "</strong>" + 
                    tag.substring(matchIndex + val.length);
    } else {
      b.innerHTML = tag;
    }
    
    b.innerHTML += `<input type='hidden' value='${tag}'>`;
    
    b.addEventListener("click", function(e) {
      addTag(this.getElementsByTagName("input")[0].value);
    });
    
    tagSuggestionsContainer.appendChild(b);
  });
});

featureTagsInput.addEventListener('keydown', function(e) {
  let suggestionItems = document.querySelectorAll(".suggestion-item");
  
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (!tagSuggestionsContainer.classList.contains('hidden')) {
      currentFocus++;
      addActive(suggestionItems);
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (!tagSuggestionsContainer.classList.contains('hidden')) {
      currentFocus--;
      addActive(suggestionItems);
    }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (currentFocus > -1 && suggestionItems.length > 0) {
      // User pressed enter on a list item
      suggestionItems[currentFocus].click();
    } else {
      // User pressed enter to add whatever is typed
      const val = featureTagsInput.value.trim().replace(/^,+|,+$/g, '');
      if (val) addTag(val);
    }
  } else if (e.key === ',') {
    e.preventDefault();
    const val = featureTagsInput.value.trim().replace(/^,+|,+$/g, '');
    if (val) addTag(val);
  }
});

function addActive(x) {
  if (!x || x.length === 0) return false;
  removeActive(x);
  
  if (currentFocus >= x.length) currentFocus = 0;
  if (currentFocus < 0) currentFocus = (x.length - 1);
  
  x[currentFocus].style.background = "#e2e8f0"; // Simulate hover state
}

function removeActive(x) {
  for (let i = 0; i < x.length; i++) {
    x[i].style.background = "";
  }
}

function closeAllLists(elmnt) {
  if (elmnt !== featureTagsInput && elmnt !== tagSuggestionsContainer) {
    tagSuggestionsContainer.innerHTML = '';
    tagSuggestionsContainer.classList.add('hidden');
    removeActive(document.querySelectorAll(".suggestion-item"));
  }
}

// Close the autocomplete list when clicking outside
document.addEventListener("click", function (e) {
  closeAllLists(e.target);
});

function addTag(tag) {
  if (tag && !currentTags.includes(tag)) {
    currentTags.push(tag);
    renderTags();
  }
  featureTagsInput.value = '';
  closeAllLists();
}

function renderTags() {
  selectedTagsContainer.innerHTML = '';
  currentTags.forEach(tag => {
    const pill = document.createElement('div');
    pill.className = 'tag-pill';
    pill.innerHTML = `
      <span>${escapeHTML(tag)}</span>
      <button type="button" data-tag="${escapeHTML(tag)}">✕</button>
    `;
    
    pill.querySelector('button').addEventListener('click', (e) => {
      const tagToRemove = e.currentTarget.getAttribute('data-tag');
      currentTags = currentTags.filter(t => t !== tagToRemove);
      renderTags();
    });

    selectedTagsContainer.appendChild(pill);
  });
}

async function handleCreateFeature(e) {
  e.preventDefault();
  
  const title = featureTitleInput.value.trim();
  const description = featureDescInput.value.trim();

  if (!title || !description) return;

  const originalText = submitFeatureBtn.textContent;
  submitFeatureBtn.textContent = 'Criando...';
  submitFeatureBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE_URL}/features`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, tags: currentTags, forceCreate: true })
    });

    if (res.ok) {
      featureTitleInput.value = '';
      featureDescInput.value = '';
      featureTagsInput.value = '';
      currentTags = [];
      renderTags();
      
      addView.classList.add('hidden');
      searchView.classList.remove('hidden');
      searchInput.value = '';
      await fetchFeatures(); // Refresh list to show new feature
    } else {
      alert("Erro ao criar funcionalidade.");
    }
  } catch (error) {
    alert("Erro de comunicação com o servidor.");
  } finally {
    submitFeatureBtn.textContent = originalText;
    submitFeatureBtn.disabled = false;
  }
}

// Basic HTML escape
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
