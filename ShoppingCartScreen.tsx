
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartItem } from '../types';
import Card from './Card';
import { useAppContext } from '../App';

interface ShoppingCartScreenProps {
    cartItems: CartItem[];
    onUpdateQuantity: (productId: string, color: string, newQuantity: number, size?: string) => void;
    onRemoveItem: (productId: string, color: string, size?: string) => void;
}

const ShoppingCartScreen: React.FC<ShoppingCartScreenProps> = ({ cartItems, onUpdateQuantity, onRemoveItem }) => {
    const navigate = useNavigate();
    const { isAuthenticated, showAuth, t } = useAppContext();

    const totalAmount = cartItems.reduce((total, item) => {
        const discountedPrice = item.mrp - (item.mrp * item.discountPercentage / 100);
        return total + discountedPrice * item.quantity;
    }, 0);
    
    const handleCheckout = () => {
        if (isAuthenticated) {
            navigate('/checkout');
        } else {
            showAuth(() => navigate('/checkout'));
        }
    };

    return (
        <Card className="animate-fade-in pb-24">
             <Link to="/store" className="absolute top-6 left-6 text-purple-300 hover:text-white transition z-10 font-bold">&larr; खरीदारी जारी रखें</Link>
            <h2 className="text-3xl font-hindi font-black mb-8 text-center text-white mt-12 sm:mt-0">आपका कार्ट</h2>

            {cartItems.length === 0 ? (
                <div className="text-center py-20 bg-white/5 rounded-[2rem] border border-dashed border-white/10">
                    <span className="text-6xl mb-4 block">🛒</span>
                    <p className="text-purple-200 text-lg font-hindi">आपका कार्ट खाली है।</p>
                    <Link to="/store" className="mt-6 inline-block px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-full">शॉपिंग शुरू करें</Link>
                </div>
            ) : (
                <div className="max-w-3xl mx-auto">
                    <div className="space-y-4 mb-8">
                        {cartItems.map(item => {
                            const discountedPrice = item.mrp - (item.mrp * item.discountPercentage / 100);
                            return (
                                <div key={`${item.id}-${item.selectedColor}-${item.selectedSize || ''}`} className="flex items-center gap-4 bg-black/40 p-4 rounded-3xl border border-white/5 group transition-all hover:border-orange-500/30 shadow-xl">
                                    <div className="w-20 h-24 bg-black p-1 rounded-2xl flex-shrink-0">
                                        <img src={item.imageUrl1} alt={item.name} className="w-full h-full object-contain rounded-xl" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <h3 className="font-hindi font-bold text-white truncate text-sm sm:text-base">{item.name}</h3>
                                        <div className="text-[10px] sm:text-xs text-gray-500 font-bold flex flex-wrap gap-x-3 gap-y-1 mt-1">
                                            {item.productType === 'PHYSICAL' ? (
                                                <>
                                                    <span className="bg-white/5 px-2 py-0.5 rounded text-purple-300">रंग: {item.selectedColor}</span>
                                                    {item.selectedSize && <span className="bg-white/5 px-2 py-0.5 rounded text-purple-300">साइज: {item.selectedSize}</span>}
                                                </>
                                            ) : (
                                                <span className="bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded border border-blue-500/20 uppercase font-black tracking-widest text-[8px]">E-book</span>
                                            )}
                                        </div>
                                        <p className="text-lg font-black text-pink-500 mt-2">
                                            ₹{discountedPrice.toFixed(0)}
                                        </p>
                                    </div>
                                    
                                    <div className="flex flex-col items-center gap-2">
                                        <button onClick={() => onRemoveItem(item.id, item.selectedColor, item.selectedSize)} className="text-gray-500 hover:text-red-500 transition-colors p-1" title="Remove">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                        
                                        <div className="flex items-center bg-black/60 rounded-xl border border-white/10 overflow-hidden shadow-inner">
                                            <button 
                                                onClick={() => onUpdateQuantity(item.id, item.selectedColor, Math.max(1, item.quantity - 1), item.selectedSize)}
                                                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/5 transition-colors font-black"
                                            >
                                                -
                                            </button>
                                            <span className="w-8 text-center text-xs font-black text-orange-400">{item.quantity}</span>
                                            <button 
                                                onClick={() => onUpdateQuantity(item.id, item.selectedColor, item.quantity + 1, item.selectedSize)}
                                                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/5 transition-colors font-black"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-black/60 border border-white/5 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-bl-full blur-2xl"></div>
                        <div className="flex justify-between items-center mb-6">
                            <span className="text-gray-400 uppercase font-black tracking-widest text-xs">Total Amount</span>
                            <span className="text-4xl font-black text-white">₹{totalAmount.toFixed(0)}</span>
                        </div>
                        <button 
                            onClick={handleCheckout}
                            className="w-full py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-widest border-b-4 border-black/30"
                        >
                            प्रोसीड टू चेकआउट &rarr;
                        </button>
                        <p className="text-[10px] text-gray-500 text-center mt-4 uppercase tracking-[0.2em]">100% Safe & Secure Checkout</p>
                    </div>
                </div>
            )}
        </Card>
    );
};

export default ShoppingCartScreen;
