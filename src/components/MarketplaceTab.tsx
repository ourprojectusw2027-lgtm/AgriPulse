import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  MapPin, 
  Tag, 
  Clock, 
  Sparkles, 
  Scale, 
  DollarSign, 
  Filter, 
  PlayCircle, 
  CheckCircle,
  FileSpreadsheet,
  X,
  MessageSquare,
  Award
} from 'lucide-react';
import { MarketplaceItem, UserProfile, Language } from '../types';
import { translations } from '../localization';

interface MarketplaceTabProps {
  profile: UserProfile;
  language: Language;
  onNavigateToTab: (index: number) => void;
}

export default function MarketplaceTab({ 
  profile, 
  language,
  onNavigateToTab 
}: MarketplaceTabProps) {
  const t = translations[language];
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [harvestTypeFilter, setHarvestTypeFilter] = useState<'ALL' | 'READY' | 'PRE_HARVEST'>('ALL');

  // Creation form state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'Durian' | 'Rubber' | 'Rambutan' | 'Banana' | 'Other'>('Durian');
  const [newPrice, setNewPrice] = useState('180');
  const [newQuantity, setNewQuantity] = useState('1,200 kg');
  const [newExpectedHarvest, setNewExpectedHarvest] = useState('Immediate Delivery');
  const [newIsPreHarvest, setNewIsPreHarvest] = useState(false);
  const [newDescTh, setNewDescTh] = useState('');
  const [newDescEn, setNewDescEn] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Quick Instant contract drafting modal from listing page
  const [activeListingOffer, setActiveListingOffer] = useState<MarketplaceItem | null>(null);
  const [offerQuantity, setOfferQuantity] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [offerSuccess, setOfferSuccess] = useState(false);

  const fetchMarketplace = async () => {
    try {
      const response = await fetch('/api/marketplace');
      if (response.ok) {
        const data = await response.json();
        setItems(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMarketplace();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    setPublishSuccess(false);

    try {
      const response = await fetch('/api/marketplace/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle || `${profile.name}'s Premium ${newCategory}`,
          category: newCategory,
          price: parseFloat(newPrice),
          quantity: newQuantity,
          expectedHarvest: newIsPreHarvest ? newExpectedHarvest : "Ready Now",
          isUpcoming: newIsPreHarvest,
          descriptionTh: newDescTh || `ผลผลิตคุณภาพดีเกรดส่งออกจากยะลา`,
          descriptionEn: newDescEn || `Premium export quality agricultural crop from Yala regional farmers.`
        })
      });

      if (response.ok) {
        setPublishSuccess(true);
        fetchMarketplace();
        setTimeout(() => {
          setPublishSuccess(false);
          setShowUploadModal(false);
          // reset states
          setNewTitle('');
          setNewDescTh('');
          setNewDescEn('');
          setNewIsPreHarvest(false);
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleProposeContractOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeListingOffer) return;

    try {
      const response = await fetch('/api/contracts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropName: activeListingOffer.title,
          quantity: offerQuantity || activeListingOffer.quantity,
          price: activeListingOffer.highestBid || activeListingOffer.price,
          deliveryDate: activeListingOffer.isUpcoming ? "July 2026" : "Within 3 Days",
          notes: offerNotes || `Proposing direct contract based on AgriPulse listing details.`,
          targetPartner: activeListingOffer.farmerName
        })
      });

      if (response.ok) {
        setOfferSuccess(true);
        setTimeout(() => {
          setOfferSuccess(false);
          setActiveListingOffer(null);
          // Auto route to lead contract ledger tab after creation
          onNavigateToTab(3); // index is 0-based: Tab 4 is index 3
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredItems = items.filter(item => {
    // category filter
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    
    // harvest stage filter
    if (harvestTypeFilter === 'READY' && item.isUpcoming) return false;
    if (harvestTypeFilter === 'PRE_HARVEST' && !item.isUpcoming) return false;

    return true;
  });

  return (
    <div className="space-y-6 pb-20 animate-fade-in" id="marketplace-panel">
      {/* Search & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-1.5 font-sans">
            <ShoppingBag className="w-5 h-5 text-emerald-600 animate-bounce" />
            {t.marketplaceTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.shortsDesc}
          </p>
        </div>

        <div className="flex gap-2">
          {profile.role === 'FARMER' && (
            <button
              onClick={() => setShowUploadModal(true)}
              id="open-upload-product-modal"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              {t.uploadProductBtn}
            </button>
          )}
        </div>
      </div>

      {/* Visual Navigation selectors: Filter Categorizations */}
      <div className="flex flex-col gap-3">
        {/* Category buttons list */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {['All', 'Durian', 'Rubber', 'Banana', 'Rambutan'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                categoryFilter === cat 
                  ? 'bg-slate-900 border-slate-950 text-white shadow-sm font-extrabold' 
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
            >
              {cat === 'All' ? t.filterCategory : cat}
            </button>
          ))}
        </div>

        {/* Harvest stage selectors direct filters */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start">
          <button
            onClick={() => setHarvestTypeFilter('ALL')}
            className={`px-3.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              harvestTypeFilter === 'ALL' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            {language === 'TH' ? 'แสดงทั้งหมด' : 'Show All'}
          </button>
          <button
            onClick={() => setHarvestTypeFilter('READY')}
            className={`px-3.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              harvestTypeFilter === 'READY' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            {t.readyLabel}
          </button>
          <button
            onClick={() => setHarvestTypeFilter('PRE_HARVEST')}
            className={`px-3.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              harvestTypeFilter === 'PRE_HARVEST' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            {t.upcomingLabel}
          </button>
        </div>
      </div>

      {/* Shorts-Style Scrolling Visual Grid Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 border border-slate-100 shadow-sm text-center col-span-full space-y-2">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-medium text-slate-400">{t.noItemsMarket}</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isSelfListing = item.farmerId === 'user_primary';
            const priceLabel = item.highestBid || item.price;

            return (
              <div 
                key={item.id}
                className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative"
              >
                {/* Media Container simulating organic Farmer video demonstration */}
                <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" 
                  />
                  
                  {/* Absolute shadow overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>

                  {/* Pre-Harvest or Direct Sale badges */}
                  <div className="absolute top-4 left-4 flex gap-1.5 items-center">
                    <span className={`text-[9px] font-black font-mono px-2.5 py-0.5 rounded-full uppercase text-white ${
                      item.isUpcoming ? 'bg-amber-500 text-neutral-950 font-extrabold' : 'bg-emerald-600'
                    }`}>
                      {item.isUpcoming ? t.upcomingLabel : t.readyLabel}
                    </span>
                  </div>

                  {/* Trust Score Overlay badge of the farmer */}
                  <div className="absolute top-4 right-4 flex items-center gap-1 bg-neutral-900/80 border border-white/10 backdrop-blur-md text-white font-mono text-[10px] font-bold px-2 py-1 rounded-xl">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Trust: {item.farmerTrustScore}%</span>
                  </div>

                  {/* Video play simulator visual tag */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 text-white opacity-90 hover:opacity-100 transition-all cursor-pointer">
                    <PlayCircle className="w-12 h-12 text-emerald-400 drop-shadow-md animate-pulse" />
                    <span className="text-[9px] uppercase font-mono tracking-widest bg-black/50 px-2 py-0.5 rounded-md backdrop-blur-sm">
                      {t.mockShortHighlight}
                    </span>
                  </div>

                  {/* Primary text over image */}
                  <div className="absolute bottom-3 left-4 right-4 text-white space-y-0.5">
                    <span className="text-[9px] uppercase text-emerald-400 font-bold tracking-widest block">{item.category}</span>
                    <h3 className="text-sm font-black text-white leading-tight truncate">{item.title}</h3>
                    <p className="text-[10px] text-zinc-300 font-mono truncate">{language === 'TH' ? `โดยผู้เพาะปลูก: ${item.farmerName}` : `Farmer: ${item.farmerName}`}</p>
                  </div>
                </div>

                {/* Listing metadata body */}
                <div className="p-4 space-y-4">
                  <p className="text-xs text-slate-500 leading-relaxed h-12 overflow-hidden text-ellipsis line-clamp-3">
                    {language === 'TH' ? item.descriptionTh : item.descriptionEn}
                  </p>

                  <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-400 uppercase font-black block tracking-wider">Unit Ask Price</span>
                      <span className="text-sm font-black text-rose-600 font-mono">฿{priceLabel}<span className="text-[10px] text-slate-400 font-normal"> / kg</span></span>
                    </div>

                    <div className="text-right space-y-0.5">
                      <span className="text-[9px] text-slate-400 uppercase font-black block tracking-wider">Pledged Weight</span>
                      <span className="text-xs font-bold text-slate-700 font-mono">{item.quantity}</span>
                    </div>
                  </div>

                  {/* Premium bidding call out for upcoming locks */}
                  {item.isUpcoming && (
                    <div className="bg-amber-50 text-amber-900 border border-amber-200 p-2.5 rounded-xl text-[10px] font-medium leading-normal flex items-start gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>
                        {language === 'TH' 
                          ? `ข้อเสนอจองผลผลิตล่วงหน้าพรีเมียม ประมูลสูงสุดขณะนี้: ฿${item.highestBid || item.price}/กก.` 
                          : `Premium pre-harvest lock. Premium buyers can place active bids in the Agri-Smart Hub tab.`}
                      </span>
                    </div>
                  )}

                  {/* Initiating Direct Trade Contract offer */}
                  <div className="space-y-1">
                    {!isSelfListing ? (
                      <button
                        onClick={() => {
                          setActiveListingOffer(item);
                          setOfferQuantity(item.quantity);
                        }}
                        id={`propose-direct-deal-${item.id}`}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2 rounded-xl text-xs shadow-sm transition-all cursor-pointer text-center"
                      >
                        {t.viewListing}
                      </button>
                    ) : (
                      <div className="text-center text-[10px] text-slate-400 border border-slate-100 py-1.5 rounded-xl">
                        {language === 'TH' ? '🔒 คุณคือเจ้าของโพสต์ผลผลิตนี้' : '🔒 You created this listing'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 1. PUBLISH PRODUCT MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-neutral-900/60 flex items-center justify-center p-4 z-50 animate-fade-in block" id="direct-marketplace-designer-modal">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                  <ShoppingBag className="w-4.5 h-4.5 text-emerald-600" />
                  {t.uploadProductTitle}
                </h3>
                <p className="text-[11px] text-slate-400">Introduce your ready or pre-harvest crops directly into Yala network hubs.</p>
              </div>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="space-y-3 font-sans">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.fieldTitle}</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Raw Smoked Para Rubber (เกรดพิเศษ A5)"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.categoryLabel}</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="Durian">Durian / ทุเรียน</option>
                    <option value="Rubber">Para Rubber / ยางพารา</option>
                    <option value="Banana">Banana / กล้วยหิน</option>
                    <option value="Rambutan">Rambutan / เงาะโรงเรียน</option>
                    <option value="Other">Other Crops / พืชผักและมะพร้าว</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.quantity}</label>
                  <input 
                    type="text" 
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                    required
                    placeholder="e.g. 2,000 kg"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.price}</label>
                  <input 
                    type="number" 
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    required
                    placeholder="THB / kg"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.expectedHarvestField}</label>
                  <input 
                    type="text" 
                    value={newExpectedHarvest}
                    onChange={(e) => setNewExpectedHarvest(e.target.value)}
                    disabled={!newIsPreHarvest}
                    placeholder="e.g. Late July 2026"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Toggle to make upcoming Eligible for Priority Bidding */}
              <div className="bg-amber-50/50 p-3 rounded-2xl border border-amber-200/60 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-amber-950 flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
                    {t.isPreHarvest}
                  </span>
                  <p className="text-[9px] text-amber-900 leading-normal">
                    Check if harvest is upcoming and qualifies for exclusive pre-bids from premium buyers.
                  </p>
                </div>
                <input 
                  type="checkbox" 
                  checked={newIsPreHarvest}
                  onChange={(e) => setNewIsPreHarvest(e.target.checked)}
                  className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Dual language description textareas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">คำอธิบายเป็นภาษาไทย</label>
                  <textarea 
                    value={newDescTh}
                    onChange={(e) => setNewDescTh(e.target.value)}
                    placeholder="เช่น ทุเรียนตัดคัดพรีเมียมจากคีรีเขตเบตง..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 h-16"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Description in English</label>
                  <textarea 
                    value={newDescEn}
                    onChange={(e) => setNewDescEn(e.target.value)}
                    placeholder="e.g. Hand-selectedMonthong durians with golden sweet aroma..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 h-16"
                  />
                </div>
              </div>

              {publishSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Product listing successfully published!
                </div>
              )}

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  {language === 'TH' ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isPublishing}
                  id="submit-marketplace-listing-btn"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  {language === 'TH' ? '🚀 เผยแพร่ทันที' : '🚀 Publish Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. RAPID DIRECT CONTRACT DRAFT MODAL */}
      {activeListingOffer && (
        <div className="fixed inset-0 bg-neutral-900/60 flex items-center justify-center p-4 z-50 animate-fade-in block" id="direct-contract-generator-from-listing">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-1 animate-pulse">
                  <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-600" />
                  {language === 'TH' ? 'สร้างร่างสัญญาซื้อขายโดยตรง' : 'Draft Direct Purchase Contract'}
                </h3>
                <p className="text-[10px] text-slate-400">Initiate automated escrow locked protection against Yala market gamble.</p>
              </div>
              <button 
                onClick={() => setActiveListingOffer(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4.5 border border-slate-100 space-y-2">
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold block">Target Crop Reference</span>
              <div className="flex gap-3">
                <img 
                  src={activeListingOffer.imageUrl} 
                  alt={activeListingOffer.title} 
                  className="w-10 h-10 object-cover rounded-lg border"
                />
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-slate-800 leading-tight">{activeListingOffer.title}</h4>
                  <p className="text-[10px] text-slate-500">
                    Farmer: {activeListingOffer.farmerName} • Rate: ฿{activeListingOffer.highestBid || activeListingOffer.price} / kg
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleProposeContractOffer} className="space-y-3 font-sans">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Contract Volume / Weight</label>
                <input 
                  type="text" 
                  value={offerQuantity}
                  onChange={(e) => setOfferQuantity(e.target.value)}
                  placeholder="e.g. 1,500 kg"
                  required
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Delivery Terms & Notes</label>
                <textarea 
                  value={offerNotes}
                  onChange={(e) => setOfferNotes(e.target.value)}
                  placeholder="e.g. Deliver sorted first-grade durian to exporter sorting shed in Muang Yala. Packing included."
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 h-20"
                />
              </div>

              {offerSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 animate-pulse">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Contract drafted and signed. Routing to ledger boards...
                </div>
              )}

              <div className="pt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveListingOffer(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  {language === 'TH' ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  id="submit-propose-offer-contract-btn"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  {language === 'TH' ? '🤝 ผูกสัญญาเรียบร้อย' : '🤝 Consolidate Agreement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
