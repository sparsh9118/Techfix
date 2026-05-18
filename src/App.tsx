import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wrench, 
  Search, 
  LogIn, 
  User, 
  Briefcase, 
  Star, 
  MapPin, 
  ChevronRight,
  Menu,
  X,
  Smartphone,
  Laptop,
  Wind,
  Zap,
  Wifi,
  Camera,
  Printer,
  MonitorDown,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, getDocs, where, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { cn } from './lib/utils';
import { AIChat } from './components/assistant/AIChat';
import { CATEGORIES, type UserProfile, type ServiceRequest } from './types';

// --- Sub-components (could be separate files, but for brevity here) ---

const iconMap: Record<string, any> = {
  Smartphone, Laptop, Wind, Zap, Wifi, Camera, Printer, MonitorDown
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'requests' | 'become-pro'>('home');
  const [selectedTechnician, setSelectedTechnician] = useState<any>(null);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleBook = async (tech: any) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedTechnician(tech);
    setBookingStatus('submitting');
    try {
      const requestId = Math.random().toString(36).substring(7);
      const newRequest: ServiceRequest = {
        id: requestId,
        userId: user.uid,
        technicianId: tech.id,
        category: selectedCategory || 'general',
        title: `Service Request for ${selectedCategory || 'General Support'}`,
        description: 'Auto-generated request for repair service.',
        status: 'pending',
        imageUrls: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'serviceRequests', requestId), newRequest);
      setBookingStatus('success');
      setTimeout(() => {
        setBookingStatus('idle');
        setSelectedTechnician(null);
        setActiveTab('requests');
      }, 2000);
    } catch (e) {
      console.error(e);
      setBookingStatus('idle');
    }
  };

  const technicians = [
    { id: '1', name: 'Alex Rivers', rating: 4.9, reviews: 142, exp: '8 Years', location: 'Downtown', categories: ['Mobile', 'Laptop'], avatarSeed: 'Alex' },
    { id: '2', name: 'Sarah Chen', rating: 4.8, reviews: 98, exp: '5 Years', location: 'Uptown', categories: ['Networking', 'Software'], avatarSeed: 'Sarah' },
    { id: '3', name: 'Marcus Steel', rating: 4.7, reviews: 215, exp: '12 Years', location: 'East Side', categories: ['Electrician', 'AC'], avatarSeed: 'Marcus' },
    { id: '4', name: 'Leila J.', rating: 4.9, reviews: 56, exp: '3 Years', location: 'West End', categories: ['CCTV', 'Security'], avatarSeed: 'Leila' },
  ];

  const filteredTechnicians = technicians.filter(tech => {
    const query = searchQuery.toLowerCase();
    const catName = selectedCategory ? CATEGORIES.find(c => c.id === selectedCategory)?.name.toLowerCase() : '';
    
    const matchesSearch = tech.name.toLowerCase().includes(query) || tech.categories.some(c => c.toLowerCase().includes(query));
    const matchesCategory = !selectedCategory || tech.categories.some(c => catName?.includes(c.toLowerCase()));
    
    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
        } else {
          // New user creation
          const newUser: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || '',
            role: 'user',
            avatarUrl: firebaseUser.photoURL || '',
            isVerified: false,
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
          setUser(newUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        // Profile initialized via onAuthStateChanged
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setIsAuthModalOpen(false);
      setEmail('');
      setPassword('');
    } catch (error: any) {
      console.error('Auth error:', error);
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setIsAuthModalOpen(false);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Wrench className="w-12 h-12 text-blue-600 animate-bounce" />
          <p className="font-medium text-gray-500 animate-pulse">Initializing TechSupport+...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-black selection:bg-blue-600 selection:text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white border-b-2 border-black h-16">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setActiveTab('home'); setSelectedCategory(null); }}>
            <span className="text-2xl font-black tracking-tighter uppercase italic">TECHFIX<span className="text-blue-600">.PRO</span></span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-black uppercase tracking-widest">
            <button 
              onClick={() => setActiveTab('home')}
              className={cn("hover:underline transition-colors", activeTab === 'home' ? "text-blue-600" : "text-black")}
            >
              Find Help
            </button>
            <button 
              onClick={() => setActiveTab('requests')}
              className={cn("hover:underline transition-colors", activeTab === 'requests' ? "text-blue-600" : "text-black")}
            >
              My Requests
            </button>
            <button 
              onClick={() => setActiveTab('become-pro')}
              className={cn("hover:underline transition-colors", activeTab === 'become-pro' ? "text-blue-600" : "text-black")}
            >
              Technicians
            </button>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3 bg-black text-white px-3 py-1 rounded-full border-2 border-black">
                <span className="text-[10px] font-black uppercase tracking-wider hidden sm:block">{user.displayName}</span>
                <button onClick={logout} className="p-1 hover:text-blue-400 transition-colors" title="Logout">
                  <LogOut className="w-3 h-3" />
                </button>
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center overflow-hidden border border-white">
                  {user.avatarUrl ? <img src={user.avatarUrl} alt="Avatar" /> : <User className="w-3 h-3" />}
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className="bg-black text-white px-6 py-2 border-2 border-black text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1"
              >
                Log In
              </button>
            )}
            <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-16"
            >
              {/* Hero Section */}
              <section className="flex flex-col items-start text-left">
                <h1 className="hero-text">
                  FIX IT <span className="text-blue-600">NOW</span>
                </h1>
                <p className="mt-4 text-xl font-bold tracking-tight max-w-xl">
                  Connect with 450+ certified technicians in your neighborhood for instant electronics and home support.
                </p>
                
                <div className="w-full max-w-2xl mt-10 relative">
                  <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-black" />
                  </div>
                  <input
                    type="text"
                    placeholder="WHAT NEEDS FIXING?"
                    className="w-full bg-white border-2 border-black rounded-none py-6 pl-14 pr-6 text-black focus:outline-none focus:ring-0 focus:bg-gray-50 transition-all text-xl font-bold placeholder:text-gray-300 italic"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <div className="absolute right-4 inset-y-0 flex items-center">
                    <button className="bg-black text-white px-8 py-3 text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-colors">
                      Search
                    </button>
                  </div>
                </div>
              </section>

              {/* Layout Content: Grid Categories and Top Technician Sidebars */}
              <div className="flex flex-col lg:flex-row gap-12">
                {/* Categories Grid */}
                <section className="flex-1">
                  <div className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-gray-400">Select Category</div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {CATEGORIES.map((cat) => {
                      const Icon = iconMap[cat.icon];
                      return (
                        <motion.button
                          key={cat.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={cn(
                            "aspect-square border-2 border-black p-6 flex flex-col justify-between text-left transition-all group",
                            selectedCategory === cat.id 
                              ? "bg-blue-600 text-white border-blue-600" 
                              : "bg-white hover:bg-black hover:text-white"
                          )}
                        >
                          <Icon className={cn("w-10 h-10", selectedCategory === cat.id ? "text-white" : "text-black group-hover:text-white")} />
                          <div className="font-black text-xl leading-tight uppercase italic">{cat.name.replace(' & ', ' &\n')}</div>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>

                {/* Right sidebar: AI Suggestion & Technicians */}
                <aside className="w-full lg:w-1/3 flex flex-col gap-8">
                   {/* AI Assistant Mini Card */}
                    <div className="bg-gray-100 p-8 flex flex-col gap-4 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600 rotate-45 translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-500"></div>
                      <div className="text-xs font-black uppercase tracking-widest text-blue-600 italic">Smart Suggestion</div>
                      <div className="text-2xl font-black italic leading-[1.1] tracking-tighter">"Try power cycling your router for 30 seconds before booking."</div>
                      <button 
                        onClick={() => document.getElementById('ai-chat-trigger')?.click()}
                        className="text-[10px] font-black uppercase border-b-2 border-black self-start hover:text-blue-600 hover:border-blue-600 transition-colors"
                      >
                        Ask AI Assistant
                      </button>
                    </div>

                    <div className="flex flex-col flex-1">
                       <div className="text-xs font-black uppercase tracking-[0.2em] mb-6 text-gray-400">Available Professionals</div>
                       <div className="space-y-6">
                        {filteredTechnicians.map((tech) => (
                          <div key={tech.id} className="flex items-center gap-4 group">
                             <div className="w-14 h-14 bg-gray-200 border border-black overflow-hidden grayscale group-hover:grayscale-0 transition-all">
                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${tech.avatarSeed}`} alt={tech.name} />
                             </div>
                             <div className="flex-1">
                                <div className="font-black uppercase text-sm group-hover:text-blue-600 transition-colors">{tech.name}</div>
                                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                                  {tech.categories[0]} Specialist • {tech.rating}★
                                </div>
                             </div>
                             <button 
                                onClick={() => handleBook(tech)}
                                className="bg-black text-white text-[10px] font-black px-4 py-2 uppercase tracking-widest hover:bg-blue-600 transition-all"
                             >
                                Book
                             </button>
                          </div>
                        ))}
                       </div>
                    </div>
                </aside>
              </div>
            </motion.div>
          )}

          {activeTab === 'requests' && (
            <motion.div
              key="requests"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-center">
                {!user ? (
                  <div className="max-w-sm mx-auto space-y-4">
                    <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                      <LogIn className="w-10 h-10 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold">Sign in to view requests</h2>
                    <p className="text-gray-500">Track your ongoing and past service requests easily.</p>
                    <button 
                      onClick={() => setIsAuthModalOpen(true)}
                      className="bg-blue-600 text-white w-full py-3 rounded-xl font-bold"
                    >
                      Log In to Continue
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-3xl font-bold">My Service Requests</h2>
                      <div className="flex gap-2">
                         <span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-sm font-semibold">Active</span>
                         <span className="bg-gray-50 text-gray-400 px-4 py-1.5 rounded-full text-sm font-semibold">Past</span>
                      </div>
                    </div>
                    
                    {/* Placeholder for actual requests */}
                    <div className="py-20 flex flex-col items-center gap-4 text-gray-400">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                        <Clock className="w-8 h-8" />
                      </div>
                      <p className="font-medium text-lg">No active requests found</p>
                      <button onClick={() => setActiveTab('home')} className="text-blue-600 font-bold hover:underline">
                        Find a technician now
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'become-pro' && (
            <motion.div
              key="pro"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white p-8 md:p-12 rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full translate-x-32 -translate-y-32 blur-3xl opacity-50"></div>
                <div className="relative z-10">
                  <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-blue-200">
                    <Briefcase className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-4xl font-bold mb-4 tracking-tight">Expand Your <span className="text-blue-600">Pro Career</span></h2>
                  <p className="text-gray-500 text-lg mb-12 max-w-2xl">
                    Join thousands of skilled technicians earning more with TechSupport+. Set your own rates, choose your hours, and grow your local reputation.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    {[
                      { icon: <CheckCircle2 className="w-5 h-5"/>, title: 'Verified Badge', desc: 'Build trust with a verified professional profile.' },
                      { icon: <Star className="w-5 h-5"/>, title: 'Quality Leads', desc: 'Get requests that match your specific skills.' },
                      { icon: <Zap className="w-5 h-5"/>, title: 'Instant Booking', desc: 'Secure payments and scheduled appointments.' }
                    ].map((item, i) => (
                      <div key={i} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="text-blue-600 mb-3">{item.icon}</div>
                        <h3 className="font-bold mb-1">{item.title}</h3>
                        <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>

                  <button className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200">
                    Register as Technician
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* AI Assistant */}
      <AIChat />

      {/* Auth Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAuthModalOpen(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-none border-4 border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-2 bg-blue-600"></div>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">
                    {authMode === 'login' ? 'SIGN IN' : 'JOIN PRO'}
                  </h2>
                  <button onClick={() => setIsAuthModalOpen(false)} className="hover:text-blue-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div>
                    <input 
                      type="email" 
                      placeholder="EMAIL ADDRESS"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border-2 border-black p-4 text-xs font-black uppercase tracking-widest placeholder:text-gray-300 focus:outline-none focus:bg-gray-50 italic"
                    />
                  </div>
                  <div>
                    <input 
                      type="password" 
                      placeholder="SECURE PASSWORD"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white border-2 border-black p-4 text-xs font-black uppercase tracking-widest placeholder:text-gray-300 focus:outline-none focus:bg-gray-50 italic"
                    />
                  </div>

                  {authError && (
                    <div className="text-[10px] font-black uppercase tracking-wider text-red-600 flex items-center gap-2 italic">
                      <AlertCircle className="w-3 h-3" />
                      {authError}
                    </div>
                  )}

                  <button 
                    type="submit"
                    disabled={authLoading}
                    className="w-full bg-black text-white py-4 text-xs font-black uppercase tracking-[0.2em] hover:bg-blue-600 transition-all shadow-[6px_6px_0px_0px_rgba(37,99,235,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 disabled:opacity-50"
                  >
                    {authLoading ? 'PROCESSING...' : (authMode === 'login' ? 'AUTHENTICATE' : 'INITIALIZE PROFILE')}
                  </button>
                </form>

                <div className="pt-2 text-center">
                  <button 
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors underline"
                  >
                    {authMode === 'login' ? 'NEED AN ACCOUNT? REGISTER' : 'ALREADY REGISTERED? LOGIN'}
                  </button>
                </div>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                  <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-gray-300 bg-white px-4">OR</div>
                </div>

                <button 
                  onClick={loginWithGoogle}
                  className="w-full flex items-center justify-center gap-3 bg-white border-2 border-black py-4 text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-colors"
                >
                  <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                  SIGN IN WITH GOOGLE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Status Bar */}
      <footer className="bg-black text-white py-4 mt-20 border-t-2 border-blue-600">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] italic">
          <div className="flex gap-8">
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></div> Active Technicians: 48,291</span>
            <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div> System Status: Optimal</span>
          </div>
          <div className="flex gap-8">
            <span className="text-blue-600">TechFix.Pro v4.0.2</span>
            <span>© 2026 Core Operations</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
