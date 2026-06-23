import React, { useState, useEffect } from 'react';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import { 
  butterfliesData, 
  taxonomyTree 
} from './data/butterflies';

// Material Icons
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PublicIcon from '@mui/icons-material/Public';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LocalFloristIcon from '@mui/icons-material/LocalFlorist';
import ForestIcon from '@mui/icons-material/Forest';
import InsightsIcon from '@mui/icons-material/Insights';
import SecurityIcon from '@mui/icons-material/Security';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';

export default function App() {
  const [selectedSpeciesId, setSelectedSpeciesId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState([]);
  
  // Theme state: 'dark' or 'light'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // Apply theme class to root element
  useEffect(() => {
    localStorage.setItem('theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Toggle Theme handler
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Helper to extract all node IDs in a tree
  const getAllItemIds = (nodes) => {
    let ids = [];
    nodes.forEach(node => {
      ids.push(node.id);
      if (node.children) {
        ids = [...ids, ...getAllItemIds(node.children)];
      }
    });
    return ids;
  };

  // Helper to find species by ID in the tree and return its lineage
  const findLineage = (nodes, targetId, path = []) => {
    for (const node of nodes) {
      if (node.id === targetId) {
        return [...path, node.id];
      }
      if (node.children) {
        const result = findLineage(node.children, targetId, [...path, node.id]);
        if (result) return result;
      }
    }
    return null;
  };

  // Filter the taxonomy tree based on search query
  const filterTree = (nodes, query) => {
    if (!query) return nodes;
    const lowerQuery = query.toLowerCase();
    
    return nodes
      .map(node => {
        if (node.type === 'species') {
          const speciesData = butterfliesData[node.speciesId];
          if (!speciesData) return null;
          const matches = 
            speciesData.commonName.toLowerCase().includes(lowerQuery) ||
            speciesData.genus.toLowerCase().includes(lowerQuery) ||
            speciesData.species.toLowerCase().includes(lowerQuery);
          return matches ? node : null;
        }
        
        if (node.children) {
          const filteredChildren = filterTree(node.children, query);
          if (filteredChildren.length > 0) {
            return {
              ...node,
              children: filteredChildren
            };
          }
        }
        return null;
      })
      .filter(Boolean);
  };

  // Auto-expand tree when search query changes
  useEffect(() => {
    if (searchQuery) {
      const filtered = filterTree(taxonomyTree, searchQuery);
      const ids = getAllItemIds(filtered);
      setExpandedItems(ids);
    } else {
      // Default expand first level (families)
      setExpandedItems(taxonomyTree.map(n => n.id));
    }
  }, [searchQuery]);

  // Set initial expanded items (families)
  useEffect(() => {
    setExpandedItems(taxonomyTree.map(n => n.id));
  }, []);

  const handleSelectedItemsChange = (event, itemId) => {
    if (itemId) {
      const node = findNodeById(taxonomyTree, itemId);
      if (node && node.type === 'species') {
        setSelectedSpeciesId(node.speciesId);
      }
    }
  };

  // Helper to find a node by its ID
  const findNodeById = (nodes, targetId) => {
    for (const node of nodes) {
      if (node.id === targetId) return node;
      if (node.children) {
        const result = findNodeById(node.children, targetId);
        if (result) return result;
      }
    }
    return null;
  };

  const handleExpandAll = () => {
    const allIds = getAllItemIds(taxonomyTree);
    setExpandedItems(allIds);
  };

  const handleCollapseAll = () => {
    setExpandedItems([]);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // Render the TreeItem elements recursively
  const renderTree = (nodes) => {
    return nodes.map((node) => (
      <TreeItem 
        key={node.id} 
        itemId={node.id} 
        label={
          <div className="flex items-center justify-between w-full pr-2 py-1.5">
            <div className="flex items-center gap-2 overflow-hidden mr-2">
              {node.type === 'family' && (
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                  Family
                </span>
              )}
              {node.type === 'subfamily' && (
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 shrink-0">
                  Subf
                </span>
              )}
              {node.type === 'tribe' && (
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shrink-0">
                  Tribe
                </span>
              )}
              {node.type === 'subtribe' && (
                <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                  Subtr
                </span>
              )}
              
              <span className={`truncate text-sm ${node.type === 'species' ? 'italic text-sky-600 dark:text-sky-400 font-medium' : 'text-slate-800 dark:text-slate-200 font-medium'}`}>
                {node.type === 'species' 
                  ? `${butterfliesData[node.speciesId]?.genus} ${butterfliesData[node.speciesId]?.species}` 
                  : node.label.split(' (')[0]
                }
              </span>
            </div>
            
            {node.type === 'species' && (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[120px] font-normal hidden xl:inline shrink-0">
                {butterfliesData[node.speciesId]?.commonName}
              </span>
            )}
          </div>
        }
      >
        {Array.isArray(node.children) ? renderTree(node.children) : null}
      </TreeItem>
    ));
  };

  const filteredTreeData = filterTree(taxonomyTree, searchQuery);
  const selectedSpecies = butterfliesData[selectedSpeciesId];

  // Families summary data for the landing dashboard
  const families = [
    { id: "family_papilionidae", name: "Papilionidae", common: "Swallowtails & Swordtails", count: 4, color: "emerald", desc: "Large, colorful butterflies often with tail-like extensions on their hindwings." },
    { id: "family_pieridae", name: "Pieridae", common: "Whites & Yellows", count: 4, color: "yellow", desc: "Medium-sized butterflies, predominant in open country and famous for mass migrations." },
    { id: "family_nymphalidae", name: "Nymphalidae", common: "Brush-footed Butterflies", count: 4, color: "orange", desc: "The largest butterfly family, characterized by having reduced, brush-like front legs." },
    { id: "family_lycaenidae", name: "Lycaenidae", common: "Blues, Coppers & Hairtails", count: 4, color: "sky", desc: "Small, delicate butterflies with metallic blue or copper colors and thin tails." },
    { id: "family_hesperiidae", name: "Hesperiidae", common: "Skippers", count: 4, color: "indigo", desc: "Stout-bodied butterflies with rapid, darting flight patterns and hooked antennae tips." }
  ];

  const selectFamilyInTree = (familyId) => {
    // Expand the selected family node and scroll to it
    if (!expandedItems.includes(familyId)) {
      setExpandedItems([...expandedItems, familyId]);
    }
    // Set search query empty to show full tree
    setSearchQuery('');
    
    // Find the first species in this family and select it
    const familyNode = taxonomyTree.find(f => f.id === familyId);
    if (familyNode) {
      // Traverse down to find the first species
      let current = familyNode;
      while (current && current.type !== 'species') {
        current = current.children?.[0];
      }
      if (current && current.type === 'species') {
        setSelectedSpeciesId(current.speciesId);
        // Add all parents to expanded list
        const lineage = findLineage(taxonomyTree, current.id);
        if (lineage) {
          setExpandedItems(prev => Array.from(new Set([...prev, ...lineage])));
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Top Banner / Header */}
      <header className="border-b border-slate-200 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between transition-colors duration-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-sky-500/10">
            <span className="text-xl font-bold text-white tracking-wider font-display">🦋</span>
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-white dark:via-slate-100 dark:to-slate-300 tracking-tight font-display transition-colors duration-200">
              Butterflies of Southern Africa
            </h1>
            <p className="text-xs text-slate-500 font-medium">Taxonomic Classification Database</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === 'dark' ? <LightModeIcon className="!text-lg text-amber-400" /> : <DarkModeIcon className="!text-lg text-indigo-600" />}
          </button>

          <span className="text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full px-3 py-1 font-medium hidden sm:inline-block">
            Loaded: <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">20 Species</strong>
          </span>
          <a
            href="https://atbutterflies.co.za/intro.htm"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors py-1 px-3 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
          >
            Source Website
          </a>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (1/3rd width) */}
        <section className="w-full md:w-[380px] lg:w-[420px] shrink-0 border-r border-slate-200 dark:border-slate-900 flex flex-col bg-white dark:bg-slate-950 transition-colors duration-200">
          {/* Search Box */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-900 flex flex-col gap-3">
            <div className="relative">
              <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm" />
              <input
                type="text"
                placeholder="Search species or genus..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 rounded-xl text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={clearSearch}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  <ClearIcon className="!text-[16px]" />
                </button>
              )}
            </div>

            {/* Tree Navigation Controls */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Taxon Tree</span>
              <div className="flex items-center gap-3 font-semibold">
                <button 
                  onClick={handleExpandAll}
                  className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline transition-colors"
                >
                  Expand All
                </button>
                <span className="text-slate-200 dark:text-slate-800">|</span>
                <button 
                  onClick={handleCollapseAll}
                  className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline transition-colors"
                >
                  Collapse All
                </button>
              </div>
            </div>
          </div>

          {/* Tree Container */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            {filteredTreeData.length > 0 ? (
              <SimpleTreeView
                expandedItems={expandedItems}
                onExpandedItemsChange={(event, itemIds) => setExpandedItems(itemIds)}
                onSelectedItemsChange={handleSelectedItemsChange}
                itemChildrenIndentation={24}
                slots={{
                  collapseIcon: KeyboardArrowDownIcon,
                  expandIcon: KeyboardArrowRightIcon,
                }}
                className="select-none"
              >
                {renderTree(filteredTreeData)}
              </SimpleTreeView>
            ) : (
              <div className="text-center py-12 px-4">
                <p className="text-slate-550 dark:text-slate-500 text-sm mb-2">No matching species found</p>
                <button 
                  onClick={clearSearch} 
                  className="text-xs text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-medium underline"
                >
                  Clear search query
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Panel (2/3rds width) */}
        <section className="flex-1 bg-slate-100/30 dark:bg-slate-900/10 flex flex-col overflow-y-auto transition-colors duration-200">
          {selectedSpecies ? (
            <div className="p-6 max-w-6xl mx-auto w-full flex flex-col gap-6 animate-in fade-in duration-200">
              
              {/* Species Title Card */}
              <div className="p-6 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm dark:shadow-xl transition-all duration-200">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/10">
                      {selectedSpecies.family}
                    </span>
                    <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 px-2.5 py-0.5 rounded-full bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/10">
                      {selectedSpecies.subfamily}
                    </span>
                    {selectedSpecies.tribe && (
                      <span className="text-xs font-semibold text-violet-650 dark:text-violet-400 px-2.5 py-0.5 rounded-full bg-violet-500/10 dark:bg-violet-500/15 border border-violet-500/10">
                        {selectedSpecies.tribe}
                      </span>
                    )}
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight font-display mb-1">
                    {selectedSpecies.commonName}
                  </h2>
                  <p className="text-lg text-slate-500 dark:text-slate-400 font-medium font-sans">
                    <span className="italic font-bold text-sky-600 dark:text-sky-400">{selectedSpecies.genus} {selectedSpecies.species}</span>
                    <span className="text-slate-400 dark:text-slate-500 font-normal ml-2 text-sm">{selectedSpecies.authority}</span>
                  </p>
                </div>
                
                {/* Conservation status badge */}
                <div className="shrink-0 flex items-center gap-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 px-4 py-2.5 rounded-2xl transition-colors duration-200">
                  <SecurityIcon className={`!text-lg ${selectedSpecies.conservationStatus.includes('Endangered') ? 'text-red-500' : selectedSpecies.conservationStatus.includes('Vulnerable') ? 'text-amber-500' : 'text-emerald-550 dark:text-emerald-400'}`} />
                  <div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Conservation</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{selectedSpecies.conservationStatus}</p>
                  </div>
                </div>
              </div>

              {/* Main Panel Two-Column Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Column 1: Image & Technical Sidebar (5/12 width) */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  {/* Two-tone SVG Butterfly Icon Container */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col items-center justify-center aspect-square relative overflow-hidden group transition-all duration-200">
                    {/* Background glow */}
                    <div className="absolute w-40 h-40 rounded-full bg-slate-100/50 dark:bg-slate-800/20 blur-3xl group-hover:bg-slate-200/40 dark:group-hover:bg-slate-700/25 transition-all duration-500"></div>
                    
                    <svg viewBox="0 0 100 100" className="w-48 h-48 drop-shadow-lg text-slate-400 z-10 transition-transform duration-500 group-hover:scale-105" fill="none" xmlns="http://www.w3.org/2000/svg">
                      {/* Left wing (tone 1: lighter grey) */}
                      <path d="M50 50 C45 20, 20 15, 15 25 C10 35, 20 45, 30 50 C15 55, 12 70, 20 78 C28 86, 45 70, 50 50 Z" fill="currentColor" className="text-slate-500 dark:text-slate-400 transition-colors duration-200" />
                      {/* Right wing (tone 2: darker grey) */}
                      <path d="M50 50 C55 20, 80 15, 85 25 C90 35, 80 45, 70 50 C85 55, 88 70, 80 78 C72 86, 55 70, 50 50 Z" fill="currentColor" className="text-slate-300 dark:text-slate-600 transition-colors duration-200" />
                      {/* Butterfly body (very dark grey) */}
                      <rect x="48.5" y="20" width="3" height="60" rx="1.5" fill="currentColor" className="text-slate-700 dark:text-slate-800 transition-colors duration-200" />
                      {/* Antennae */}
                      <path d="M49 20 C47 12, 40 10, 36 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-slate-400 dark:text-slate-500 transition-colors duration-200" />
                      <path d="M51 20 C53 12, 60 10, 64 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-slate-400 dark:text-slate-500 transition-colors duration-200" />
                    </svg>
                    
                    <div className="absolute bottom-4 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider bg-slate-55/80 dark:bg-slate-950/80 px-3 py-1 rounded-full border border-slate-200/80 dark:border-slate-900/60 z-10 select-none transition-colors duration-200">
                      Taxon Placeholder
                    </div>
                  </div>

                  {/* Quick Ecology Profile */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-5 shadow-sm dark:shadow-xl flex flex-col gap-4 transition-all duration-200">
                    <h3 className="text-sm font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <InsightsIcon className="text-sky-500 dark:text-sky-400 text-sm" /> Ecological Profile
                    </h3>
                    <div className="grid grid-cols-1 gap-3.5 text-sm">
                      <div className="flex items-start gap-2.5">
                        <ForestIcon className="text-slate-400 dark:text-slate-500 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">Primary Habitat</p>
                          <p className="text-slate-600 dark:text-slate-300 font-medium">{selectedSpecies.habitat}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <LocalFloristIcon className="text-slate-400 dark:text-slate-500 mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">Larval Host Plants</p>
                          <p className="text-slate-600 dark:text-slate-300 font-medium">{selectedSpecies.larvalHosts}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2: Stacked Detail Cards (7/12 width) */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  
                  {/* 1. Identification */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col gap-3 transition-all duration-200">
                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-sky-500 rounded-full"></span>
                      Identification Keys
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                      {selectedSpecies.identification}
                    </p>
                  </div>

                  {/* 2. Systematic Lineage */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col gap-3 transition-all duration-200">
                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-teal-500 rounded-full"></span>
                      Systematic Lineage
                    </h3>
                    <div className="flex flex-col gap-2.5 text-sm py-2 px-1">
                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1.5">
                        <span className="text-slate-400 dark:text-slate-500 font-medium">Family</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedSpecies.family}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1.5">
                        <span className="text-slate-400 dark:text-slate-500 font-medium">Subfamily</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedSpecies.subfamily}</span>
                      </div>
                      {selectedSpecies.tribe && (
                        <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1.5">
                          <span className="text-slate-400 dark:text-slate-500 font-medium">Tribe</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{selectedSpecies.tribe}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1.5">
                        <span className="text-slate-400 dark:text-slate-500 font-medium">Genus</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300 italic">{selectedSpecies.genus}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 dark:text-slate-500 font-medium">Species</span>
                        <span className="font-semibold text-sky-600 dark:text-sky-400 italic">{selectedSpecies.species}</span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Synonymy */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col gap-4 transition-all duration-200">
                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-violet-500 rounded-full"></span>
                      Taxonomic Synonymy
                    </h3>
                    <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs text-sky-700 dark:text-sky-300/90 leading-loose transition-all duration-200">
                      {selectedSpecies.synonymy.map((syn, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <span className="text-slate-400 dark:text-slate-600 select-none">[{index + 1}]</span>
                          <span>{syn}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 italic">
                      Synonymy lists historical names and taxonomic combinations previously assigned to this species.
                    </p>
                  </div>

                  {/* 4. Distribution */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col gap-3 transition-all duration-200">
                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-emerald-500 rounded-full"></span>
                      Distribution Map Details
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                      {selectedSpecies.distribution}
                    </p>
                    
                    {/* Styled distribution graphic mockup */}
                    <div className="w-full bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mt-2 flex flex-col items-center justify-center aspect-[16/9] transition-all duration-200">
                      <svg className="w-full h-full max-h-[160px] opacity-60 dark:opacity-40 text-slate-300 dark:text-slate-600 transition-all duration-200" viewBox="0 0 100 60" fill="currentColor">
                        {/* Simple Map Silhouette Outline Mock */}
                        <path d="M 40,10 C 45,8 55,8 60,12 C 63,14 62,20 65,22 C 68,24 75,20 80,25 C 85,29 88,38 85,45 C 83,48 76,46 72,50 C 68,54 62,56 55,54 C 48,52 46,45 42,42 C 38,39 30,38 28,34 C 26,30 32,25 35,22 C 38,19 38,12 40,10 Z" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2,2"/>
                        {/* Glowing Hotspots */}
                        <circle cx="58" cy="24" r="6" className="fill-emerald-500/20 stroke-emerald-500/50 animate-pulse" />
                        <circle cx="66" cy="34" r="9" className="fill-sky-500/20 stroke-sky-500/50 animate-pulse" />
                        <circle cx="75" cy="40" r="5" className="fill-sky-500/25 stroke-sky-500/60" />
                      </svg>
                      <span className="text-[10px] text-slate-400 dark:text-slate-600 font-bold uppercase tracking-widest mt-2">
                        🔴 Glowing circles indicate recorded field hotspots
                      </span>
                    </div>
                  </div>

                  {/* 5. Flight Behavior */}
                  <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col gap-3 transition-all duration-200">
                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-amber-500 rounded-full"></span>
                      Flight Behavior & Habits
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                      {selectedSpecies.behavior}
                    </p>
                  </div>

                </div>
              </div>

            </div>
          ) : (
            // Landing Dashboard
            <div className="p-6 md:p-10 max-w-5xl mx-auto w-full flex flex-col gap-8 flex-1 justify-center animate-in fade-in duration-200 py-12">
              <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
                <span className="text-xs font-bold text-sky-700 dark:text-sky-400 bg-sky-55 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 rounded-full px-4 py-1.5 w-fit mx-auto uppercase tracking-widest transition-colors duration-200">
                  Explore Afrotropical Lepidoptera
                </span>
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display leading-tight transition-colors duration-200">
                  Taxonomy of <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-emerald-500 dark:from-sky-400 dark:to-emerald-400">Southern African</span> Butterflies
                </h2>
                <p className="text-slate-550 dark:text-slate-400 text-sm md:text-base leading-relaxed transition-colors duration-200">
                  Select a butterfly species from the systematic classification tree on the left, or click on a family below to begin exploring its subfamilies, tribes, and detailed ecological profiles.
                </p>
              </div>

              {/* Family Quick Selection Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
                {families.map((family) => (
                  <button
                    key={family.id}
                    onClick={() => selectFamilyInTree(family.id)}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900/30 hover:bg-slate-50 dark:hover:bg-slate-900/60 border border-slate-200 dark:border-slate-900 hover:border-slate-300 dark:hover:border-slate-800/80 text-left transition-all duration-300 flex flex-col justify-between h-48 shadow-md dark:shadow-lg hover:shadow-lg dark:hover:shadow-2xl hover:-translate-y-1 hover:ring-1 hover:ring-sky-500/20 group"
                  >
                    <div>
                      <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-slate-200 dark:border-slate-800 transition-colors duration-200">
                        <span className="text-lg">🦋</span>
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-md tracking-tight font-display mb-1 transition-colors duration-200">
                        {family.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-550 font-semibold leading-tight mb-2 transition-colors duration-200">
                        {family.common}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-900/50 transition-colors duration-200">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-850 transition-colors duration-200">
                        {family.count} Species
                      </span>
                      <span className="text-sky-600 dark:text-sky-400 text-xs font-semibold group-hover:translate-x-1 transition-all">
                        Explore →
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Quick instructions / info card */}
              <div className="bg-gradient-to-r from-slate-50 to-emerald-50/20 dark:from-slate-900/30 dark:to-emerald-950/10 border border-slate-200 dark:border-slate-900 rounded-3xl p-6 shadow-sm dark:shadow-xl flex flex-col md:flex-row items-center gap-5 max-w-3xl mx-auto w-full mt-2 transition-all duration-200">
                <div className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 transition-colors duration-200">
                  <InfoOutlinedIcon className="!text-2xl" />
                </div>
                <div>
                  <h4 className="text-slate-800 dark:text-slate-200 font-bold text-sm mb-1 transition-colors duration-200">Systematic Classification Structure</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed transition-colors duration-200">
                    This demonstration maps actual Afrotropical higher taxa names (down to subtribes where applicable) based on the Lepidopterists' Society of Africa databases. Use the search box above the tree to filter the classification by common names or scientific nomenclature in real-time.
                  </p>
                </div>
              </div>

            </div>
          )}
        </section>
      </main>
    </div>
  );
}
