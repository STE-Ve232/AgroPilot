'use client';

import { useMemo, useState } from 'react';

const animalCategories = [
  {
    id: 'poultry',
    name: 'Poultry',
    description: 'Bird breeds for eggs, meat, and mixed-purpose poultry enterprises.',
    breeds: [
      { id: 'kienyeji', name: 'Kienyeji', maturityDays: 90, purpose: 'Eggs & meat', climateSuitability: 'Tropical', diseaseSusceptibility: 'Moderate', mortalityRisk: 'Low', imageUrl: '' },
      { id: 'broiler', name: 'Broiler', maturityDays: 42, purpose: 'Meat', climateSuitability: 'Warm', diseaseSusceptibility: 'Moderate', mortalityRisk: 'Moderate', imageUrl: '' },
      { id: 'layer', name: 'Layer', maturityDays: 140, purpose: 'Eggs', climateSuitability: 'Tropical', diseaseSusceptibility: 'Low', mortalityRisk: 'Low', imageUrl: '' },
      { id: 'kuroiler', name: 'Kuroiler', maturityDays: 100, purpose: 'Eggs & meat', climateSuitability: 'Warm', diseaseSusceptibility: 'Low', mortalityRisk: 'Low', imageUrl: '' },
    ],
  },
  {
    id: 'cattle',
    name: 'Cattle',
    description: 'Dairy and beef breeds adapted to African production systems.',
    breeds: [
      { id: 'friesian', name: 'Friesian', maturityDays: 730, purpose: 'Dairy', climateSuitability: 'Warm temperate', diseaseSusceptibility: 'Moderate', mortalityRisk: 'Moderate', imageUrl: '' },
      { id: 'boran', name: 'Boran', maturityDays: 800, purpose: 'Beef & dairy', climateSuitability: 'Arid', diseaseSusceptibility: 'Low', mortalityRisk: 'Low', imageUrl: '' },
      { id: 'jersey', name: 'Jersey', maturityDays: 700, purpose: 'Dairy', climateSuitability: 'Temperate', diseaseSusceptibility: 'Low', mortalityRisk: 'Low', imageUrl: '' },
    ],
  },
  {
    id: 'goats',
    name: 'Goats',
    description: 'Goat breeds for meat, milk and resilient small-ruminant production.',
    breeds: [
      { id: 'boer', name: 'Boer', maturityDays: 150, purpose: 'Meat', climateSuitability: 'Warm', diseaseSusceptibility: 'Moderate', mortalityRisk: 'Moderate', imageUrl: '' },
      { id: 'toggenburg', name: 'Toggenburg', maturityDays: 180, purpose: 'Dairy', climateSuitability: 'Cool', diseaseSusceptibility: 'Low', mortalityRisk: 'Low', imageUrl: '' },
      { id: 'galla', name: 'Galla', maturityDays: 180, purpose: 'Milk & meat', climateSuitability: 'Arid', diseaseSusceptibility: 'Low', mortalityRisk: 'Low', imageUrl: '' },
    ],
  },
];

const cropCategories = [
  {
    id: 'maize',
    name: 'Maize',
    description: 'Staple cereal varieties for East African farms.',
    varieties: [
      { id: 'bazoka', name: 'Bazoka', maturityDays: 90, droughtTolerance: 'Medium', diseaseResistance: 'Moderate', yieldPotential: '4-5 t/ha', marketDemand: 8, soilCompatibility: 'Loam', imageUrl: '' },
      { id: 'h614', name: 'H614', maturityDays: 120, droughtTolerance: 'High', diseaseResistance: 'High', yieldPotential: '7-8 t/ha', marketDemand: 9, soilCompatibility: 'Loam', imageUrl: '' },
      { id: 'katumani', name: 'Katumani', maturityDays: 99, droughtTolerance: 'High', diseaseResistance: 'Moderate', yieldPotential: '4-5 t/ha', marketDemand: 7, soilCompatibility: 'Sandy loam', imageUrl: '' },
    ],
  },
  {
    id: 'beans',
    name: 'Beans',
    description: 'Dry and climbing bean varieties for local food and export markets.',
    varieties: [
      { id: 'nuru', name: 'Nuru', maturityDays: 90, droughtTolerance: 'Low', diseaseResistance: 'Medium', yieldPotential: '1.6 t/ha', marketDemand: 8, soilCompatibility: 'Loam', imageUrl: '' },
      { id: 'rosecoco', name: 'Rose Coco', maturityDays: 100, droughtTolerance: 'Medium', diseaseResistance: 'High', yieldPotential: '1.8 t/ha', marketDemand: 9, soilCompatibility: 'Loam', imageUrl: '' },
    ],
  },
  {
    id: 'tomatoes',
    name: 'Tomatoes',
    description: 'Fresh market and processing tomato varieties for warm regions.',
    varieties: [
      { id: 'roma', name: 'Roma', maturityDays: 95, droughtTolerance: 'Medium', diseaseResistance: 'High', yieldPotential: '45 t/ha', marketDemand: 9, soilCompatibility: 'Well-drained', imageUrl: '' },
      { id: 'mtukuna', name: 'Mtukuna', maturityDays: 90, droughtTolerance: 'High', diseaseResistance: 'Medium', yieldPotential: '40 t/ha', marketDemand: 8, soilCompatibility: 'Loam', imageUrl: '' },
    ],
  },
];

