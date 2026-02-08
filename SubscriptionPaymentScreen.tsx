
import React, { useState, FormEvent, useRef } from 'react';
import Card from './Card';
import { SubscriptionPlan, VerificationRequest, UserProfile } from '../types';
import { useAppContext } from '../App';

// --- HIGH QUALITY BRAND ICONS ---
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

interface SubscriptionPaymentScreenProps {
    plan: (SubscriptionPlan & { autoRenew: boolean }) | null;
    userProfile: UserProfile | null;
    onVerificationRequest: (request: Omit<VerificationRequest, 'id' | 'requestDate'>) => void;
    onBack: () => void;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

const SubscriptionPaymentScreen: React.FC<SubscriptionPaymentScreenProps> = ({ plan, userProfile, onVerificationRequest, onBack }) => {
    const { currentUser } = useAppContext();
    const [userName, setUserName] = useState(userProfile?.name || '');
    const [userPhone, setUserPhone] = useState(currentUser?.phone || '');
    const [transactionId, setTransactionId] = useState('');
    const [screenshot, setScreenshot] = useState<File | null>(null);
    const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [error, setError] = useState('');
    const [showVerificationForm, setShowVerificationForm] = useState(false);
    
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    if (!plan) return <Card className="text-center"><p>No plan selected.</p><button onClick={onBack}>Go Back</button></Card>;

    const vpa = '919305968628@upi'; 
    const merchantName = 'Digi Khata / Ok-E-Store';
    const transactionNote = `Plan: ${plan.name}`;
    const amount = plan.price.toString();
    const upiLink = `upi://pay?pa=${vpa}&pn=${encodeURIComponent(merchantName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}&bgcolor=ffffff`;

    const handlePaymentClick = () => {
        window.location.href = upiLink;
        setShowVerificationForm(true);
        alert("निर्देश: पेमेंट करने के बाद, वापस ऐप में आएं और UTR नंबर दर्ज करें।");
    };

    const handleSubmitForVerification = async (e: FormEvent) => {
        e.preventDefault();
        if (transactionId.length < 10 || !screenshot) { setError("विवरण सही से भरें (UTR और स्क्रीनशॉट)।"); return; }
        setIsVerifying(true);
        try {
            const screenshotDataUrl = await fileToBase64(screenshot);
            alert("✅ आपका अनुरोध प्राप्त हो गया है!\n\n24 घंटे के भीतर पेमेंट अप्रूवल के बाद आपका प्लान एक्टिवेट कर दिया जाएगा।");
            onVerificationRequest({ 
                userName, userPhone, userEmail: currentUser?.email || '', 
                planName: plan.name, planPrice: plan.price, 
                screenshotDataUrl, transactionId, type: 'SUBSCRIPTION', 
                autoRenew: plan.autoRenew 
            });
        } catch (err) { setError("विफल।"); setIsVerifying(false); }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setScreenshot(e.target.files[0]);
            const preview = await fileToBase64(e.target.files[0]);
            setScreenshotPreview(preview);
        }
    };

