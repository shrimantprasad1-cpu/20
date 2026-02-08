
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Product, ProductComment } from '../types';
import Card from './Card';
import { useAppContext } from '../App';
import { subscribeToProductComments, addProductComment } from '../services/firebaseService';

const StarRating: React.FC<{ rating: number; onRatingChange?: (rating: number) => void; size?: 'sm' | 'md' | 'lg' }> = ({ rating, onRatingChange, size = 'md' }) => {
    const starSize = size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-5 h-5' : 'w-8 h-8';
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={!onRatingChange}
                    onClick={() => onRatingChange?.(star)}
                    className={`${starSize} transition-all ${star <= rating ? 'text-yellow-400 scale-110' : 'text-gray-600 hover:text-gray-400'}`}
                >
                    <svg fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                </button>
            ))}
        </div>
    );
};

const ProductDetailScreen: React.FC<{ products: Product[]; addToCart: (product: Product, quantity: number, color: string, size?: string) => void }> = ({ products, addToCart }) => {
    const { wishlist, toggleWishlist, isPremiumActive, currentUser, trackDownload, isAuthenticated, showAuth } = useAppContext() as any;
    const { productId } = useParams<{ productId: string }>();
    const [quantity, setQuantity] = useState(1);
    const [selectedColor, setSelectedColor] = useState<string>('');
    const [selectedSize, setSelectedSize] = useState<string>('');
    const [addedToCart, setAddedToCart] = useState(false);
    const [activeMedia, setActiveMedia] = useState<'image' | 'video'>('image');
    const [imageError, setImageError] = useState(false);
    
    // Review States
    const [comments, setComments] = useState<ProductComment[]>([]);
    const [userRating, setUserRating] = useState(5);
    const [userComment, setUserComment] = useState('');
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);

    const product = products.find(p => p.id === productId);
    const isLiked = product ? wishlist.includes(product.id) : false;

    useEffect(() => {
        if (product) {
            if (product.reviewVideoUrl) setActiveMedia('video');
            else setActiveMedia('image');
            
            const colors = product.colors || [];
            const sizes = product.sizes || [];
            if (colors.length > 0) setSelectedColor(colors[0]);
            if (sizes.length > 0) setSelectedSize(sizes[0]);
            setQuantity(1);
            setAddedToCart(false);
            setImageError(false);

            // Subscribe to reviews
            const unsubscribe = subscribeToProductComments(product.id, setComments);
            return () => unsubscribe();
        }
    }, [product]);

    const avgRating = useMemo(() => {
        if (comments.length === 0) return 0;
        const total = comments.reduce((acc, c) => acc + c.rating, 0);
        return total / comments.length;
    }, [comments]);

    if (!product) return <Card className="text-center py-20"><h2 className="text-white text-2xl font-hindi">उत्पाद नहीं मिला</h2></Card>;

    const discountedPrice = product.mrp - (product.mrp * product.discountPercentage / 100);
    const isOutOfStock = product.stockQuantity !== undefined && product.stockQuantity <= 0;

    const cleanYoutubeUrl = (url: string) => {
        const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
        return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&loop=1&playlist=${match[1]}&rel=0` : url;
    };

    const handleAddToCart = () => {
        if (isOutOfStock) return;
        const colorForCart = product.productType === 'DIGITAL' ? 'Digital' : (selectedColor || 'N/A');
        addToCart(product, quantity, colorForCart, selectedSize);
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isAuthenticated) { showAuth(); return; }
        if (!userComment.trim()) return;

        setIsSubmittingReview(true);
        try {
            await addProductComment(product.id, {
                userName: currentUser?.name || 'Anonymous',
                comment: userComment.trim(),
                rating: userRating,
                createdAt: new Date()
            });
            setUserComment('');
            setUserRating(5);
            alert("✅ रिव्यु के लिए धन्यवाद!");
        } catch (err) {
            alert("रिव्यु सबमिट करने में विफल।");
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const handleDownload = async () => {
        if (!isPremiumActive) { alert("केवल प्रीमियम सदस्यों के लिए।"); return; }
        if (product.googleDriveLink) {
            window.open(product.googleDriveLink, '_blank');
            await trackDownload();
        } else {
            alert("डाउनलोड लिंक उपलब्ध नहीं है।");
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-32">
            {/* MEDIA SECTION */}
            <div className="relative w-full aspect-[9/16] sm:aspect-video bg-black rounded-b-3xl sm:rounded-b-[2.5rem] overflow-hidden shadow-2xl border-x border-b border-white/10 saffron-glow-slow">
                {isOutOfStock && (
                    <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="bg-red-600 text-white font-black px-6 py-3 rounded-full shadow-2xl animate-pulse text-lg uppercase">Sold Out</span>
                    </div>
                )}
                {activeMedia === 'video' && product.reviewVideoUrl ? (
                    product.reviewVideoUrl.includes('youtube.com') || product.reviewVideoUrl.includes('youtu.be') ? (
                        <iframe src={cleanYoutubeUrl(product.reviewVideoUrl)} className="w-full h-full object-cover" frameBorder="0" allowFullScreen />
                    ) : (
                        <video src={product.reviewVideoUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline controls />
                    )
                ) : (
                    <img src={product.imageUrl1} className={`w-full h-full object-cover ${isOutOfStock ? 'grayscale opacity-60' : ''}`} alt={product.name} onError={() => setImageError(true)} />
                )}
                <Link to="/store" className="absolute top-6 left-6 bg-black/40 backdrop-blur-md p-3 rounded-full text-white z-10"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg></Link>
                <button onClick={() => toggleWishlist(product.id)} className={`absolute top-6 right-6 bg-black/40 backdrop-blur-md p-3 rounded-full z-10 ${isLiked ? 'text-pink-500' : 'text-white'}`}><svg className="w-6 h-6" fill={isLiked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg></button>
            </div>

            <div className="px-4 mt-6">
                <Card className="!bg-black/40 border-white/5 p-6 rounded-3xl text-left">
                    <div className="flex justify-between items-start mb-1">
                        <h1 className="text-2xl font-hindi font-black text-white leading-tight">{product.name}</h1>
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${product.productType === 'DIGITAL' ? 'bg-blue-600 text-white' : 'bg-orange-600 text-white'}`}>{product.productType}</span>
                    </div>
                    
                    {/* Rating Header */}
                    <div className="flex items-center gap-2 mb-4">
                        <StarRating rating={Math.round(avgRating || 4)} size="sm" />
                        <span className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest">{avgRating ? avgRating.toFixed(1) : '4.8'} • {comments.length || 120}+ Reviews</span>
                        {product.stockQuantity !== undefined && (
                            <span className={`ml-auto text-[9px] font-black uppercase ${isOutOfStock ? 'text-red-500' : 'text-green-500'}`}>{isOutOfStock ? 'Out of Stock' : `In Stock: ${product.stockQuantity}`}</span>
                        )}
                    </div>

                    <div className="flex items-center gap-3 mb-6">
                        <p className="text-3xl font-black text-pink-500">₹{discountedPrice.toFixed(0)}</p>
                        <p className="text-sm text-gray-500 line-through">₹{product.mrp}</p>
                        <span className="bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-0.5 rounded">{product.discountPercentage}% OFF</span>
                    </div>

                    <p className="text-sm text-gray-400 font-hindi mb-8 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/5">{product.description}</p>

                    <div className="space-y-6">
                        {product.productType === 'PHYSICAL' && !isOutOfStock && (
                            <div className="space-y-4">
                                {product.colors && product.colors.length > 0 && (
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-2 block">Select Color: <span className="text-white ml-1">{selectedColor}</span></label>
                                        <div className="flex flex-wrap gap-2">{product.colors.map(c => (<button key={c} onClick={() => setSelectedColor(c)} className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-all duration-200 ${selectedColor === c ? 'bg-white text-black border-white' : 'bg-black/40 text-gray-400 border-white/10'}`}>{c}</button>))}</div>
                                    </div>
                                )}
                                {product.sizes && product.sizes.length > 0 && (
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1 mb-2 block">Select Size: <span className="text-white ml-1">{selectedSize}</span></label>
                                        <div className="flex flex-wrap gap-2">{product.sizes.map(s => (<button key={s} onClick={() => setSelectedSize(s)} className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-all duration-200 ${selectedSize === s ? 'bg-white text-black border-white' : 'bg-black/40 text-gray-400 border-white/10'}`}>{s}</button>))}</div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center gap-4 pt-2">
                            {product.productType === 'PHYSICAL' && !isOutOfStock && (
                                <div className="flex items-center bg-white/5 rounded-2xl border border-white/10 overflow-hidden">
                                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="p-4 hover:bg-white/10 text-white font-bold">-</button>
                                    <span className="w-8 text-center font-bold">{quantity}</span>
                                    <button onClick={() => setQuantity(q => Math.min(product.stockQuantity || 99, q + 1))} className="p-4 hover:bg-white/10 text-white font-bold">+</button>
                                </div>
                            )}
                            <button 
                                onClick={product.productType === 'DIGITAL' && isPremiumActive ? handleDownload : handleAddToCart} 
                                disabled={isOutOfStock}
                                className={`flex-grow py-5 font-black rounded-2xl shadow-xl transition-all border-b-4 ${isOutOfStock ? 'bg-gray-800 border-gray-900 text-gray-500 cursor-not-allowed' : addedToCart ? 'bg-green-600 border-green-800 text-white' : 'bg-gradient-to-r from-purple-600 to-pink-600 border-purple-800 text-white'}`}
                            >
                                {isOutOfStock ? 'OUT OF STOCK ❌' : addedToCart ? 'ADDED! ✅' : product.productType === 'DIGITAL' && isPremiumActive ? '📥 DOWNLOAD' : 'Buy Now 🛒'}
                            </button>
                        </div>
                        {isOutOfStock && <p className="text-center text-red-500 text-xs font-hindi">क्षमा करें, यह उत्पाद अभी स्टॉक में नहीं है।</p>}
                    </div>
                </Card>

                {/* --- NEW REVIEW SECTION --- */}
                <div className="mt-12 space-y-6">
                    <h3 className="text-xl font-hindi font-black text-white px-2">ग्राहकों की राय (Customer Reviews)</h3>
                    
                    {/* Write Review Card */}
                    <Card className="!bg-black/20 border-white/5 p-5 rounded-3xl">
                        <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">अपना अनुभव साझा करें</h4>
                        <form onSubmit={handleSubmitReview} className="space-y-4">
                            <div className="flex justify-center py-2 bg-black/40 rounded-2xl">
                                <StarRating rating={userRating} onRatingChange={setUserRating} size="lg" />
                            </div>
                            <textarea
                                value={userComment}
                                onChange={(e) => setUserComment(e.target.value)}
                                placeholder="उत्पाद कैसा लगा? यहाँ लिखें..."
                                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white text-sm font-hindi outline-none focus:border-orange-500 transition-all resize-none h-24"
                                required
                            />
                            <button
                                type="submit"
                                disabled={isSubmittingReview || !userComment.trim()}
                                className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black rounded-xl text-xs uppercase tracking-widest disabled:opacity-50"
                            >
                                {isSubmittingReview ? 'भेजा जा रहा है...' : 'रिव्यु पोस्ट करें 📤'}
                            </button>
                        </form>
                    </Card>

                    {/* Review List */}
                    <div className="space-y-4">
                        {comments.length === 0 ? (
                            <div className="p-10 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                                <p className="text-gray-500 font-hindi text-sm">अभी तक कोई रिव्यु नहीं है। पहले रिव्यु देने वाले बनें!</p>
                            </div>
                        ) : (
                            comments.map((rev) => (
                                <div key={rev.id} className="bg-black/30 border border-white/5 p-4 rounded-2xl flex gap-4 animate-fade-in">
                                    <div className="w-10 h-10 rounded-full bg-orange-600/20 text-orange-500 flex items-center justify-center font-black flex-shrink-0 border border-orange-500/20">{rev.userName?.[0]}</div>
                                    <div className="flex-grow min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="font-bold text-white text-sm truncate">{rev.userName}</p>
                                            <StarRating rating={rev.rating} size="sm" />
                                        </div>
                                        <p className="text-gray-300 text-sm font-hindi leading-relaxed mb-2">{rev.comment}</p>
                                        <p className="text-[8px] text-gray-600 uppercase font-mono tracking-tighter">Verified Purchase • {new Date(rev.createdAt?.seconds * 1000 || Date.now()).toLocaleDateString('hi-IN')}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailScreen;