export default function CatalogExplorer() {
  const [selectedAnimalCategory, setSelectedAnimalCategory] = useState(animalCategories[0].id);
  const [selectedCropCategory, setSelectedCropCategory] = useState(cropCategories[0].id);
  const [breedSearch, setBreedSearch] = useState('');
  const [varietySearch, setVarietySearch] = useState('');

  const animalCategory = useMemo(() => animalCategories.find((category) => category.id === selectedAnimalCategory) || animalCategories[0], [selectedAnimalCategory]);
  const cropCategory = useMemo(() => cropCategories.find((category) => category.id === selectedCropCategory) || cropCategories[0], [selectedCropCategory]);

  const visibleBreeds = useMemo(
    () => animalCategory.breeds.filter((breed) => breed.name.toLowerCase().includes(breedSearch.toLowerCase())),
    [animalCategory, breedSearch]
  );

  const visibleVarieties = useMemo(
    () => cropCategory.varieties.filter((variety) => variety.name.toLowerCase().includes(varietySearch.toLowerCase())),
    [cropCategory, varietySearch]
  );

  const activeBreed = visibleBreeds[0] ?? animalCategory.breeds[0];
  const activeVariety = visibleVarieties[0] ?? cropCategory.varieties[0];

  const breedProgress = activeBreed ? Math.min(100, Math.round((30 / (activeBreed.maturityDays || 1)) * 100)) : 0;
  const varietyProgress = activeVariety ? Math.min(100, Math.round((45 / (activeVariety.maturityDays || 1)) * 100)) : 0;

  return (
    <section className="rounded-[2.5rem] border border-emerald-900/50 bg-emerald-950/10 p-8 backdrop-blur-sm shadow-2xl">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-400/80">Knowledge Hub</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">Genetics & Variety Explorer</h2>
          <p className="mt-3 max-w-2xl text-slate-400 leading-relaxed">Cross-reference African farming intelligence to optimize your selection for regional climates.</p>
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[0.85fr_1fr]">
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-emerald-900/50 bg-emerald-950/20 p-6 shadow-inner">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Animal Genetics</label>
              <select
                aria-label="Select animal category"
                className="mt-4 w-full rounded-2xl border border-emerald-800/40 bg-emerald-950 px-4 py-3 text-white focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all"
                value={selectedAnimalCategory}
                onChange={(event) => setSelectedAnimalCategory(event.target.value)}
              >
                {animalCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <input
                type="search"
                className="mt-4 w-full rounded-2xl border border-emerald-800/40 bg-emerald-950 px-4 py-3 text-white placeholder:text-emerald-800 focus:ring-1 focus:ring-emerald-500/50 outline-none transition-all"
                placeholder="Search breeds..."
                value={breedSearch}
                onChange={(event) => setBreedSearch(event.target.value)}
              />
            </div>
            <div className="rounded-3xl border border-emerald-900/50 bg-emerald-950/20 p-6 shadow-inner">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Crop Variants</label>
              <select
                aria-label="Select crop category"
                className="mt-4 w-full rounded-2xl border border-emerald-800/40 bg-emerald-950 px-4 py-3 text-white focus:ring-1 focus:ring-cyan-500/50 outline-none transition-all"
                value={selectedCropCategory}
                onChange={(event) => setSelectedCropCategory(event.target.value)}
              >
                {cropCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <input
                type="search"
                className="mt-4 w-full rounded-2xl border border-emerald-800/40 bg-emerald-950 px-4 py-3 text-white placeholder:text-emerald-800 focus:ring-1 focus:ring-cyan-500/50 outline-none transition-all"
                placeholder="Search varieties..."
                value={varietySearch}
                onChange={(event) => setVarietySearch(event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[2rem] bg-emerald-950/20 border border-emerald-900/50 p-6 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-4">Focus Breed</p>
              <h3 className="text-3xl font-bold text-white tracking-tight">{activeBreed.name}</h3>
              <p className="mt-4 text-sm text-slate-400 font-medium leading-relaxed">{animalCategory.description}</p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="bg-emerald-950/60 p-4 rounded-2xl border border-emerald-900/30">
                  <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Maturity</p>
                  <p className="text-lg font-bold text-white">{activeBreed.maturityDays}d</p>
                </div>
                <div className="bg-emerald-950/60 p-4 rounded-2xl border border-emerald-900/30">
                  <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Risk Profile</p>
                  <p className="text-lg font-bold text-white">{activeBreed.mortalityRisk}</p>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                <span>Genomic Potential</span>
                <span className="text-emerald-400">{breedProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-emerald-900/30 overflow-hidden">
                <div className="h-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]" style={{ width: `${breedProgress}%` }}></div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-emerald-950/20 border border-emerald-900/50 p-6 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-4">Focus Variety</p>
              <h3 className="text-3xl font-bold text-white tracking-tight">{activeVariety.name}</h3>
              <p className="mt-4 text-sm text-slate-400 font-medium leading-relaxed">{cropCategory.description}</p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="bg-emerald-950/60 p-4 rounded-2xl border border-emerald-900/30">
                  <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Yield (t/ha)</p>
                  <p className="text-lg font-bold text-white">{activeVariety.yieldPotential.split(' ')[0]}</p>
                </div>
                <div className="bg-emerald-950/60 p-4 rounded-2xl border border-emerald-900/30">
                  <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Market Demand</p>
                  <p className="text-lg font-bold text-white">{activeVariety.marketDemand}/10</p>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                <span>Yield Optimization</span>
                <span className="text-cyan-400">{varietyProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-emerald-900/30 overflow-hidden">
                <div className="h-full bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.6)]" style={{ width: `${varietyProgress}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-emerald-900/50 bg-emerald-950/20 p-6">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6">Discovery Queue</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {visibleBreeds.slice(0, 4).map((breed) => (
                <div key={breed.id} className="group rounded-[1.5rem] border border-emerald-900/50 bg-emerald-950/30 p-4 transition-all hover:bg-emerald-500/10 hover:border-emerald-500/30">
                  <p className="text-sm font-bold text-white group-hover:text-emerald-400">{breed.name}</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-tighter">{breed.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
