
import { DivinationType } from '../types';

export interface Tool {
    type: DivinationType;
    icon: string;
    isPremium?: boolean;
}

export interface ToolCategory {
    name: string;
    tools: Tool[];
}

// ShowcaseTool interface to support attractive marketing content
export interface ShowcaseTool {
    type: DivinationType;
    icon: string;
    description: string;
    descriptionHi: string;
    motivationalText: string;
    motivationalTextHi?: string;
    imageUrl?: string;
    badge?: string; // New: "Trending", "New", etc.
    color?: string; // New: Specific gradient for the slide
}

export const toolCategories: ToolCategory[] = [
    {
        name: 'शॉपिंग स्टोर (Shopping Store)',
        tools: [
            { type: DivinationType.PUJAN_SAMAGRI, icon: '🕉️' },
            { type: DivinationType.TANTRA_MANTRA_YANTRA_EBOOK, icon: '📚' },
            { type: DivinationType.GEMS_JEWELRY, icon: '💎' },
            { type: DivinationType.MOBILE_ACCESSORIES, icon: '📱' },
            { type: DivinationType.LADIES_GENTS_BABY_SHOES, icon: '👟' },
            { type: DivinationType.LADIES_GENTS_ACCESSORIES, icon: '👜' },
        ]
    },
    {
        name: 'कोर्स और ज्ञान (Courses & Skills)',
        tools: [
            { type: DivinationType.COMPUTER_COURSE, icon: '💻' },
            { type: DivinationType.MOBILE_REPAIRING_COURSE, icon: '🛠️' },
            { type: DivinationType.SKILL_LEARNING, icon: '🚀' },
        ]
    },
    {
        name: 'मनोरंजन (Stories)',
        tools: [
            { type: DivinationType.BUSINESS_MOTIVATION, icon: '💼' },
            { type: DivinationType.AUDIO_STORY, icon: '🎧' },
        ]
    }
];

// Expanded showcaseTools to cover all major categories with attractive marketing text
export const showcaseTools: ShowcaseTool[] = [
    {
        type: DivinationType.TANTRA_MANTRA_YANTRA_EBOOK,
        icon: '📚',
        description: 'Secret Tantra Mantra PDF E-books Collection',
        descriptionHi: 'प्राचीन तंत्र मंत्र यंत्र PDF ई-बुक्स का गुप्त खजाना',
        motivationalText: 'Unlock Ancient Wisdom & Secrets Now',
        motivationalTextHi: 'प्राचीन रहस्यों और सिद्धियों को अभी अनलॉक करें',
        badge: 'Best Seller',
        color: 'from-purple-900/60 to-indigo-950/80'
    },
    {
        type: DivinationType.MOBILE_ACCESSORIES,
        icon: '🎧',
        description: 'Premium Wireless Earbuds & Trending Gadgets',
        descriptionHi: 'प्रीमियम वायरलेस इयरबड्स और लेटेस्ट मोबाइल गैजेट्स',
        motivationalText: 'Unbeatable Sound Quality at Best Price',
        motivationalTextHi: 'बेहतरीन साउंड, भारी डिस्काउंट - सीमित स्टॉक',
        badge: 'Hot Deal',
        color: 'from-blue-900/60 to-slate-900/80'
    },
    {
        type: DivinationType.PUJAN_SAMAGRI,
        icon: '🕉️',
        description: 'Pure Vedic Pujan Samagri for Divine Blessings',
        descriptionHi: 'हर अनुष्ठान के लिए शुद्ध और सात्विक पूजन सामग्री',
        motivationalText: 'Bring Peace, Prosperity & Devotion Home',
        motivationalTextHi: 'घर लाएं सुख-शांति और सकारात्मक ऊर्जा',
        badge: 'Divine Choice',
        color: 'from-orange-900/60 to-red-950/80'
    },
    {
        type: DivinationType.GEMS_JEWELRY,
        icon: '💎',
        description: '100% Certified Astrological Gemstones',
        descriptionHi: 'ज्योतिष के अनुसार 100% असली और प्राण प्रतिष्ठित रत्न',
        motivationalText: 'Change Your Luck with Powerful Sidh Stones',
        motivationalTextHi: 'अपनी राशि के रत्न से चमकाएं अपनी किस्मत',
        badge: 'Certified',
        color: 'from-cyan-900/60 to-teal-950/80'
    },
    {
        type: DivinationType.LADIES_GENTS_BABY_SHOES,
        icon: '👞',
        description: 'Trendy Footwear for the Whole Family',
        descriptionHi: 'पूरे परिवार के लिए स्टाइलिश और मजबूत जूतों का संग्रह',
        motivationalText: 'Step into Comfort and Royal Style',
        motivationalTextHi: 'स्टाइल के साथ बढ़ाएं अपना हर कदम',
        badge: 'New Arrival',
        color: 'from-amber-900/60 to-orange-950/80'
    },
    {
        type: DivinationType.MOBILE_REPAIRING_COURSE,
        icon: '🛠️',
        description: 'Master Mobile Repairing & Start Your Own Shop',
        descriptionHi: 'मोबाइल रिपेयरिंग मास्टर कोर्स और खुद का व्यापार शुरू करें',
        motivationalText: 'Highly Profitable Skill for Independent Future',
        motivationalTextHi: 'आज ही सीखें और आर्थिक रूप से आज़ाद बनें',
        badge: 'Career Boost',
        color: 'from-zinc-800/60 to-black/80'
    },
    {
        type: DivinationType.COMPUTER_COURSE,
        icon: '💻',
        description: 'Professional Computer Courses: Basic to Advance',
        descriptionHi: 'प्रोफेशनल कंप्यूटर कोर्स: बेसिक से एडवांस लेवल तक',
        motivationalText: 'Learn Modern Skills for a Successful IT Job',
        motivationalTextHi: 'आईटी क्षेत्र में बनाएं अपना शानदार भविष्य',
        badge: 'Skill Up',
        color: 'from-indigo-900/60 to-blue-950/80'
    },
    {
        type: DivinationType.LADIES_GENTS_ACCESSORIES,
        icon: '👜',
        description: 'Luxury Bags, Belts & Premium Leather Goods',
        descriptionHi: 'प्रीमियम लेडीज बैग्स, जेंट्स बेल्ट और एक्सेसरीज',
        motivationalText: 'Elegance & Quality in Every Single Detail',
        motivationalTextHi: 'अपनी पर्सनालिटी को दें एक नया रॉयल लुक',
        badge: 'Premium',
        color: 'from-rose-900/60 to-pink-950/80'
    }
];
