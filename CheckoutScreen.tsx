
import React, { useState, FormEvent, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartItem, CustomerDetails, VerificationRequest, Order } from '../types';
import Card from './Card';
import { useAppContext } from '../App';
import { addFirestoreOrder, updateProductStock } from '../services/firebaseService';

interface CheckoutScreenProps {
    cartItems: CartItem[];
    onPlaceOrder: (customer: CustomerDetails, total: number, paymentMethod: 'PREPAID' | 'COD', orderId: string, screenshotDataUrl?: string, transactionId?: string) => void;
    onVerificationRequest: (request: Omit<VerificationRequest, 'id' | 'requestDate'>) => void;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

const GPayIcon = () => (
    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2 shadow-md border border-gray-100">
        <svg viewBox="0 0 48 48" className="w-full h-full"><path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/><path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"/><path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"/></svg>
    </div>
);

const PhonePeIcon = () => (
    <div className="w-12 h-12 bg-[#5f259f] rounded-2xl flex items-center justify-center p-2 shadow-md">
        <svg viewBox="0 0 24 24" className="w-full h-full" fill="white"><path d="M18.8 4.2C17 2.4 14.6 1.5 12 1.5s-5 .9-6.8 2.7C3.4 6 2.5 8.4 2.5 11s.9 5 2.7 6.8c1.8 1.8 4.2 2.7 6.8 2.7s5-.9 6.8-2.7c1.8-1.8 2.7-4.2 2.7-6.8s-.9-5-2.7-6.8zm-1.1 12.5c-1.5 1.5-3.5 2.3-5.7 2.3s-4.2-.8-5.7-2.3c-1.5-1.5-2.3-3.5-2.3-5.7s.8-4.2 2.3-5.7c1.5-1.5 3.5-2.3 5.7-2.3s4.2.8 5.7 2.3c1.5 1.5 2.3 3.5 2.3 5.7s-.8 4.2-2.3 5.7z"/><path d="M12 6.5c-2.5 0-4.5 2-4.5 4.5s2 4.5 4.5 4.5 4.5-2 4.5-4.5-2-4.5-4.5-4.5zm0 7.5c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3z"/></svg>
    </div>
);

const PaytmIcon = () => (
    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-1.5 shadow-md border border-gray-100">
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/1200px-Paytm_Logo_%28standalone%29.svg.png" className="w-full h-auto object-contain" alt="Paytm" />
    </div>
);

const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ cartItems, onPlaceOrder, onVerificationRequest }) => {
    const navigate = useNavigate();
    const { currentUser } = useAppContext();
    
    const [customer, setCustomer] = useState<CustomerDetails>({
        name: currentUser?.name || '', 
        address: currentUser?.address || '', 
        city: currentUser?.city || '', 
        state: currentUser?.state || '', 
        pincode: currentUser?.pincode || '', 
        phone: currentUser?.phone || '', 
        email: currentUser?.email || '', 
        whatsapp: '',
        landmark: '',
        country: 'India'
    });
    
    const [view, setView] = useState<'details' | 'shipping_payment' | 'payment_selection' | 'manual_verification'>('details');
    const [formError, setFormError] = useState<string | null>(null);
    const [transactionId, setTransactionId] = useState('');
    const [screenshot, setScreenshot] = useState<File | null>(null);
    const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [orderId] = useState(`ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
    
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    const totalAmount = cartItems.reduce((total, item) => {
        const discountedPrice = item.mrp - (item.mrp * item.discountPercentage / 100);
        return total + discountedPrice * item.quantity;
    }, 0);
    const total = totalAmount;

    const hasPhysicalItems = cartItems.some(item => item.productType === 'PHYSICAL');
    const COD_LIMIT = 350;
    const isCodAvailable = hasPhysicalItems && total <= COD_LIMIT;

    const vpa = '919305968628@upi'; 
    const merchantName = 'Digi Khata / Ok-E-Store';
    const transactionNote = `Order ${orderId}`;
    const upiLink = `upi://pay?pa=${vpa}&pn=${encodeURIComponent(merchantName)}&am=${total}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}&bgcolor=ffffff`;

    const processStockDecrement = async () => {
        const stockUpdates = cartItems.map(item => updateProductStock(item.id, -item.quantity));
        await Promise.all(stockUpdates);
    };

    const handleProceedToOptions = (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        if (!customer.name.trim() || !customer.phone.trim()) { setFormError("कृपया नाम और फोन भरें।"); return; }
        if (hasPhysicalItems && (!customer.address?.trim() || !customer.pincode?.trim() || !customer.city?.trim())) { 
            setFormError("कृपया पूरा पता, शहर और पिन कोड भरें।"); 
            return; 
        }
        setView('shipping_payment');
    };

    const handleCodSelection = async () => {
        if (!isCodAvailable) return;
        setIsVerifying(true);
        const newOrder: Order = { 
            id: orderId, items: cartItems, customer: customer, total, date: new Date().toISOString(), status: 'Processing', paymentMethod: 'COD', paymentStatus: 'PENDING' 
        };
        try {
            await addFirestoreOrder(newOrder);
            await processStockDecrement(); // Inventory Logic
            onPlaceOrder(customer, total, 'COD', orderId);
            navigate(`/orders/${orderId}`);
        } catch (error) {
            setFormError("ऑर्डर सेव करने में त्रुटि।");
            setIsVerifying(false);
        }
    };

    const handleUpiAppClick = () => {
        alert("निर्देश: पेमेंट करने के बाद, वापस ऐप में आएं और ट्रांजैक्शन आईडी दर्ज करें।");
        window.location.href = upiLink;
        setView('manual_verification');
    };

    const handleSubmitForVerification = async (e: FormEvent) => {
        e.preventDefault();
        if (transactionId.length < 5 || !screenshot) { setFormError("कृपया ट्रांजैक्शन ID और स्क्रीनशॉट अपलोड करें।"); return; }
        setIsVerifying(true);
        try {
            const screenshotDataUrl = await fileToBase64(screenshot);
            const newOrder: Order = {
                id: orderId, items: cartItems, customer: customer, total: total, date: new Date().toISOString(), status: 'Verification Pending', paymentMethod: 'PREPAID', paymentStatus: 'VERIFICATION_PENDING', transactionId: transactionId, screenshotDataUrl: screenshotDataUrl
            };
            await addFirestoreOrder(newOrder);
            await processStockDecrement(); // Inventory Logic
            onVerificationRequest({
                userName: customer.name, userPhone: customer.phone, userEmail: customer.email, planName: `Order #${orderId}`, planPrice: total, screenshotDataUrl, transactionId, type: 'PRODUCT', orderId: orderId,
            });
            alert("✅ आपका ऑर्डर सबमिट हो गया है!\n\n24 घंटे के भीतर पेमेंट अप्रूवल के बाद आर्डर आगे बढ़ाया जाएगा।");
            onPlaceOrder(customer, total, 'PREPAID', orderId, screenshotDataUrl, transactionId);
            navigate(`/orders/${orderId}`);
        } catch (err) { 
            setFormError("डेटा सेव करने में विफल।"); 
            setIsVerifying(false); 
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setScreenshot(e.target.files[0]);
            const preview = await fileToBase64(e.target.files[0]);
            setScreenshotPreview(preview);
        }
    };

    return (
        <Card className="animate-fade-in relative min-h-[500px] border-orange-500/30 overflow-hidden !p-0">
            {view !== 'details' && (
                <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6 text-center border-b border-white/10">
                    <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                        <span className="text-orange-200">Easy</span> & Secure
                    </h2>
                    <h3 className="text-xl sm:text-2xl font-black text-white mt-1 uppercase tracking-tighter">UPI Payment</h3>
                    <div className="flex items-center justify-center gap-2 mt-3 text-white/90">
                        <span className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                        </span>
                        <p className="text-[10px] sm:text-xs font-bold font-hindi">UPI, PhonePe, Paytm, GPay आदि</p>
                    </div>
                </div>
            )}

            <div className="p-6 sm:p-8">
                {view === 'details' ? (
                    <form onSubmit={handleProceedToOptions} className="max-w-md mx-auto space-y-4 text-left">
                        <h2 className="text-2xl font-hindi font-black text-center mb-6 text-orange-500">शिपिंग विवरण</h2>
                        <input placeholder="पूरा नाम / Full Name" value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} className="w-full bg-white/10 p-4 rounded-xl border border-white/10 text-white" required />
                        <input placeholder="मोबाइल नंबर / Mobile Number" type="tel" value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})} className="w-full bg-white/10 p-4 rounded-xl border border-white/10 text-white" required maxLength={10} />
                        
                        {hasPhysicalItems && (
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3 animate-fade-in shadow-inner">
                                <p className="text-[10px] text-orange-400 font-black uppercase tracking-[0.2em]">Address Details</p>
                                <textarea placeholder="मकान नंबर, गली, मोहल्ला" value={customer.address} onChange={e => setCustomer({...customer, address: e.target.value})} className="w-full bg-black/40 p-3 rounded-xl border border-white/10 text-white h-20 outline-none focus:border-orange-500" required />
                                <input placeholder="प्रसिद्ध स्थान / Landmark" value={customer.landmark} onChange={e => setCustomer({...customer, landmark: e.target.value})} className="w-full bg-black/40 p-3 rounded-xl border border-white/10 text-white" />
                                <div className="grid grid-cols-2 gap-4">
                                    <input placeholder="शहर / City" value={customer.city} onChange={e => setCustomer({...customer, city: e.target.value})} className="bg-black/40 p-3 rounded-xl border border-white/10 text-white" required />
                                    <input placeholder="पिन कोड / Pincode" value={customer.pincode} onChange={e => setCustomer({...customer, pincode: e.target.value})} className="bg-black/40 p-3 rounded-xl border border-white/10 text-white" required maxLength={6} />
                                </div>
                            </div>
                        )}

                        {formError && <p className="text-red-400 text-center font-bold text-sm bg-red-900/20 p-2 rounded">{formError}</p>}
                        <button type="submit" className="w-full py-5 bg-gradient-to-r from-orange-600 to-red-600 text-white font-black rounded-2xl uppercase shadow-xl mt-4 border-b-4 border-red-800">आगे बढ़ें &rarr;</button>
                    </form>
                ) : view === 'shipping_payment' ? (
                    <div className="text-center space-y-6 max-w-sm mx-auto py-4 animate-fade-in">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mb-6">
                            <p className="text-xs text-gray-400 uppercase font-black mb-1">Payable Amount</p>
                            <p className="text-4xl font-black text-white">₹{total}</p>
                        </div>

                        <button onClick={() => setView('payment_selection')} className="w-full p-6 bg-gradient-to-br from-indigo-900 via-slate-900 to-black rounded-[2.5rem] border border-indigo-500/30 shadow-2xl flex items-center justify-between group hover:border-indigo-400 transition-all relative overflow-hidden">
                            <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="text-left relative z-10">
                                <p className="font-black text-white text-lg">Online Payment</p>
                                <p className="text-indigo-300 text-[10px] font-bold uppercase tracking-widest">Fast Delivery ⚡</p>
                            </div>
                            <div className="flex gap-1 relative z-10">
                                <span className="text-xs font-black bg-white text-black px-2 py-1 rounded">UPI</span>
                            </div>
                        </button>

                        {hasPhysicalItems && (
                            <button 
                                onClick={handleCodSelection} 
                                disabled={!isCodAvailable || isVerifying} 
                                className={`w-full p-6 bg-white/5 rounded-[2.5rem] border border-white/10 flex items-center justify-between group transition-all ${isCodAvailable ? 'hover:bg-white/10' : 'opacity-40 cursor-not-allowed'}`}
                            >
                                <div className="text-left">
                                    <p className="font-black text-white text-lg">Cash on Delivery</p>
                                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Pay at Doorstep 🏠</p>
                                </div>
                                <span className="text-2xl">💵</span>
                            </button>
                        )}
                        
                        <button onClick={() => setView('details')} className="text-[10px] font-black text-gray-500 uppercase tracking-widest hover:text-white transition-colors underline">विवरण बदलें / Change Details</button>
                    </div>
                ) : view === 'payment_selection' ? (
                    <div className="text-center animate-fade-in max-w-md mx-auto space-y-8 py-4">
                        <div className="bg-slate-900 border-2 border-orange-500/40 rounded-[3rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                            <p className="text-[10px] text-orange-400 font-black mb-6 uppercase tracking-[0.3em]">Select Your UPI App</p>
                            <div className="grid grid-cols-3 gap-6 mb-10">
                                <button onClick={handleUpiAppClick} className="flex flex-col items-center gap-2 group"><GPayIcon /><span className="text-[8px] font-black uppercase text-gray-400 group-hover:text-white">G-Pay</span></button>
                                <button onClick={handleUpiAppClick} className="flex flex-col items-center gap-2 group"><PhonePeIcon /><span className="text-[8px] font-black uppercase text-gray-400 group-hover:text-white">PhonePe</span></button>
                                <button onClick={handleUpiAppClick} className="flex flex-col items-center gap-2 group"><PaytmIcon /><span className="text-[8px] font-black uppercase text-gray-400 group-hover:text-white">Paytm</span></button>
                            </div>
                            <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                                <div className="relative flex justify-center"><span className="bg-slate-900 px-4 text-[10px] font-black text-gray-500 uppercase">Or Scan To Pay</span></div>
                            </div>
                            <div className="flex flex-col items-center justify-center space-y-4 bg-white/5 p-6 rounded-3xl border border-white/5">
                                <div className="bg-white p-3 rounded-2xl shadow-2xl ring-4 ring-orange-500/20"><img src={qrCodeUrl} alt="Payment QR" className="w-48 h-48 object-contain" /></div>
                                <div className="text-center"><p className="text-[10px] text-gray-400 font-bold uppercase mb-1 tracking-widest">Pay Securely</p><p className="text-2xl font-black text-white">₹{total}</p></div>
                            </div>
                        </div>
                        <button onClick={() => setView('manual_verification')} className="w-full py-5 bg-green-600 text-white font-black rounded-2xl uppercase shadow-2xl border-b-4 border-green-800 animate-pulse">I Have Paid - Proceed ✅</button>
                        <button onClick={() => setView('shipping_payment')} className="text-xs font-bold text-gray-500 underline uppercase tracking-widest">Back to Methods</button>
                    </div>
                ) : (
                    <div className="animate-fade-in max-w-md mx-auto text-center space-y-6">
                        <div className="bg-green-600/10 p-6 rounded-[2.5rem] border border-green-500/30">
                            <h3 className="text-lg font-black text-green-400 mb-2 uppercase tracking-tight">सत्यापन (Verification)</h3>
                            <p className="text-white font-hindi text-xs opacity-80">कृपया 12-अंकीय ट्रांजेक्शन आईडी (UTR) और पेमेंट का स्क्रीनशॉट यहाँ अपलोड करें।</p>
                        </div>
                        <form onSubmit={handleSubmitForVerification} className="space-y-5 text-left">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 ml-2 uppercase tracking-widest">Transaction ID / UTR Number</label>
                                <input value={transactionId} onChange={e => setTransactionId(e.target.value.replace(/\D/g, ''))} placeholder="Enter 12 Digit Number" className="w-full bg-black/40 p-4 rounded-xl border border-white/10 text-white font-mono text-center tracking-[0.2em] focus:border-green-500 outline-none" required maxLength={12} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <button type="button" onClick={() => galleryInputRef.current?.click()} className="flex flex-col items-center justify-center py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 gap-1"><span className="text-xl">🖼️</span><span className="text-[9px] font-black uppercase text-gray-400">Gallery</span></button>
                                <button type="button" onClick={() => cameraInputRef.current?.click()} className="flex flex-col items-center justify-center py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 gap-1"><span className="text-xl">📸</span><span className="text-[9px] font-black uppercase text-gray-400">Camera</span></button>
                            </div>
                            <input type="file" accept="image/*" ref={galleryInputRef} onChange={handleFileChange} className="hidden" />
                            <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} onChange={handleFileChange} className="hidden" />
                            {screenshotPreview && (
                                <div className="relative group rounded-2xl overflow-hidden border-2 border-green-500/50 shadow-2xl">
                                    <img src={screenshotPreview} className="w-full h-40 object-contain bg-black" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><button type="button" onClick={() => {setScreenshot(null); setScreenshotPreview(null);}} className="bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-black uppercase shadow-lg">Remove</button></div>
                                </div>
                            )}
                            <button type="submit" disabled={isVerifying} className="w-full py-5 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-black rounded-2xl uppercase shadow-2xl border-b-4 border-green-800 mt-6">{isVerifying ? 'Processing...' : 'Submit Verification ✅'}</button>
                        </form>
                        <button onClick={() => setView('payment_selection')} className="text-xs font-bold text-gray-500 uppercase tracking-widest underline">Back to Payment Page</button>
                    </div>
                )}
            </div>
            <div className="bg-black/60 p-4 border-t border-white/5 flex items-center justify-center gap-6">
                <div className="flex items-center gap-1.5 opacity-80"><span className="text-xs">🛡️</span><span className="text-[10px] font-black uppercase text-green-500 tracking-wider">100% SECURE</span></div>
                <div className="flex items-center gap-1.5 opacity-80"><span className="text-xs">✅</span><span className="text-[10px] font-black uppercase text-green-500 tracking-wider">VERIFY</span></div>
                <div className="flex items-center gap-1.5 opacity-80"><span className="text-xs">🔒</span><span className="text-[10px] font-black uppercase text-green-500 tracking-wider">SAFE PAYMENT</span></div>
            </div>
        </Card>
    );
};

export default CheckoutScreen;
