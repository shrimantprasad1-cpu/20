
import React, { useState, useEffect, useCallback } from 'react';
import { DivinationType } from '../types';
import { useAppContext } from '../App';
import { showcaseTools } from '../data/tools';

interface ToolShowcaseSliderProps {
    onSelect: (type: DivinationType) => void;
}

const ToolShowcaseSlider: React.FC<ToolShowcaseSliderProps> = ({ onSelect }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const { tDiv } = useAppContext();

    const nextSlide = useCallback(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % showcaseTools.length);
    }, []);

    useEffect(() => {
        const slideInterval = setInterval(nextSlide, 5000); 
        return () => clearInterval(slideInterval);
    }, [nextSlide]);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    const currentTool = showcaseTools[currentIndex];

    return (
        <div className="w-full max-w-4xl mx-auto mb-6 relative px-1">
            <div 
                key={currentIndex} 
                className={`w-full min-h-[180px] sm:min-h-[220px] bg-gradient-to-br ${currentTool.color || 'from-gray-900 to-black'} backdrop-blur-md rounded-[2rem] shadow-2xl border border-white/10 transition-all duration-700 hover:shadow-orange-500/20 cursor-pointer overflow-hidden active:scale-[0.98] group relative flex items-center p-4 sm:p-6 gap-4 sm:gap-8`}
                onClick={() => onSelect(currentTool.type)}
                role="button"
                tabIndex={0}
                aria-label={`Select ${currentTool.description}`}
            >
                {/* Floating Badge */}
                {currentTool.badge && (
                    <div className="absolute top-4 right-4 bg-yellow-400 text-black text-[8px] sm:text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-lg z-20 animate-pulse border border-yellow-500/30">
                        {currentTool.badge}
                    </div>
                )}

                {/* Animated Background Glow */}
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all duration-1000"></div>

                {currentTool.imageUrl ? (
                    <img 
                        src={currentTool.imageUrl} 
                        alt="Promo Image" 
                        className="w-full h-full object-fill absolute inset-0 z-0"
                    />
                ) : (
                    <>
                        {/* Visual Part */}
                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-black/40 flex items-center justify-center flex-shrink-0 border border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500 z-10">
                            <span className="text-5xl sm:text-7xl drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                                {currentTool.icon}
                            </span>
                        </div>

                        {/* Content Part */}
                        <div className="text-left flex-grow overflow-hidden flex flex-col justify-center z-10">
                            <h4 className="text-white font-black text-sm sm:text-xl leading-tight tracking-tight mb-1 group-hover:text-orange-300 transition-colors">
                                {currentTool.description}
                            </h4>
                            <p className="text-[12px] sm:text-[15px] text-gray-200 leading-tight font-hindi font-bold mb-3 line-clamp-2">
                                {currentTool.descriptionHi}
                            </p>
                            
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-1 border-t border-white/5 pt-3">
                                <div className="flex-grow">
                                    <p className="text-[10px] sm:text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400 italic uppercase tracking-wider">
                                        "{currentTool.motivationalTextHi || currentTool.motivationalText}"
                                    </p>
                                </div>
                                
                                {/* CALL TO ACTION BUTTON */}
                                <div className="flex-shrink-0">
                                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black font-black text-[9px] sm:text-[11px] rounded-xl uppercase shadow-xl group-hover:bg-orange-400 group-hover:text-white transition-all transform group-hover:translate-x-1">
                                        अभी देखें <span className="text-lg leading-none">&rarr;</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
            
            {/* Progress Dots */}
            <div className="flex justify-center gap-2 mt-4">
                {showcaseTools.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`transition-all duration-500 rounded-full ${currentIndex === index ? 'w-8 bg-orange-500 h-1.5' : 'w-1.5 h-1.5 bg-white/20 hover:bg-white/40'}`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
};

export default ToolShowcaseSlider;
