/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, ReactNode } from 'react';
import { 
  Plus, 
  Trash2, 
  Truck, 
  Zap, 
  MapPin, 
  User, 
  Calendar as CalendarIcon, 
  Package as PackageIcon,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface Address {
  name: string;
  address: string;
  city: string;
  pincode: string;
}

interface PackageItem {
  id: string;
  name: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  declaredValue: number;
}

type DeliveryType = 'STANDARD' | 'EXPRESS';

interface ShipmentForm {
  orderId: string;
  shipmentDate: string;
  deliveryType: DeliveryType;
  sender: Address;
  receiver: Address;
  packages: PackageItem[];
  isFragile: boolean;
  isInsured: boolean;
}

// --- Utilities ---

const generateOrderId = () => `OR-${Math.floor(100000 + Math.random() * 900000)}`;

const INITIAL_PACKAGE: PackageItem = {
  id: '1',
  name: '',
  weight: 0,
  length: 0,
  width: 0,
  height: 0,
  declaredValue: 0
};

// --- Components ---

function InputGroup({ label, children, className = "" }: { label: string, children: ReactNode, className?: string }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function Card({ title, description, children, action }: { title: string, description?: string, children: ReactNode, action?: ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <h2 className="text-lg font-bold text-slate-900 leading-tight">{title}</h2>
          {description && <p className="text-sm text-slate-500 mt-0.5">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [formData, setFormData] = useState<ShipmentForm>({
    orderId: generateOrderId(),
    shipmentDate: new Date().toISOString().split('T')[0],
    deliveryType: 'STANDARD',
    sender: { name: '', address: '', city: '', pincode: '' },
    receiver: { name: '', address: '', city: '', pincode: '' },
    packages: [{ ...INITIAL_PACKAGE }],
    isFragile: false,
    isInsured: false,
  });

  const totals = useMemo(() => {
    return formData.packages.reduce((acc, pkg) => ({
      count: acc.count + 1,
      weight: acc.weight + (Number(pkg.weight) || 0),
      value: acc.value + (Number(pkg.declaredValue) || 0)
    }), { count: 0, weight: 0, value: 0 });
  }, [formData.packages]);

  const addPackage = () => {
    setFormData(prev => ({
      ...prev,
      packages: [...prev.packages, { ...INITIAL_PACKAGE, id: crypto.randomUUID() }]
    }));
  };

  const removePackage = (id: string) => {
    if (formData.packages.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      packages: prev.packages.filter(p => p.id !== id)
    }));
  };

  const updatePackage = (id: string, field: keyof PackageItem, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      packages: prev.packages.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };

  const updateAddress = (section: 'sender' | 'receiver', field: keyof Address, value: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100/50 p-4 md:p-8 font-sans transition-colors duration-500">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Form */}
        <div className="lg:col-span-8 flex flex-col">
          <header className="mb-8">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 mb-2">Create Shipment Details</h1>
            <p className="text-slate-500 font-medium">Generate enterprise-grade logistics documentation and track real-time routing.</p>
          </header>

          {/* Shipment Details */}
          <Card title="Shipment Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Order ID">
                <input 
                  type="text" 
                  value={formData.orderId} 
                  readOnly 
                  className="w-full bg-slate-100 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-600 font-mono tracking-tight cursor-not-allowed"
                />
              </InputGroup>
              <InputGroup label="Shipment Date">
                <div className="relative">
                  <input 
                    type="date" 
                    value={formData.shipmentDate}
                    onChange={(e) => setFormData({...formData, shipmentDate: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                  />
                  <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </InputGroup>
            </div>
            
            <div className="mt-8">
              <InputGroup label="Delivery Type">
                <div className="grid grid-cols-2 gap-4 mt-1">
                  <button 
                    onClick={() => setFormData({...formData, deliveryType: 'STANDARD'})}
                    className={`relative flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all ${
                      formData.deliveryType === 'STANDARD' 
                      ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-500/10' 
                      : 'border-slate-100 bg-white hover:border-slate-200'
                    }`}
                  >
                    <Truck className={`w-6 h-6 mb-2 ${formData.deliveryType === 'STANDARD' ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <span className="font-bold text-slate-900">Standard</span>
                    <span className="text-[10px] uppercase font-bold text-slate-500 mt-1">3-5 Business Days</span>
                    {formData.deliveryType === 'STANDARD' && (
                      <motion.div layoutId="check" className="absolute top-2 right-2 w-2 h-2 bg-indigo-600 rounded-full" />
                    )}
                  </button>
                  <button 
                    onClick={() => setFormData({...formData, deliveryType: 'EXPRESS'})}
                    className={`relative flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all ${
                      formData.deliveryType === 'EXPRESS' 
                      ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-500/10' 
                      : 'border-slate-100 bg-white hover:border-slate-200'
                    }`}
                  >
                    <Zap className={`w-6 h-6 mb-2 ${formData.deliveryType === 'EXPRESS' ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <span className="font-bold text-slate-900">Express</span>
                    <span className="text-[10px] uppercase font-bold text-slate-500 mt-1">1-2 Business Days</span>
                    {formData.deliveryType === 'EXPRESS' && (
                      <motion.div layoutId="check" className="absolute top-2 right-2 w-2 h-2 bg-indigo-600 rounded-full" />
                    )}
                  </button>
                </div>
              </InputGroup>
            </div>
          </Card>

          {/* Sender Details */}
          <Card 
            title="Sender" 
            description="Consignor information details"
          >
            <div className="space-y-6">
              <InputGroup label="Name">
                <div className="relative">
                  <input 
                    placeholder="Full name"
                    value={formData.sender.name}
                    onChange={(e) => updateAddress('sender', 'name', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 pl-10 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </InputGroup>
              <InputGroup label="Address">
                <div className="relative">
                  <input 
                    placeholder="Street address"
                    value={formData.sender.address}
                    onChange={(e) => updateAddress('sender', 'address', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 pl-10 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </InputGroup>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="City">
                  <input 
                    placeholder="City"
                    value={formData.sender.city}
                    onChange={(e) => updateAddress('sender', 'city', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                </InputGroup>
                <InputGroup label="Pincode">
                  <input 
                    placeholder="6-digit PIN"
                    value={formData.sender.pincode}
                    onChange={(e) => updateAddress('sender', 'pincode', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono tracking-widest font-medium"
                  />
                </InputGroup>
              </div>
            </div>
          </Card>

          {/* Receiver Details */}
          <Card 
            title="Receiver" 
            description="Consignee information details"
          >
            <div className="space-y-6">
              <InputGroup label="Name">
                <div className="relative">
                  <input 
                    placeholder="Full name"
                    value={formData.receiver.name}
                    onChange={(e) => updateAddress('receiver', 'name', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 pl-10 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </InputGroup>
              <InputGroup label="Address">
                <div className="relative">
                  <input 
                    placeholder="Street address"
                    value={formData.receiver.address}
                    onChange={(e) => updateAddress('receiver', 'address', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 pl-10 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </InputGroup>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="City">
                  <input 
                    placeholder="City"
                    value={formData.receiver.city}
                    onChange={(e) => updateAddress('receiver', 'city', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                </InputGroup>
                <InputGroup label="Pincode">
                  <input 
                    placeholder="6-digit PIN"
                    value={formData.receiver.pincode}
                    onChange={(e) => updateAddress('receiver', 'pincode', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono tracking-widest font-medium"
                  />
                </InputGroup>
              </div>
            </div>
          </Card>

          {/* Package Information */}
          <Card 
            title="Package Information" 
            action={
              <button 
                onClick={addPackage}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Package
              </button>
            }
          >
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {formData.packages.map((pkg, index) => (
                  <motion.div 
                    key={pkg.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-5 border border-slate-100 rounded-xl bg-slate-50/30 group relative"
                  >
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                       <span className="text-[10px] font-black uppercase text-slate-300">#{index + 1}</span>
                       {formData.packages.length > 1 && (
                         <button 
                          onClick={() => removePackage(pkg.id)}
                          className="p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                       )}
                    </div>
                    
                    <div className="flex items-center gap-3 mb-4 text-slate-700">
                      <PackageIcon className="w-5 h-5 text-indigo-500" />
                      <span className="font-bold tracking-tight">Package {index + 1}</span>
                    </div>

                    <div className="space-y-4">
                      <InputGroup label="Name / Label">
                        <input 
                          placeholder="e.g. Electronics Box"
                          value={pkg.name}
                          onChange={(e) => updatePackage(pkg.id, 'name', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                      </InputGroup>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <InputGroup label="Weight (kg)">
                          <input 
                            type="number"
                            placeholder="0.00"
                            value={pkg.weight || ''}
                            onChange={(e) => updatePackage(pkg.id, 'weight', Number(e.target.value))}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                          />
                        </InputGroup>
                        <InputGroup label="Declared Value (₹)">
                          <input 
                            type="number"
                            placeholder="0.00"
                            value={pkg.declaredValue || ''}
                            onChange={(e) => updatePackage(pkg.id, 'declaredValue', Number(e.target.value))}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                          />
                        </InputGroup>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <InputGroup label="Length (cm)">
                          <input 
                            type="number"
                            placeholder="0"
                            value={pkg.length || ''}
                            onChange={(e) => updatePackage(pkg.id, 'length', Number(e.target.value))}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                          />
                        </InputGroup>
                        <InputGroup label="Width (cm)">
                          <input 
                            type="number"
                            placeholder="0"
                            value={pkg.width || ''}
                            onChange={(e) => updatePackage(pkg.id, 'width', Number(e.target.value))}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                          />
                        </InputGroup>
                        <InputGroup label="Height (cm)">
                          <input 
                            type="number"
                            placeholder="0"
                            value={pkg.height || ''}
                            onChange={(e) => updatePackage(pkg.id, 'height', Number(e.target.value))}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                          />
                        </InputGroup>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="mt-8 pt-8 border-t border-slate-100 flex gap-6">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={formData.isFragile}
                  onChange={(e) => setFormData({...formData, isFragile: e.target.checked})}
                  className="w-5 h-5 rounded border-slate-200 text-indigo-600 focus:ring-indigo-500 transition-all cursor-pointer"
                />
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Fragile Items</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={formData.isInsured}
                  onChange={(e) => setFormData({...formData, isInsured: e.target.checked})}
                  className="w-5 h-5 rounded border-slate-200 text-indigo-600 focus:ring-indigo-500 transition-all cursor-pointer"
                />
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Insurance Required</span>
              </label>
            </div>
          </Card>

          <button className="w-full bg-indigo-600 text-white font-black py-5 px-6 rounded-2xl shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group mt-4">
            Create Shipment <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Right Side: Preview */}
        <div className="lg:col-span-4 lg:sticky lg:top-8 h-fit">
          <label className="text-[12px] font-black uppercase tracking-widest text-slate-400 mb-4 block">Live Preview</label>
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden flex flex-col min-h-[700px]">
            
            <div className="p-10 pb-6 bg-slate-50/50">
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-1">{formData.orderId}</h3>
              <p className="text-sm text-slate-500 font-bold">
                {formData.shipmentDate ? new Date(formData.shipmentDate).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'No date selected'}
              </p>
            </div>

            <div className="flex-1 p-10 space-y-10 overflow-y-auto max-h-[75vh]">
              
              {/* Address Summary */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Sender</label>
                  <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                    {formData.sender.name ? (
                      <>
                        <p className="text-sm font-black text-slate-900 truncate">{formData.sender.name}</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed mt-1 font-medium italic">{formData.sender.address}, {formData.sender.city}</p>
                      </>
                    ) : <span className="text-slate-300 font-black">---</span>}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Receiver</label>
                  <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                    {formData.receiver.name ? (
                      <>
                        <p className="text-sm font-black text-slate-900 truncate">{formData.receiver.name}</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed mt-1 font-medium italic">{formData.receiver.address}, {formData.receiver.city}</p>
                      </>
                    ) : <span className="text-slate-300 font-black">---</span>}
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase flex items-center gap-2 ${
                  formData.deliveryType === 'EXPRESS' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'
                }`}>
                  {formData.deliveryType === 'EXPRESS' ? <Zap className="w-3.5 h-3.5" /> : <Truck className="w-3.5 h-3.5" /> }
                  {formData.deliveryType}
                </span>
                {formData.isFragile && (
                  <span className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-black tracking-widest uppercase flex items-center gap-2 border border-amber-100">
                    <AlertTriangle className="w-3.5 h-3.5" /> Fragile
                  </span>
                )}
                {formData.isInsured && (
                  <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-black tracking-widest uppercase flex items-center gap-2 border border-emerald-100">
                    <ShieldCheck className="w-3.5 h-3.5" /> Insured
                  </span>
                )}
              </div>

              {/* Package List Preview */}
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400">Packages ({formData.packages.length})</label>
                <div className="space-y-3">
                  {formData.packages.map((pkg, idx) => (
                    <motion.div 
                      key={pkg.id} 
                      className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-white shadow-sm hover:border-indigo-200 transition-colors"
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xs font-black ring-4 ring-indigo-500/5">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 leading-none mb-1">{pkg.name || "Untitled Package"}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{(pkg.length || 0)}x{(pkg.width || 0)}x{(pkg.height || 0)} CM</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-slate-900 leading-none mb-1">₹{(pkg.declaredValue || 0).toLocaleString()}</p>
                        <p className="text-[11px] text-indigo-600 font-black uppercase tracking-tighter">{(pkg.weight || 0).toFixed(2)} KG</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Summary Stats */}
              <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white space-y-6 shadow-2xl shadow-indigo-600/30">
                <div className="flex justify-between items-center text-indigo-200/80">
                  <span className="text-[10px] font-black uppercase tracking-widest">Total Packages</span>
                  <span className="font-black text-white">{totals.count}</span>
                </div>
                <div className="flex justify-between items-center text-indigo-200/80">
                  <span className="text-[10px] font-black uppercase tracking-widest">Total weight</span>
                  <span className="font-black text-white">{totals.weight.toFixed(2)} kg</span>
                </div>
                <div className="pt-6 border-t border-indigo-500/30 flex justify-between items-end">
                  <span className="text-[11px] font-black uppercase tracking-widest mb-1.5">Total Declared Value</span>
                  <span className="text-3xl font-black tracking-tighter">₹{totals.value.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Empty State / Prompt */}
            {!formData.sender.name && !formData.receiver.name && (
               <div className="p-10 pt-0">
                  <div className="flex flex-col items-center justify-center p-8 bg-slate-50 rounded-[2rem] border border-slate-100 border-dashed text-center">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Fill the form to see live preview</p>
                  </div>
               </div>
            )}

            {/* Bottom info */}
            <div className="p-10 pt-0 mt-auto">
              <div className="flex items-start gap-3 p-5 bg-slate-50/50 rounded-2xl border border-slate-100">
                <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                  Logistics rates are estimated based on current fuel surcharges. Enterprise insurance coverage applies to all declared shipments.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
