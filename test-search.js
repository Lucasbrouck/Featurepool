const query = "API";
fetch("http://localhost:3001/api/features")
  .then(res => res.json())
  .then(features => {
    console.log("Total features:", features.length);
    const filtered = features.filter(feature => {
      const q = query.toLowerCase();
      const matchesTitle = feature.title.toLowerCase().includes(q);
      const matchesDesc = feature.description?.toLowerCase().includes(q) || false;
      const matchesTags = feature.tags.some(tag => tag.toLowerCase().includes(q));
      const matchesCompanyId = feature.votes?.some(vote => vote.clientCode?.toLowerCase().includes(q)) || false;
      return matchesTitle || matchesDesc || matchesTags || matchesCompanyId;
    });
    console.log(`Features matching "${query}":`, filtered.length);
    if(filtered.length > 0) console.log("First match title:", filtered[0].title);
  });