    return (
        <Card className="animate-fade-in relative border-orange-500/30 overflow-hidden !p-0">
            {/* High Trust Header */}
            <div className="bg-gradient-to-r from-orange-600 to-red-600 p-8 text-center border-b border-white/10">
                <h2 className="text-3xl font-black text-white leading-tight">
                    <span className="text-orange-200">Easy</span> & Secure
                </h2>
                <h3 className="text-2xl font-black text-white mt-1 uppercase tracking-tighter">UPI Payment</h3>
                <div className="flex items-center justify-center gap-2 mt-4 text-white/90">
                    <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                    </span>
                    <p className="text-xs font-black font-hindi tracking-wide uppercase">UPI, PhonePe, Paytm, GPay आदि</p>
                </div>
            </div>

            <div className="p-6 sm:p-10">
                <button onClick={onBack} className="absolute top-4 left-4 bg-black/20 p-2 rounded-full text-white hover:bg-black/40 transition z-20">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                </button>

                <div className="text-center max-w-md mx-auto space-y-8">
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1">Unlocking Premium</p>
                        <h2 className="text-xl font-hindi font-black text-white">{plan.name} - <span className="text-orange-500">₹{plan.price}</span></h2>
                    </div>

                    {!showVerificationForm ? (
                        <div className="space-y-8 animate-fade-in">
                            <div className="bg-slate-900 border-2 border-orange-500/40 rounded-[3rem] p-8 shadow-2xl">
                                <p className="text-[10px] text-orange-400 font-black mb-6 uppercase tracking-[0.3em]">Choose Your UPI App</p>
                                <div className="grid grid-cols-3 gap-6 mb-10">
                                    <button onClick={handlePaymentClick} className="flex flex-col items-center gap-2 group transition-transform hover:scale-110">
                                        <GPayIcon /><span className="text-[8px] font-black uppercase text-gray-400 group-hover:text-white">G-Pay</span>
                                    </button>
                                    <button onClick={handlePaymentClick} className="flex flex-col items-center gap-2 group transition-transform hover:scale-110">
                                        <PhonePeIcon /><span className="text-[8px] font-black uppercase text-gray-400 group-hover:text-white">PhonePe</span>
                                    </button>
                                    <button onClick={handlePaymentClick} className="flex flex-col items-center gap-2 group transition-transform hover:scale-110">
                                        <PaytmIcon /><span className="text-[8px] font-black uppercase text-gray-400 group-hover:text-white">Paytm</span>
                                    </button>
                                </div>

                                <div className="relative mb-8">
                                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                                    <div className="relative flex justify-center"><span className="bg-slate-900 px-4 text-[10px] font-black text-gray-500 uppercase">Or Scan To Unlock</span></div>
                                </div>

                                <div className="flex flex-col items-center justify-center space-y-4">
                                    <div className="bg-white p-3 rounded-2xl shadow-2xl ring-4 ring-orange-500/20">
                                        <img src={qrCodeUrl} alt="Digi Khata Payment QR" className="w-48 h-48 object-contain" />
                                    </div>
                                    <p className="text-xs text-yellow-400 font-black animate-pulse uppercase tracking-widest">Pay ₹{plan.price} & Active VIP</p>
                                </div>
                            </div>

                            <button onClick={() => setShowVerificationForm(true)} className="w-full py-5 bg-green-600 text-white font-black rounded-2xl uppercase shadow-2xl hover:bg-green-500 transition-all border-b-4 border-green-800">
                                Payment Done? Click Here ✅
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmitForVerification} className="space-y-5 text-left animate-fade-in">
                            <div className="bg-orange-600/10 p-5 rounded-3xl border border-orange-500/20 text-center mb-6">
                                <p className="text-xs text-orange-200 font-hindi">कृपया UTR नंबर और स्क्रीनशॉट अपलोड करें ताकि हम आपके प्लान को तुरंत एक्टिवेट कर सकें।</p>
                            </div>
                            
                            <div className="space-y-4">
                                <input value={userName} onChange={e => setUserName(e.target.value)} placeholder="आपका नाम / Your Name" className="w-full bg-black/40 p-4 rounded-xl border border-white/10 text-white outline-none focus:border-orange-500" required />
                                <input value={userPhone} onChange={e => setUserPhone(e.target.value.replace(/\D/g, ''))} placeholder="व्हाट्सएप नंबर / Mobile No." className="w-full bg-black/40 p-4 rounded-xl border border-white/10 text-white outline-none focus:border-orange-500" required maxLength={10} />
                                <input value={transactionId} onChange={e => setTransactionId(e.target.value.replace(/\D/g, ''))} placeholder="Transaction ID (12 Digits)" className="w-full bg-black/40 p-4 rounded-xl border border-white/10 text-white font-mono text-center tracking-[0.2em] focus:border-green-500 outline-none" required maxLength={12} />
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <button type="button" onClick={() => galleryInputRef.current?.click()} className="flex flex-col items-center justify-center py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all gap-1">
                                    <span className="text-xl">🖼️</span>
                                    <span className="text-[9px] font-black uppercase text-gray-400">Gallery</span>
                                </button>
                                <button type="button" onClick={() => cameraInputRef.current?.click()} className="flex flex-col items-center justify-center py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all gap-1">
                                    <span className="text-xl">📸</span>
                                    <span className="text-[9px] font-black uppercase text-gray-400">Camera</span>
                                </button>
                            </div>
                            <input type="file" accept="image/*" ref={galleryInputRef} onChange={handleFileChange} className="hidden" />
                            <input type="file" accept="image/*" capture="environment" ref={cameraInputRef} onChange={handleFileChange} className="hidden" />
                            
                            {screenshotPreview && (
                                <div className="relative group rounded-2xl overflow-hidden border-2 border-green-500/50 shadow-2xl mt-2">
                                    <img src={screenshotPreview} className="w-full h-40 object-contain bg-black" />
                                </div>
                            )}

                            {error && <p className="text-red-400 text-center font-bold text-sm bg-red-900/20 p-2 rounded">{error}</p>}
                            
                            <button type="submit" disabled={isVerifying} className="w-full py-5 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-black rounded-2xl uppercase shadow-2xl border-b-4 border-green-800 mt-6">
                                {isVerifying ? 'Verifying...' : 'सत्यापन अनुरोध भेजें ✅'}
                            </button>
                            
                            <button type="button" onClick={() => setShowVerificationForm(false)} className="w-full text-center text-xs text-gray-400 underline uppercase font-black tracking-widest pt-2">वापस जाएं / Go Back</button>
                        </form>
                    )}
                </div>
            </div>

            {/* Trust Badges */}
            <div className="bg-black/40 p-4 border-t border-white/5 flex items-center justify-center gap-6">
                <div className="flex items-center gap-1.5 opacity-80"><span className="text-xs">🛡️</span><span className="text-[10px] font-black uppercase text-green-500 tracking-wider">100% SECURE</span></div>
                <div className="flex items-center gap-1.5 opacity-80"><span className="text-xs">✅</span><span className="text-[10px] font-black uppercase text-green-500 tracking-wider">VERIFY</span></div>
                <div className="flex items-center gap-1.5 opacity-80"><span className="text-xs">🔒</span><span className="text-[10px] font-black uppercase text-green-500 tracking-wider">SAFE PAYMENT</span></div>
            </div>
        </Card>
    );
};

export default SubscriptionPaymentScreen;
