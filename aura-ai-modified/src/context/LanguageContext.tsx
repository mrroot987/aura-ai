import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  // Navbar
  'nav.home': { en: 'Home', bn: 'হোম' },
  'nav.chat': { en: 'Aura AI', bn: 'অরা এআই' },
  'nav.quiz': { en: 'Quiz Game', bn: 'কুইজ গেম' },
  'nav.research': { en: 'Research', bn: 'রিসার্চ' },
  'nav.portfolio': { en: 'Portfolio', bn: 'পোর্টফোলিও' },
  'nav.admin': { en: 'Admin', bn: 'অ্যাডমিন' },
  'nav.dashboard': { en: 'Dashboard', bn: 'ড্যাশবোর্ড' },
  'nav.login': { en: 'Login', bn: 'লগইন' },
  // Landing
  'landing.badge': { en: 'Fly Smarter With Aura.Ai', bn: 'অরা.এআই দিয়ে স্মার্টলি শিখুন' },
  'landing.title1': { en: 'Save Time & Learn', bn: 'সময় বাঁচান ও শিখুন' },
  'landing.title2': { en: 'Better On Every Topic', bn: 'প্রতিটি বিষয়ে আরও ভালো' },
  'landing.subtitle': { en: 'Discover the fastest ways to learn, get personalized study recommendations, and master any subject effortlessly with our ai-powered platform.', bn: 'সবচেয়ে দ্রুত উপায়ে শিখুন, ব্যক্তিগতকৃত স্টাডি রেকমেন্ডেশন পান, এবং আমাদের এআই-চালিত প্ল্যাটফর্ম দিয়ে যেকোনো বিষয় সহজে আয়ত্ত করুন।' },
  'landing.cta': { en: 'Start Learning Now', bn: 'এখনই শুরু করুন' },
  // Profile
  'profile.title': { en: 'User Portfolio', bn: 'ব্যবহারকারীর পোর্টফোলিও' },
  'profile.subtitle': { en: 'Tell Aura about yourself. The more Aura knows, the better it can assist your learning journey.', bn: 'অরাকে নিজের সম্পর্কে বলুন। অরা যত বেশি জানবে, আপনার শেখার পথে তত বেশি সাহায্য করতে পারবে।' },
  'profile.name': { en: 'Full Name', bn: 'পুরো নাম' },
  'profile.education': { en: 'Education', bn: 'শিক্ষা' },
  'profile.interests': { en: 'Interests', bn: 'আগ্রহের বিষয়' },
  'profile.goals': { en: 'Goals', bn: 'লক্ষ্য' },
  'profile.bio': { en: 'Bio', bn: 'পরিচয়' },
  'profile.save': { en: 'Save Portfolio', bn: 'পোর্টফোলিও সেভ করুন' },
  'profile.language': { en: 'Language Preference', bn: 'ভাষা পছন্দ' },
  'profile.english': { en: 'English', bn: 'ইংরেজি' },
  'profile.bengali': { en: 'বাংলা', bn: 'বাংলা' },
  'profile.aiPersonalization': { en: 'AI Personalization', bn: 'এআই ব্যক্তিগতকরণ' },
  // Quiz
  'quiz.title': { en: 'Quiz Arena', bn: 'কুইজ অ্যারেনা' },
  'quiz.subtitle': { en: 'Test your knowledge, level up your brain', bn: 'জ্ঞান যাচাই করুন, মস্তিষ্ককে আরও শক্তিশালী করুন' },
  'quiz.selectClass': { en: 'Select Your Class', bn: 'আপনার ক্লাস বেছে নিন' },
  'quiz.selectSubject': { en: 'Select Subject', bn: 'বিষয় বেছে নিন' },
  'quiz.difficulty': { en: 'Difficulty Level', bn: 'কঠিনত্বের মাত্রা' },
  'quiz.easy': { en: 'Easy', bn: 'সহজ' },
  'quiz.medium': { en: 'Medium', bn: 'মাঝারি' },
  'quiz.hard': { en: 'Hard', bn: 'কঠিন' },
  'quiz.start': { en: 'Start Quiz', bn: 'কুইজ শুরু করুন' },
  'quiz.next': { en: 'Next Question', bn: 'পরবর্তী প্রশ্ন' },
  'quiz.finish': { en: 'See Results', bn: 'ফলাফল দেখুন' },
  'quiz.score': { en: 'Your Score', bn: 'আপনার স্কোর' },
  'quiz.playAgain': { en: 'Play Again', bn: 'আবার খেলুন' },
  'quiz.backHome': { en: 'Back to Menu', bn: 'মেনুতে ফিরুন' },
  'quiz.level': { en: 'Level', bn: 'লেভেল' },
  'quiz.generating': { en: 'Generating Quiz...', bn: 'কুইজ তৈরি হচ্ছে...' },
  'quiz.question': { en: 'Question', bn: 'প্রশ্ন' },
  'quiz.of': { en: 'of', bn: 'এর মধ্যে' },
  'quiz.correct': { en: 'Correct!', bn: 'সঠিক!' },
  'quiz.wrong': { en: 'Wrong!', bn: 'ভুল!' },
  'quiz.explanation': { en: 'Explanation', bn: 'ব্যাখ্যা' },
  'quiz.levelUp': { en: 'Level Up!', bn: 'লেভেল আপ!' },
  // Research
  'research.title': { en: 'Knowledge Synthesis', bn: 'জ্ঞান সংশ্লেষণ' },
  'research.placeholder': { en: 'ENTER TOPIC FOR SYNTHESIS...', bn: 'যেকোনো বিষয় লিখুন...' },
  'research.execute': { en: 'Execute', bn: 'অনুসন্ধান' },
  'research.status.ready': { en: 'Ready', bn: 'প্রস্তুত' },
  'research.status.processing': { en: 'Processing...', bn: 'প্রক্রিয়াধীন...' },
  // Dashboard
  'dashboard.title': { en: 'Dashboard', bn: 'ড্যাশবোর্ড' },
  'dashboard.subtitle': { en: 'Track your learning progress and quiz performance', bn: 'আপনার শেখার অগ্রগতি ও কুইজ পারফরম্যান্স ট্র্যাক করুন' },
  'dashboard.totalQuizzes': { en: 'Total Quizzes', bn: 'মোট কুইজ' },
  'dashboard.avgScore': { en: 'Avg Score', bn: 'গড় স্কোর' },
  'dashboard.currentLevel': { en: 'Current Level', bn: 'বর্তমান লেভেল' },
  'dashboard.recentActivity': { en: 'Recent Activity', bn: 'সাম্প্রতিক কার্যক্রম' },
  'dashboard.leaderboard': { en: 'Leaderboard', bn: 'লিডারবোর্ড' },
  'dashboard.rank': { en: 'Rank', bn: 'র‍্যাংক' },
  'dashboard.player': { en: 'Player', bn: 'খেলোয়াড়' },
  'dashboard.score': { en: 'Score', bn: 'স্কোর' },
  'dashboard.noData': { en: 'No quiz data yet. Start playing!', bn: 'এখনো কুইজ ডেটা নেই। খেলা শুরু করুন!' },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('aura-language') as Language) || 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('aura-language', lang);
  };

  const t = (key: string): string => {
    return translations[key]?.[language] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
