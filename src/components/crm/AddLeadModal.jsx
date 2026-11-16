import React, { useState } from 'react';
import { 
  Plus, X, Search, Phone, User, Mail, Globe, 
  MapPin, Briefcase, Calendar, Users, ChevronDown, RefreshCw, ShoppingBag, Activity, MessageSquare,
  FileText
} from 'lucide-react';

const COUNTRY_CODES = [
  { code: '+91', label: '🇮🇳 India' },
  { code: '+1', label: '🇺🇸 USA' },
  { code: '+44', label: '🇬🇧 UK' },
  { code: '+971', label: '🇦🇪 UAE' },
  { code: '+65', label: '🇸🇬 Singapore' },
  { code: '+61', label: '🇦🇺 Australia' },
  { code: '+1', label: '🇨🇦 Canada' },
  { code: '+49', label: '🇩🇪 Germany' },
  { code: '+33', label: '🇫🇷 France' },
  { code: 'others', label: '🌍 Others' },
];

const AddLeadModal = ({ isOpen, onClose, onAdd, pocs = {} }) => {
  const [formData, setFormData] = useState({
    phone: '',
    countryCode: '+91',
    customerName: '',
    email: '',
    source: '',
    apartment: '',
    society: '',
    services: [], // Changed from serviceRequested to services array
    otherService: '',
    ec: '', // Added EC field
    acqPOC: '',
    docsSubmitted: false,
    notes: '',
    docSource: '',
    customDocSource: '',
    acquisitionDate: new Date().toISOString().split('T')[0],
    priority: 'Low'
  });

  // Reset form when modal opens to prevent accidental data persistence or auto-saving issues
  React.useEffect(() => {
    if (isOpen) {
      setFormData({
        phone: '',
        countryCode: '+91',
        customerName: '',
        email: '',
        source: '',
        apartment: '',
        society: '',
        services: [],
        otherService: '',
        ec: '',
        acqPOC: '',
        docsSubmitted: false,
        notes: '',
        docSource: '',
        customDocSource: '',
        acquisitionDate: new Date().toISOString().split('T')[0],
        priority: 'Low'
      });
      setApartmentSearch('');
    }
  }, [isOpen]);

  const [apartmentSearch, setApartmentSearch] = useState('');
  const [showApartmentList, setShowApartmentList] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.services.length === 0) {
      alert('Please select at least one service.');
      return;
    }
    if (formData.services.includes('Correction') && !formData.notes.trim()) {
      alert('Notes / description is mandatory when Correction is selected as a service.');
      return;
    }
    // For backward compatibility and multiple services support
    const serviceRequested = formData.services.includes('Others') 
      ? [...formData.services.filter(s => s !== 'Others'), formData.otherService].filter(Boolean).join(', ')
      : formData.services.join(', ');

    const finalDocSource = formData.docSource === 'others' ? formData.customDocSource.trim() : formData.docSource;

    const isCorrectionOnly = formData.services.length === 1 && formData.services.includes('Correction');
    onAdd({
      ...formData,
      society: formData.apartment || formData.society,
      serviceRequested: serviceRequested,
      docSource: finalDocSource,
      ...(isCorrectionOnly ? {
        serviceStatus: 'Correction',
        correctionStage: 'Apply',
        correctionDate: new Date().toISOString(),
      } : {}),
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (formData.countryCode === '+91') {
      value = value.slice(0, 10);
    }
    setFormData(prev => ({ ...prev, phone: value }));
  };

  const filteredApartments = (pocs.apartments || [])
    .filter(opt => opt.toLowerCase().includes(apartmentSearch.toLowerCase()))
    .sort((a, b) => a.localeCompare(b));

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-white animate-in zoom-in-95 slide-in-from-bottom-2 duration-500 flex flex-col no-scrollbar">
        
        {/* Header */}
        <div className="px-12 pt-12 pb-8 flex justify-between items-start border-b border-slate-50 sticky top-0 bg-white/80 backdrop-blur-md z-10">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Add Lead</h2>
            <p className="text-slate-500 font-medium">Initialize a new property service request</p>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 bg-slate-50 hover:bg-red-50 hover:text-red-600 text-slate-400 transition-all rounded-2xl flex items-center justify-center group"
          >
            <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-12 py-10 space-y-10">
          
          {/* Section 1: Contact & Identity */}
          <div className="space-y-6">
             <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-primary rounded-full" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest italic">Primary Identification</h3>
             </div>
             
             <div className="grid md:grid-cols-2 gap-8">
                {/* Phone Number */}
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Phone size={10} /> Phone Number <span className="text-red-500">*</span>
                   </label>
                   <div className="flex gap-3">
                      <div className="w-[120px] relative">
                         <select 
                            name="countryCode"
                            value={formData.countryCode}
                            onChange={handleChange}
                            className="w-full pl-4 pr-8 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900 appearance-none cursor-pointer"
                         >
                            {COUNTRY_CODES.map(c => (
                              <option key={c.code} value={c.code}>{c.label}</option>
                            ))}
                         </select>
                         <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                      <div className="flex-1 relative group">
                         <input 
                            name="phone"
                            value={formData.phone}
                            onChange={handlePhoneChange}
                            required
                            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900"
                            placeholder="Mobile number"
                         />
                      </div>
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <User size={10} /> Name <span className="text-red-500">*</span>
                   </label>
                   <input 
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleChange}
                      required
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900"
                      placeholder="Enter full name"
                   />
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Mail size={10} /> Email (Optional)
                   </label>
                   <input 
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900"
                      placeholder="Enter email ID"
                   />
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <ShoppingBag size={10} /> Priority
                   </label>
                   <select 
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900 appearance-none cursor-pointer"
                   >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                   </select>
                </div>
             </div>
          </div>

          {/* Section 2: Origin & Service */}
          <div className="space-y-6 pt-4 border-t border-slate-50">
             <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest italic">Source & Service Details</h3>
             </div>
             <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Globe size={10} /> Source
                   </label>
                   <select name="source" value={formData.source} onChange={handleChange} required className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-900 appearance-none cursor-pointer">
                      <option value="">Select lead source</option>
                      <option value="Direct">Direct</option>
                      <option value="Referral">Referral</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Partner">Partner</option>
                   </select>
                </div>

                <div className="space-y-2 lg:col-span-1 relative">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <MapPin size={10} /> Apartment <span className="text-red-500">*</span>
                   </label>
                   <div className="relative">
                      <Search size={14} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                         value={formData.apartment || apartmentSearch}
                         onChange={(e) => {
                            setApartmentSearch(e.target.value);
                            setFormData(prev => ({ ...prev, apartment: e.target.value }));
                            setShowApartmentList(true);
                         }}
                         onClick={() => setShowApartmentList(true)}
                         onBlur={() => setTimeout(() => setShowApartmentList(false), 200)}
                         required
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-900"
                         placeholder="Search or enter apartment"
                      />
                      
                      {showApartmentList && filteredApartments.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 max-h-[200px] overflow-y-auto no-scrollbar py-2">
                           {filteredApartments.map(apt => (
                              <button 
                                 key={apt}
                                 type="button"
                                 onClick={() => {
                                    setFormData(prev => ({ ...prev, apartment: apt }));
                                    setApartmentSearch(apt);
                                    setShowApartmentList(false);
                                 }}
                                 className="w-full px-6 py-3 text-left hover:bg-slate-50 text-sm font-bold text-slate-700 transition-colors"
                              >
                                 {apt}
                              </button>
                           ))}
                        </div>
                      )}
                   </div>
                </div>

                <div className="space-y-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <FileText size={10} /> EC Number
                   </label>
                   <input 
                     name="ec"
                     value={formData.ec}
                     onChange={handleChange}
                     className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-900 text-sm"
                     placeholder="Enter EC Number (if available)..."
                   />
                </div>

                <div className="space-y-4 lg:col-span-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                     <Briefcase size={10} /> Services Required (Select Multiple) <span className="text-red-500">*</span>
                   </label>
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {[
                        'Ekatha', 'Katha Transfer (Combo)', 'New Katha (Combo)',
                        'Bescom', 'MOU', 'MODT Cancellation', 'Property Registration', 'Correction', 'Others'
                      ].map(service => (
                        <button
                          key={service}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              services: prev.services.includes(service)
                                ? prev.services.filter(s => s !== service)
                                : [...prev.services, service]
                            }));
                          }}
                          className={`px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border ${
                            formData.services.includes(service)
                              ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200'
                              : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                          }`}
                        >
                          {service}
                        </button>
                      ))}
                   </div>

                   {formData.services.includes('Others') && (
                     <div className="animate-in slide-in-from-top-2 duration-300">
                        <input 
                           name="otherService"
                           value={formData.otherService}
                           onChange={handleChange}
                           required={formData.services.includes('Others')}
                           className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-blue-100 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-900 text-sm"
                           placeholder="Please specify other service..."
                        />
                     </div>
                   )}
                </div>
              </div>
          </div>

          {/* Section 3: Assignment & Date */}
          <div className="space-y-6 pt-4 border-t border-slate-50">
             <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-purple-500 rounded-full" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest italic">Assignment & Timeline</h3>
             </div>
             
             <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Acquisition POC</label>
                   <div className="relative">
                      <select name="acqPOC" value={formData.acqPOC} onChange={handleChange} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all font-bold text-slate-900 appearance-none cursor-pointer">
                         <option value="">Select acquisition POC</option>
                         {pocs.acquisition?.map(name => (
                            <option key={name} value={name}>{name}</option>
                         ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <FileText size={10} /> Document Source (Optional)
                   </label>
                   <div className="relative">
                      <select 
                         name="docSource"
                         value={formData.docSource}
                         onChange={handleChange}
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all font-bold text-slate-900 appearance-none cursor-pointer"
                      >
                         <option value="">Select doc source</option>
                         <option value="ajay whatsapp">Ajay Whatsapp</option>
                         <option value="rakshith whatsapp">Rakshith Whatsapp</option>
                         <option value="mail">Mail</option>
                         <option value="physical">Physical</option>
                         <option value="others">Others</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                   </div>
                </div>

                {formData.docSource === 'others' && (
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={10} /> Custom Doc Source
                     </label>
                     <input 
                        name="customDocSource"
                        value={formData.customDocSource}
                        onChange={handleChange}
                        className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all font-bold text-slate-900 text-sm"
                        placeholder="Please specify custom doc source..."
                     />
                  </div>
                )}

                {/* Removed Service Acquisition POC as per request */}

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date of Acquisition</label>
                   <div className="relative">
                      <Calendar size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input 
                         type="date"
                         name="acquisitionDate"
                         value={formData.acquisitionDate}
                         onChange={handleChange}
                         required
                         className="w-full pl-16 pr-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:bg-white focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all font-bold text-slate-900"
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <MessageSquare size={10} /> Notes {formData.services.includes('Correction') ? <span className="text-red-500">* Required for Correction</span> : '(Optional)'}
                   </label>
                   <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      className={`w-full px-6 py-4 rounded-2xl bg-slate-50 border ${formData.services.includes('Correction') ? 'border-amber-300 focus:ring-amber-500/10 focus:border-amber-500' : 'border-slate-100 focus:ring-purple-500/10 focus:border-purple-500'} focus:bg-white focus:ring-4 outline-none transition-all font-bold text-slate-900 min-h-[100px] resize-none`}
                      placeholder={formData.services.includes('Correction') ? 'Describe the correction required (mandatory)...' : 'Add any specific requirements or context...'}
                   />
                </div>
             </div>
          </div>

          {/* Footer Actions */}
          <div className="flex gap-4 pt-10 border-t border-slate-100">
             <button 
                type="button" 
                onClick={() => setFormData({
                  phone: '',
                  countryCode: '+91',
                  customerName: '',
                  email: '',
                  source: '',
                  apartment: '',
                  society: '',
                  services: [],
                  otherService: '',
                  ec: '',
                  acqPOC: '',
                  docsSubmitted: false,
                  docSource: '',
                  customDocSource: '',
                  notes: '',
                  acquisitionDate: new Date().toISOString().split('T')[0],
                  priority: 'Low'
                })}
                className="px-12 py-5 text-slate-400 font-black text-xs uppercase tracking-widest hover:bg-slate-50 rounded-[1.5rem] transition-all flex items-center gap-2"
             >
                <RefreshCw size={14} /> Clear
             </button>
             <button 
                type="submit"
                className="flex-1 bg-slate-900 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-slate-300 hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] transition-all text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3"
             >
                <Plus size={20} /> Add Lead
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddLeadModal;

