import React, { useState, useRef } from 'react';
import {
  X,
  FileCheck,
  Send,
  Building2,
  Ship,
  Globe2,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileText,
  Clock,
  Trash2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { CategoryId, RfqSubmission, TechPackAttachment } from '../types';
import { CATEGORIES } from '../data/mockData';
import { nexusApi } from '../services/nexusApi';
import { useI18n } from '../context/I18nContext';

interface RfqModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitRfq: (rfq: RfqSubmission) => void;
  defaultCategoryId?: CategoryId;
}

export const RfqModal: React.FC<RfqModalProps> = ({
  isOpen,
  onClose,
  onSubmitRfq,
  defaultCategoryId = 'rmg-apparel',
}) => {
  const [formData, setFormData] = useState<{
    buyerName: string;
    companyName: string;
    email: string;
    buyerCountry: string;
    categoryId: CategoryId;
    productRequirement: string;
    targetQuantity: number;
    targetUnitPriceUSD: number;
    incoterms: string;
    destinationPort: string;
    targetTimelineDays: number;
    specNotes: string;
  }>({
    buyerName: '',
    companyName: '',
    email: '',
    buyerCountry: 'Germany',
    categoryId: defaultCategoryId === 'all' ? 'rmg-apparel' : defaultCategoryId,
    productRequirement: '',
    targetQuantity: 2500,
    targetUnitPriceUSD: 3.5,
    incoterms: 'FOB Chattogram Port',
    destinationPort: 'Hamburg Port, Germany',
    targetTimelineDays: 45,
    specNotes: '',
  });

  const [techPack, setTechPack] = useState<TechPackAttachment | null>({
    name: 'Sample_TechPack_Specs_v2.pdf',
    size: '2.4 MB',
    type: 'application/pdf',
    uploadedAt: 'Just now',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    trackingId: string;
    source: 'live' | 'fallback';
    message: string;
  } | null>(null);

  const { toDigits, lang } = useI18n();
  const isBn = lang === 'BN';

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (file: File) => {
    setTechPack({
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type: file.type || 'application/pdf',
      uploadedAt: 'Just now',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productRequirement || !formData.email || !formData.companyName) return;

    setIsSubmitting(true);

    try {
      const response = await nexusApi.submitRFQ({
        buyerName: formData.buyerName || 'International Buyer',
        companyName: formData.companyName,
        email: formData.email,
        buyerCountry: formData.buyerCountry,
        categoryId: formData.categoryId,
        productRequirement: formData.productRequirement,
        targetQuantity: Number(formData.targetQuantity),
        targetUnitPriceUSD: Number(formData.targetUnitPriceUSD),
        incoterms: formData.incoterms,
        destinationPort: formData.destinationPort,
        targetTimelineDays: Number(formData.targetTimelineDays),
        specNotes: formData.specNotes,
        techPackFile: techPack || undefined,
      });

      onSubmitRfq(response.rfq);
      setSubmissionResult({
        trackingId: response.trackingId,
        source: response.source,
        message: response.message,
      });
    } catch (err) {
      console.error('RFQ submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div
        id="rfq-modal-container"
        className="relative w-full max-w-2xl bg-[#0e0e0e] text-white rounded-2xl shadow-2xl border border-white/10 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Obsidian Glass Header with Electric Crimson Accent */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#141414]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#e11d48]/15 border border-[#e11d48]/35 flex items-center justify-center text-[#e11d48]">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  {isBn ? 'HANDS & HEAD × RAWx Bot · বাণিজ্যিক আরএফকিউ' : 'HANDS & HEAD × RAWx Bot · Commercial RFQ'}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e11d48]/20 text-[#e11d48] border border-[#e11d48]/35">
                  RAWx Bot JIT
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isBn
                  ? '২২০–৩০০ GSM কম্বড কটন ও ফুল-গ্রেইন লেদার (কোনো সিন্থেটিক PU নয়) · Ready to produce 1,000 meters of any fabric in 3 days'
                  : '220–300 GSM combed cotton · Full-grain leather (zero synthetic PU) · Ready to produce 1,000 meters of any fabric in 3 days'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {submissionResult ? (
          <div className="p-8 text-center space-y-5 my-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#10b981]/20 border border-[#10b981]/40 text-[#10b981] mx-auto flex items-center justify-center shadow-lg shadow-[#10b981]/20">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1">
              <h4 className="text-2xl font-black tracking-tight text-white">
                {isBn ? 'আরএফকিউ সফলভাবে সম্প্রচারিত হয়েছে!' : 'RFQ Broadcast Successful!'}
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {isBn ? (
                  <span>
                    আপনার <strong className="text-white">{formData.productRequirement}</strong> চাহিদাটি যথাযথ উৎপাদন ক্ষমতার সার্টিফাইড কারখানাসমূহে পাঠানো হয়েছে।
                  </span>
                ) : (
                  <span>
                    Your requirement for <strong className="text-white">{formData.productRequirement}</strong> has been transmitted to certified factories with matching capacity.
                  </span>
                )}
              </p>
            </div>

            {/* Tracking ID Badge */}
            <div className="p-4 bg-[#141414] rounded-xl border border-white/10 max-w-md mx-auto text-left space-y-2 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-400">{isBn ? 'ট্র্যাকিং রেফারেন্স:' : 'Tracking Reference:'}</span>
                <span className="font-black text-sm text-[#e11d48] bg-[#e11d48]/10 px-2.5 py-1 rounded-md border border-[#e11d48]/30">
                  {submissionResult.trackingId}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{isBn ? 'লক্ষ্যমাত্রা ভলিউম:' : 'Target Volume:'}</span>
                <span className="text-white font-bold">{toDigits(formData.targetQuantity.toLocaleString())} {isBn ? 'ইউনিট' : 'Units'}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{isBn ? 'টার্গেট একক মূল্য:' : 'Target Unit Price:'}</span>
                <span className="text-white font-bold">${toDigits(formData.targetUnitPriceUSD)} FOB</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>{isBn ? 'ডেলিভারি বন্দর:' : 'Delivery Port:'}</span>
                <span className="text-white font-bold">{formData.destinationPort}</span>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-sans text-slate-400">
                <span className="flex items-center space-x-1 text-[#10b981]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{isBn ? '২৪ ঘণ্টার মধ্যে কারখানার কোটেশন আসবে' : 'Factory bids arriving within 24 hours'}</span>
                </span>
                <span className="text-slate-500">Nexus Data: {submissionResult.source}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setSubmissionResult(null);
                  onClose();
                }}
                className="px-6 py-2.5 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-bold shadow-lg shadow-[#e11d48]/25 cursor-pointer"
              >
                {isBn ? 'বন্ধ করুন ও ট্রেড ডেস্কে পর্যবেক্ষণ করুন' : 'Close & Monitor in Trade Desk'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
            {/* Category & Buyer Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'টার্গেট পণ্য বিভাগ *' : 'Target Product Category *'}
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value as CategoryId })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-[#e11d48] cursor-pointer"
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#121212] text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'আপনার কোম্পানি / ব্র্যান্ডের নাম *' : 'Your Company / Brand Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isBn ? 'যেমন: নর্ডিক রিটেল গ্রুপ' : 'e.g. Nordic Retail Group AB'}
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
                />
              </div>
            </div>

            {/* Product Title / Requirement */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                {isBn ? 'পণ্যের বিবরণ ও প্রয়োজনীয়তা *' : 'Product Specification & Requirement *'}
              </label>
              <input
                type="text"
                required
                placeholder={isBn ? 'যেমন: ২২০–৩০০ GSM কম্বড কটন ইউনিসেক্স ড্রপ-শোল্ডার টি-শার্ট বা ফুল-গ্রেইন লেদার' : 'e.g. 220–300 GSM Combed Cotton Unisex Drop-Shoulder Tee or Full-Grain Leather Goods'}
                value={formData.productRequirement}
                onChange={(e) => setFormData({ ...formData, productRequirement: e.target.value })}
                className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
              />
            </div>

            {/* Target Volume, Unit Price, Timeline */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'অর্ডার ভলিউম (সর্বনিম্ন) *' : 'Order Volume (MOQ) *'}
                </label>
                <input
                  type="number"
                  min={100}
                  step={50}
                  required
                  value={formData.targetQuantity}
                  onChange={(e) => setFormData({ ...formData, targetQuantity: parseInt(e.target.value) || 0 })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#e11d48]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'টার্গেট মূল্য (USD/পিস) *' : 'Target Price (USD/pc) *'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-mono text-xs">$</span>
                  <input
                    type="number"
                    min={0.1}
                    step={0.05}
                    required
                    value={formData.targetUnitPriceUSD}
                    onChange={(e) => setFormData({ ...formData, targetUnitPriceUSD: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#141414] border border-white/10 rounded-xl pl-7 pr-3 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#e11d48]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'টার্গেট লিড টাইম *' : 'Target Lead Time *'}
                </label>
                <select
                  value={formData.targetTimelineDays}
                  onChange={(e) => setFormData({ ...formData, targetTimelineDays: parseInt(e.target.value) || 45 })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#e11d48] cursor-pointer"
                >
                  <option value={30} className="bg-[#141414]">{isBn ? '৩০ দিন (জরুরি)' : '30 Days (Urgent)'}</option>
                  <option value={45} className="bg-[#141414]">{isBn ? '৪৫ দিন (সাধারণ)' : '45 Days (Standard)'}</option>
                  <option value={60} className="bg-[#141414]">{isBn ? '৬০ দিন (বাল্ক অর্ডার)' : '60 Days (Bulk Run)'}</option>
                  <option value={90} className="bg-[#141414]">{isBn ? '৯০ দিন (প্রাক-মৌসুম)' : '90 Days (Pre-Season)'}</option>
                </select>
              </div>
            </div>

            {/* Incoterms & Destination Port */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'ট্রেড ইনকোটার্ম ২০২০' : 'Trade Incoterms 2020'}
                </label>
                <select
                  value={formData.incoterms}
                  onChange={(e) => setFormData({ ...formData, incoterms: e.target.value })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#e11d48] cursor-pointer"
                >
                  <option value="FOB Chattogram Port" className="bg-[#141414]">{isBn ? 'এফওবি চট্টগ্রাম বন্দর (সর্বাধিক ব্যবহৃত)' : 'FOB Chattogram Port (Most Popular)'}</option>
                  <option value="CIF Destination Port" className="bg-[#141414]">{isBn ? 'সিআইএফ গন্তব্য বন্দর (বীমাকৃত ফ্রেইট)' : 'CIF Destination Port (Insured Freight)'}</option>
                  <option value="CFR Destination Port" className="bg-[#141414]">{isBn ? 'সিএফআর খরচ ও ফ্রেইট' : 'CFR Cost & Freight'}</option>
                  <option value="EXW Dhaka Factory" className="bg-[#141414]">{isBn ? 'ইএক্সডাব্লিউ কারখানা ফ্লোর' : 'EXW Factory Floor'}</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'গন্তব্য সমুদ্রবন্দর / বিমানবন্দর *' : 'Destination Seaport / Airport *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isBn ? 'যেমন: রটারডাম, হামবুর্গ, নিউয়ার্ক' : 'e.g. Rotterdam, Hamburg, Newark, Felixstowe'}
                  value={formData.destinationPort}
                  onChange={(e) => setFormData({ ...formData, destinationPort: e.target.value })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
                />
              </div>
            </div>

            {/* Tech-Pack Drag-and-Drop Attachment Section */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5 flex items-center justify-between">
                <span>{isBn ? 'টেক-প্যাক / ডিজাইন স্পেক শীট (PDF, AI, CAD, ZIP)' : 'Tech-Pack / Design Spec Sheet (PDF, AI, CAD, ZIP)'}</span>
                <span className="text-[11px] text-[#e11d48] font-normal">{isBn ? 'দ্রুত কোট পেতে সহায়তা করে' : 'Accelerates Factory Quotes'}</span>
              </label>

              {techPack ? (
                <div className="p-3 bg-[#171717] rounded-xl border border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-[#e11d48]/20 text-[#e11d48] flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{techPack.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {techPack.size} • {isBn ? 'সংযুক্ত টেক-প্যাক' : 'Attached Tech-Pack'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTechPack(null)}
                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
                  }}
                  className="p-4 rounded-xl border-2 border-dashed border-white/15 hover:border-[#e11d48]/50 bg-[#121212] hover:bg-[#161616] text-center cursor-pointer transition-all space-y-1.5"
                >
                  <UploadCloud className="w-6 h-6 text-slate-400 mx-auto" />
                  <div className="text-xs text-slate-300 font-semibold">
                    {isBn ? 'ব্রাউজ করতে ক্লিক করুন বা টেক-প্যাক ফাইল এখানে টেনে আনুন' : 'Click to browse or drag & drop Tech-Pack PDF / Spec'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {isBn ? '২৫ মেগাবাইট পর্যন্ত PDF, AI, DXF ইত্যাদি ফাইল সমর্থিত' : 'Supports PDF, AI, DXF, Techpack spreadsheets up to 25MB'}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                    }}
                  />
                </div>
              )}
            </div>

            {/* Email & Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'ব্যবসায়িক কাজের ইমেইল *' : 'Business Work Email *'}
                </label>
                <input
                  type="email"
                  required
                  placeholder="sourcing.director@apparel.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {isBn ? 'যোগাযোগকারীর নাম' : 'Contact Person Name'}
                </label>
                <input
                  type="text"
                  placeholder={isBn ? 'যেমন: হেনরিক লারসন' : 'e.g. Henrik Larsson'}
                  value={formData.buyerName}
                  onChange={(e) => setFormData({ ...formData, buyerName: e.target.value })}
                  className="w-full bg-[#141414] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                {isBn ? 'নির্দিষ্ট ফ্যাব্রিক, জিএসএম, প্যান্টোন বা ল্যাব-ডিপ নির্দেশাবলী' : 'Specific Fabric, GSM, Pantone, or Lab-Dip Instructions'}
              </label>
              <textarea
                rows={2}
                placeholder={isBn ? 'জিএসএম, কাস্টম প্যান্টোন কোড, ওইকো-টেক্স বা গটস সার্টিফাইড শর্তাবলী উল্লেখ করুন...' : 'Include GSM, custom Pantone TCX codes, OEKO-TEX or GOTS certification mandates...'}
                value={formData.specNotes}
                onChange={(e) => setFormData({ ...formData, specNotes: e.target.value })}
                className="w-full bg-[#141414] border border-white/10 rounded-xl p-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
              />
            </div>

            {/* Value Safeguard Notice */}
            <div className="p-3 bg-[#e11d48]/10 border border-[#e11d48]/25 rounded-xl flex items-start space-x-2.5 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-[#e11d48] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white">{isBn ? 'RAWx Bot নিশ্চিত প্রতিক্রিয়া প্রোটোকল:' : 'RAWx Bot Guaranteed Response Protocol:'}</span>{' '}
                {isBn
                  ? 'আপনার আরএফকিউ HANDS & HEAD × RAWx ট্রেড ক্লিয়ারিংহাউসে জমা হয়। Ready to produce 1,000 meters of any fabric in 3 days।'
                  : 'Your RFQ is routed through HANDS & HEAD × RAWx Bot into verified mills — Ready to produce 1,000 meters of any fabric in 3 days, plus genuine full-grain leather goods with solid brass / 316L–516SS surgical stainless steel hardware (zero synthetic PU).'}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-xs font-bold transition-colors cursor-pointer"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white text-xs font-bold shadow-lg shadow-[#e11d48]/25 hover:shadow-[#e11d48]/40 flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isBn ? 'RAWx Bot-এ সম্প্রচার হচ্ছে...' : 'Broadcasting via RAWx Bot...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{isBn ? 'RAWx Bot-এ আরএফকিউ সম্প্রচার করুন' : 'Broadcast RFQ via RAWx Bot'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
