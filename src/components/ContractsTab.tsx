import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Clock, 
  ShieldCheck, 
  CheckCircle, 
  User, 
  DollarSign, 
  Scale, 
  Calendar, 
  ArrowUpRight, 
  AlertCircle,
  FileSpreadsheet,
  X
} from 'lucide-react';
import { Contract, UserProfile, Language } from '../types';
import { translations } from '../localization';

interface ContractsTabProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  language: Language;
}

export default function ContractsTab({ 
  profile, 
  setProfile, 
  language 
}: ContractsTabProps) {
  const t = translations[language];
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [filter, setFilter] = useState<'ACTIVE' | 'FULFILLED'>('ACTIVE');
  
  // Direct creation modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCropName, setNewCropName] = useState('Betong Monthong Durian');
  const [newQuantity, setNewQuantity] = useState('1,500 kg');
  const [newPrice, setNewPrice] = useState('180');
  const [newDeliveryDate, setNewDeliveryDate] = useState('2026-07-20');
  const [newNotes, setNewNotes] = useState('');
  const [newPartner, setNewPartner] = useState('Vipada Pornprasert');
  const [createSuccess, setCreateSuccess] = useState(false);

  // Success feedback states
  const [fulfillSuccess, setFulfillSuccess] = useState<string | null>(null);

  const fetchContracts = async () => {
    try {
      const response = await fetch('/api/contracts');
      if (response.ok) {
        const data = await response.json();
        setContracts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  // Fulfill contract handler
  const handleFulfillContract = async (contractId: string) => {
    try {
      const response = await fetch('/api/contracts/fulfill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractId })
      });

      if (response.ok) {
        const data = await response.json();
        setFulfillSuccess(contractId);
        setProfile(data.updatedProfile); // instantly update global trustScore and contract complete counts!
        fetchContracts(); // refresh ledger list statuses

        setTimeout(() => setFulfillSuccess(null), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create direct Contract handler
  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/contracts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropName: newCropName,
          quantity: newQuantity,
          price: parseFloat(newPrice),
          deliveryDate: newDeliveryDate,
          notes: newNotes,
          targetPartner: newPartner
        })
      });

      if (response.ok) {
        setCreateSuccess(true);
        fetchContracts(); // refresh contract lists
        setTimeout(() => {
          setCreateSuccess(false);
          setShowCreateModal(false);
          // reset form fields
          setNewNotes('');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredContracts = contracts.filter(c => {
    if (filter === 'ACTIVE') return c.status === 'ACTIVE' || c.status === 'PENDING';
    return c.status === 'FULFILLED';
  });

  return (
    <div className="space-y-6 pb-20 animate-fade-in" id="contracts-panel">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            {t.contractsTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'TH' ? 'ระบบบัญชีแยกประเภทสัญญาล่วงหน้าพร้อมระบมรักษาความปลอดภัยมัดจำเอสโครว์' : 'Pre-harvest decentralized digital contracts secured with trusted escrow locks.'}
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          id="open-new-contract-modal"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {t.createContractBtn}
        </button>
      </div>

      {/* Escrow overview panel */}
      <div className="bg-slate-50 border border-slate-250/60 rounded-3xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex gap-3 items-center">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
            ฿
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Active regional escrow holding</span>
            <h3 className="text-sm font-black text-slate-800">AgriPulse Anti-Gamble Escrow Vault</h3>
            <p className="text-[10px] text-slate-500">{language === 'TH' ? 'ค้ำประกันความเสี่ยงจากการขว้างปาผลผลิตทิ้ง 100%' : 'Funds safely processed with real-time 1.2% micro-com allocation.'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 divide-x divide-slate-200">
          <div className="px-3">
            <div className="text-xs text-slate-400">Escrow Balance</div>
            <div className="text-base font-black text-emerald-600 font-mono">฿142,500</div>
          </div>
          <div className="px-3">
            <div className="text-xs text-slate-400">Total Secured</div>
            <div className="text-base font-black text-slate-600 font-mono">1.2% Fee</div>
          </div>
        </div>
      </div>

      {/* Ledger navigation toggle list */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setFilter('ACTIVE')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            filter === 'ACTIVE' 
              ? 'border-emerald-600 text-emerald-700 font-extrabold' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          {t.activeAgreements}
        </button>
        <button
          onClick={() => setFilter('FULFILLED')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            filter === 'FULFILLED' 
              ? 'border-emerald-600 text-emerald-700 font-extrabold' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          {t.completedAgreements}
        </button>
      </div>

      {/* Ledger lists items */}
      <div className="space-y-4">
        {filteredContracts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-medium text-slate-400">No contracts registered in catalog.</p>
          </div>
        ) : (
          filteredContracts.map((contract) => {
            const isFarmerRole = profile.role === 'FARMER';
            const counterPartyName = isFarmerRole ? contract.buyerName : contract.farmerName;
            const counterPartyLabel = isFarmerRole ? (language === 'TH' ? 'คู่ค้าผู้รับซื้อ' : 'Target Buyer') : (language === 'TH' ? 'เกษตรกรร่วมพัฒนา' : 'Farmer partner');
            const totalVal = parseFloat(contract.quantity.replace(/,/g, '')) * contract.price;

            return (
              <div 
                key={contract.id}
                className={`bg-white rounded-3xl p-5 border shadow-sm space-y-4 transition-all relative overflow-hidden ${
                  contract.status === 'FULFILLED' ? 'border-emerald-100 bg-emerald-50/5' : 'border-slate-100'
                }`}
              >
                {/* Upper line metadata */}
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-mono">Contract ID: #{contract.id.slice(-6)}</span>
                    <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5 leading-snug">
                      {contract.cropName} 
                    </h4>
                  </div>

                  <span className={`text-[10px] font-black font-mono border px-2.5 py-0.5 rounded-lg uppercase ${
                    contract.status === 'FULFILLED' 
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-300' 
                      : 'bg-emerald-50 text-emerald-800 border-emerald-250'
                  }`}>
                    {contract.status === 'FULFILLED' ? t.statusFulfilled : t.statusActive}
                  </span>
                </div>

                {/* Counterparty Row mapping */}
                <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{counterPartyLabel}: <strong className="text-slate-800 font-bold">{counterPartyName}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t.deliveryDate}: <strong className="text-slate-800 font-bold">{contract.deliveryDate}</strong></span>
                  </div>
                </div>

                {/* Ledger metrics bento layout */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">{t.quantity}</span>
                    <span className="text-xs font-black font-mono text-slate-700">{contract.quantity}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">{t.price}</span>
                    <span className="text-xs font-black font-mono text-teal-600">฿{contract.price} / kg</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">{t.escrowDeposit}</span>
                    <span className="text-xs font-black font-mono text-emerald-600">฿{totalVal.toLocaleString()}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">{t.commissionLabel}</span>
                    <span className="text-xs font-black font-mono text-amber-600">฿{(totalVal * 0.012).toLocaleString()}</span>
                  </div>
                </div>

                {/* Crop notes */}
                {contract.notes && (
                  <p className="text-[11px] text-slate-500 italic bg-amber-50/30 px-3.5 py-2 rounded-xl border border-amber-100/50">
                    📝 Terms: {contract.notes}
                  </p>
                )}

                {/* Order Confirmation button with escrow releases */}
                {contract.status !== 'FULFILLED' && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-slate-100 pt-4">
                    <p className="text-[10px] text-slate-400 max-w-md">
                      ⚠️ {t.confirmDeliveryDesc}
                    </p>

                    <button
                      onClick={() => handleFulfillContract(contract.id)}
                      id={`fulfill-btn-${contract.id}`}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {t.confirmDeliveryBtn}
                    </button>
                  </div>
                )}

                {/* Fulfill Success alert banner directly underneath card */}
                {fulfillSuccess === contract.id && (
                  <div className="bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs px-4 py-3 rounded-2xl flex items-start gap-2.5 animate-fade-in font-sans">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold mb-0.5">{t.confirmSuccessMsg}</strong>
                      <span className="text-[11px] text-slate-600 leading-normal">
                        Funds released. Micro-commission deducted. Trade trust score updated dynamically. Verified Yala secure trading ledger complete!
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* DRAFT CONTRACT CREATION MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-neutral-900/60 flex items-center justify-center p-4 z-50 animate-fade-in block" id="direct-contract-generator-modal">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-800">{t.createContractTitle}</h3>
                <p className="text-[11px] text-slate-400">Binds counterparties directly inside our escrow ledger protections.</p>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContract} className="space-y-3">
              {/* Counter Party selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  {profile.role === 'FARMER' ? t.buyerSelect : t.farmerSelect}
                </label>
                <input 
                  type="text" 
                  value={newPartner}
                  onChange={(e) => setNewPartner(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Crop Name input options */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.cropName}</label>
                  <select
                    value={newCropName}
                    onChange={(e) => setNewCropName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="Betong Golden Monthong (ทุเรียนหมอนทองเบตง)">ทุเรียนหมอนทองเบตง</option>
                    <option value="Raw Para Rubber Sheet A5 (ยางพาราเกรด A5)">ยางพารารมควัน A5</option>
                    <option value="Bannang Sata Stone Bananas (กล้วยหิน)">กล้วยหินบันนังสตา</option>
                    <option value="Bannang Sata Rambutan (เงาะโรงเรียน)">เงาะโรงเรียนยะลา</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.quantity}</label>
                  <input 
                    type="text" 
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                    required
                    placeholder="e.g. 1,000 kg"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.deliveryDate}</label>
                  <input 
                    type="date" 
                    value={newDeliveryDate}
                    onChange={(e) => setNewDeliveryDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Special Notes terms */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t.notesLabel}</label>
                <textarea 
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. deliver in moisture proof crates. Slabs of 20kg each."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 h-16"
                />
              </div>

              {createSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Contract proposed and ledger updated!
                </div>
              )}

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  {language === 'TH' ? 'ยกเลิก' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  id="submit-proposal-contract-btn"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  {t.sendOfferBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
