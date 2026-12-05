import React, { useState, useEffect, Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PastTimeModal from './components/PastTimeModal';
import CookieBanner from './components/CookieBanner';
import { getMeApi, getRestaurantsApi } from './services/api';
import { getNearestFutureSlot, isPastDateTime } from './utils/dateUtils';
import { Utensils, MapPin, Clock, ShieldCheck, Calendar, Users, Heart, ShoppingBag, Tag, ChevronRight, Sparkles } from 'lucide-react';

const AuthModal = lazy(() => import('./components/AuthModal'));
const AiFoodAssistant = lazy(() => import('./components/AiFoodAssistant'));
const ProviderPortal = lazy(() => import('./pages/ProviderPortal'));
const RestaurantDetailPage = lazy(() => import('./pages/RestaurantDetailPage'));
const CustomerProfilePage = lazy(() => import('./pages/CustomerProfilePage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const RestaurantsPage = lazy(() => import('./pages/RestaurantsPage'));
const LegalDocumentPage = lazy(() => import('./pages/LegalDocumentPage'));

const PageLoader = () => (
  <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500">
    <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#14382B] border-t-transparent mx-auto mb-3" />
    <p className="text-xs font-semibold">Loading view...</p>
  </div>
);

const getInitialTabFromPath = () => {
  if (typeof window === 'undefined') return 'home';
  const p = window.location.pathname.toLowerCase();
  if (p === '/privacy' || p === '/privacy-policy') return 'privacy';
  if (p === '/terms' || p === '/terms-and-conditions') return 'terms';
  if (p === '/cookies' || p === '/cookie-policy') return 'cookies';
  return 'home';
};

export default function App({ googleClientId = '' }) {
  const [user, setUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPastTimeModalOpen, setIsPastTimeModalOpen] = useState(false);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const [currentTab, setCurrentTab] = useState(getInitialTabFromPath); // 'home', 'detail', 'provider', 'profile', 'admin', 'privacy', 'terms', 'cookies'
  const [profileSubTab, setProfileSubTab] = useState('profile'); // 'profile' or 'bookings'
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(true);
  const [slowBackendNotice, setSlowBackendNotice] = useState(false);
  const [selectedHeroRestaurant, setSelectedHeroRestaurant] = useState('');
  const [search, setSearch] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');

  // Search Filter State (matching reference UI)
  const getTodayString = () => new Date().toISOString().split('T')[0];
  const [searchMode, setSearchMode] = useState('table'); // 'table' or 'preorder'
  const [location, setLocation] = useState('Bhopal, MP');
  const [searchDate, setSearchDate] = useState(getTodayString());
  const [searchTime, setSearchTime] = useState('07:30 PM');
  const [searchGuests, setSearchGuests] = useState('2 People');
  const nearestFutureSlot = getNearestFutureSlot();

  const handleSelectNearestTime = () => {
    setSearchDate(nearestFutureSlot.date);
    setSearchTime(nearestFutureSlot.time);
    setIsPastTimeModalOpen(false);
  };

  const handleSetAsapTime = () => {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    setSearchTime(`⚡ ASAP (${hours}:${minutes} ${ampm})`);
  };

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [selectedTier]);

  useEffect(() => {
    if (!restaurantsLoading) {
      setSlowBackendNotice(false);
      return;
    }
    const timer = setTimeout(() => setSlowBackendNotice(true), 3500);
    return () => clearTimeout(timer);
  }, [restaurantsLoading]);

  // Scroll to top of window on page navigation or tab change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentTab, profileSubTab, selectedRestaurantId]);

  // Keep browser URL synced with legal routes & support back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setCurrentTab(getInitialTabFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (user && (user.role === 'customer' || user.role === 'user') && currentTab === 'provider') {
      setCurrentTab('home');
    }
  }, [user, currentTab]);

  const checkUser = async () => {
    const token = localStorage.getItem('bmo_token');
    if (!token) return;
    try {
      const res = await getMeApi();
      setUser(res.data.user);
    } catch (err) {
      localStorage.removeItem('bmo_token');
    }
  };

  const fetchRestaurants = async () => {
    setRestaurantsLoading(true);
    try {
      const params = {};
      const city = location.split(',')[0].trim();
      if (city) params.city = city;
      if (location) params.locationText = location;
      if (selectedTier !== 'all') params.tier = selectedTier;
      if (search) params.search = search;
      const res = await getRestaurantsApi(params);
      let fetched = res.data.restaurants || [];
      fetched.sort((a, b) => {
        if (a.isPromoted && !b.isPromoted) return -1;
        if (!a.isPromoted && b.isPromoted) return 1;
        if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
        return 0;
      });
      setRestaurants(fetched);
    } catch (err) {
      console.error('Restaurant fetch error:', err);
    } finally {
      setRestaurantsLoading(false);
    }
  };

  const navigateToTab = (tab) => {
    setCurrentTab(tab);
    const legalPaths = { privacy: '/privacy', terms: '/terms', cookies: '/cookies' };
    const nextPath = legalPaths[tab] || '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bmo_token');
    setUser(null);
    setJustLoggedIn(false);
    setSelectedRestaurantId(null);
    navigateToTab('home');
  };

  const handleOpenDetail = (id) => {
    setSelectedRestaurantId(id);
    navigateToTab('detail');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAF8F5] text-slate-800 antialiased">
      
      {/* Header Navigation */}
      <Navbar
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        currentTab={currentTab}
        setCurrentTab={navigateToTab}
        profileSubTab={profileSubTab}
        onNavigate={(tab, subTab) => {
          navigateToTab(tab);
          if (subTab) setProfileSubTab(subTab);
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-20 md:pb-0">
        
        {currentTab === 'home' && (
          <div>
            
            {/* HERO SECTION: Exact Match to Reference Image 1 */}
            <section className="relative bg-[#FAF8F5] pt-8 pb-12 overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Left Column: Heading & Search Box (7 cols) */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Subtitle Badge */}
                    <p className="text-xs sm:text-sm font-bold text-[#C65D21] flex items-center gap-1.5 tracking-wide">
                      Your Table. Your Food. Your Way. <span className="text-terracotta-500">🧡</span>
                    </p>

                    {/* Headline */}
                    <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                      Book Tables, <br />
                      Pre-Order Food.
                    </h1>

                    {/* Search & Reservation Bar Card */}
                    <div className="bg-white p-5 rounded-3xl shadow-xl border border-sand-200 space-y-4">
                      
                      {/* Search Mode Toggle Buttons */}
                      <div className="flex items-center gap-3 border-b border-sand-200 pb-3">
                        <button 
                          onClick={() => setSearchMode('table')}
                          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow transition-all cursor-pointer ${
                            searchMode === 'table'
                              ? 'bg-[#14382B] text-white shadow'
                              : 'bg-[#FAF8F5] hover:bg-sand-100 text-slate-700 border border-sand-200'
                          }`}
                        >
                          <Utensils className="w-4 h-4" />
                          Book a Table
                        </button>
                        <button 
                          onClick={() => setSearchMode('preorder')}
                          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                            searchMode === 'preorder'
                              ? 'bg-[#14382B] text-white shadow'
                              : 'bg-[#FAF8F5] hover:bg-sand-100 text-slate-700 border border-sand-200'
                          }`}
                        >
                          <ShoppingBag className="w-4 h-4 text-[#FF5722]" />
                          Pre-Order Food
                        </button>
                      </div>

                      {/* Location, Date, Time, People Controls */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        
                        <div className="bg-[#FAF8F5] p-2.5 rounded-2xl border border-sand-200">
                          <label className="block text-[10px] text-slate-400 font-bold uppercase">Location</label>
                          <div className="flex items-center gap-1.5 mt-1 font-bold text-slate-800">
                            <MapPin className="w-4 h-4 text-[#FF5722]" />
                            <input
                              type="text"
                              value={location}
                              onChange={(e) => setLocation(e.target.value)}
                              className="bg-transparent w-full focus:outline-none text-xs"
                            />
                          </div>
                        </div>

                        <div className="bg-[#FAF8F5] p-2.5 rounded-2xl border border-sand-200">
                          <label className="block text-[10px] text-slate-400 font-bold uppercase">Date</label>
                          <div className="flex items-center gap-1.5 mt-1 font-bold text-slate-800">
                            <Calendar className="w-4 h-4 text-[#14382B]" />
                            <input
                              type="date"
                              value={searchDate}
                              min={getTodayString()}
                              onChange={(e) => {
                                const newDate = e.target.value;
                                setSearchDate(newDate);
                                if (isPastDateTime(newDate, searchTime)) {
                                  setIsPastTimeModalOpen(true);
                                }
                              }}
                              className="bg-transparent w-full focus:outline-none text-xs font-bold cursor-pointer"
                            />
                          </div>
                        </div>

                        <div className="bg-[#FAF8F5] p-2.5 rounded-2xl border border-sand-200">
                          <div className="flex items-center justify-between">
                            <label className="block text-[10px] text-slate-400 font-bold uppercase">Time Slot</label>
                            <button
                              type="button"
                              onClick={handleSetAsapTime}
                              className="text-[9px] font-extrabold text-[#FF5722] hover:underline"
                            >
                              ⚡ Right Now
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 font-bold text-slate-800">
                            <Clock className="w-4 h-4 text-[#14382B] shrink-0" />
                            <input
                              type="text"
                              value={searchTime}
                              onChange={(e) => setSearchTime(e.target.value)}
                              onBlur={() => {
                                if (isPastDateTime(searchDate, searchTime)) {
                                  setIsPastTimeModalOpen(true);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && isPastDateTime(searchDate, searchTime)) {
                                  setIsPastTimeModalOpen(true);
                                }
                              }}
                              placeholder="e.g. 07:30 PM"
                              className="bg-transparent w-full min-w-0 focus:outline-none text-xs font-bold"
                              aria-label="Enter booking time"
                            />
                          </div>
                        </div>

                        <div className="bg-[#FAF8F5] p-2.5 rounded-2xl border border-sand-200">
                          <label className="block text-[10px] text-slate-400 font-bold uppercase">Guests / People</label>
                          <div className="flex items-center gap-1.5 mt-1 font-bold text-slate-800">
                            <Users className="w-4 h-4 text-[#14382B] shrink-0" />
                            <input
                              type="text"
                              value={searchGuests}
                              onChange={(e) => setSearchGuests(e.target.value)}
                              placeholder="e.g. 2 People or 12"
                              className="bg-transparent w-full focus:outline-none text-xs"
                            />
                          </div>
                        </div>

                      </div>

                      {/* Action Search Button */}
                      <button
                        onClick={() => {
                          if (isPastDateTime(searchDate, searchTime)) {
                            setIsPastTimeModalOpen(true);
                            return;
                          }
                          setCurrentTab('restaurants');
                        }}
                        className="w-full bg-[#D84315] hover:bg-[#BF360C] text-white py-3.5 rounded-2xl font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {searchMode === 'table' ? (
                          <>
                            <Utensils className="w-4 h-4" />
                            Find Available Tables & Reserve
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            Pre-Order Food & Skip Queue
                          </>
                        )}
                      </button>

                      {/* Trust Badges */}
                      <div className="flex items-center justify-between pt-2 text-[11px] font-bold text-slate-600 border-t border-sand-200">
                        <span className="flex items-center gap-1 text-slate-700">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Instant Confirmation
                        </span>
                        <span className="flex items-center gap-1 text-slate-700">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" /> No Hidden Charges
                        </span>
                        <span className="flex items-center gap-1 text-slate-700">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" /> Trusted by 10K+ Diners
                        </span>
                      </div>

                    </div>

                  </div>

                  {/* Right Column: Exact Arched Jharokha Silhouette Image Mask (5 cols) */}
                  <div className="lg:col-span-5 relative flex justify-center items-center">
                    <div className="relative w-full max-w-lg aspect-[4/5] flex justify-center items-center">
                      
                      {/* Background Organic Line Strokes */}
                      <svg className="absolute inset-0 w-full h-full text-sand-300 pointer-events-none" viewBox="0 0 500 600" fill="none">
                        <path d="M 40 160 C 20 60, 180 10, 320 40 C 480 80, 500 240, 460 400 C 420 540, 160 580, 60 500 C 10 440, 10 240, 40 160 Z" stroke="#E8E1D1" strokeWidth="2" strokeDasharray="6 6" fill="none" />
                      </svg>

                      {/* Main Arched Jharokha Silhouette Image */}
                      <svg viewBox="0 0 500 600" className="w-full h-full drop-shadow-2xl">
                        <defs>
                          <clipPath id="jharokhaArchClip">
                            <path d="
                              M 60,200 
                              C 60,130 110,60 250,20 
                              C 390,60 440,130 440,200 
                              C 470,300 470,450 430,530 
                              C 390,580 110,580 70,530 
                              C 30,450 30,300 60,200 Z
                            " />
                          </clipPath>
                        </defs>
                        
                        <image 
                          href="/hero-dining.png" 
                          x="0" 
                          y="0" 
                          width="500" 
                          height="600" 
                          preserveAspectRatio="xMidYMid slice" 
                          clipPath="url(#jharokhaArchClip)" 
                        />

                        <path d="
                          M 60,200 
                          C 60,130 110,60 250,20 
                          C 390,60 440,130 440,200 
                          C 470,300 470,450 430,530 
                          C 390,580 110,580 70,530 
                          C 30,450 30,300 60,200 Z
                        " fill="none" stroke="#FFFFFF" strokeWidth="12" />
                      </svg>

                      {/* Floating Dark Green Badge overlay */}
                      <div className="absolute top-12 right-2 sm:right-6 bg-[#14382B] text-white p-4 rounded-full shadow-2xl border-2 border-white/30 flex flex-col items-center justify-center text-center w-28 h-28 transform hover:scale-105 transition-transform z-10">
                        <Heart className="w-4 h-4 text-terracotta-500 mb-0.5" />
                        <p className="font-serif italic text-xs leading-tight text-sand-100">Good Food</p>
                        <p className="font-bold text-[10px] text-[#FF5722] uppercase tracking-wider">Great Mood</p>
                      </div>

                    </div>
                  </div>

                </div>

              </div>
            </section>

            {/* 4 Feature Banner Pills */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-sand-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-slate-800">
                
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-sand-200">
                    <Utensils className="w-6 h-6 text-[#14382B]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Wide Restaurant Choice</h4>
                    <p className="text-xs text-slate-500">Top restaurants near you</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-sand-200">
                    <Calendar className="w-6 h-6 text-[#14382B]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Easy Table Booking</h4>
                    <p className="text-xs text-slate-500">Book in just a few clicks</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-sand-200">
                    <ShoppingBag className="w-6 h-6 text-[#14382B]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Pre-Order & Save Time</h4>
                    <p className="text-xs text-slate-500">Order ahead, dine better</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-sand-200">
                    <Tag className="w-6 h-6 text-[#14382B]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">Exclusive Offers</h4>
                    <p className="text-xs text-slate-500">Best deals for you</p>
                  </div>
                </div>

              </div>
            </section>

            {/* Popular Places & Restaurants Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">Popular Places & Restaurants</h2>
                  <p className="text-xs text-slate-500 font-medium">Top rated dining venues & bistros near your location</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setCurrentTab('restaurants')}
                    className="text-xs font-bold text-[#D84315] hover:text-[#BF360C] flex items-center gap-1 transition-colors cursor-pointer bg-orange-50 px-3.5 py-2 rounded-xl border border-orange-200"
                  >
                    View All Restaurants <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {restaurantsLoading ? (
                <div className="space-y-4">
                  {slowBackendNotice && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-4 py-2.5 rounded-2xl flex items-center gap-2">
                      <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                      Waking up dining server on Render… First visit after idle time may take a few seconds.
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="bg-white rounded-3xl overflow-hidden border border-sand-200 animate-pulse">
                        <div className="h-44 bg-slate-200" />
                        <div className="p-4 space-y-2.5">
                          <div className="h-4 bg-slate-200 rounded w-3/4" />
                          <div className="h-3 bg-slate-100 rounded w-1/2" />
                          <div className="h-3 bg-slate-100 rounded w-2/3 pt-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : restaurants.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...restaurants]
                    .sort((a, b) => {
                      if (a.isPromoted && !b.isPromoted) return -1;
                      if (!a.isPromoted && b.isPromoted) return 1;
                      if (b.rating !== a.rating) return b.rating - a.rating;
                      return (b.avgCostForTwo || 0) - (a.avgCostForTwo || 0);
                    })
                    .map((rest, index) => (
                      <div
                        key={rest._id}
                        onClick={() => handleOpenDetail(rest._id)}
                        className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-sand-200 transition-all cursor-pointer group relative"
                      >
                        <div className="relative h-44 overflow-hidden bg-slate-100">
                          <img
                            src={rest.photos?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800'}
                            alt={rest.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          
                          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                            {rest.isPromoted && (
                              <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow flex items-center gap-1 border border-amber-300">
                                <Sparkles className="w-3 h-3 text-slate-950" /> PROMOTED
                              </span>
                            )}
                            <span className="bg-[#D84315] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow uppercase">
                              {rest.discountPercent || 20}% OFF
                            </span>
                            <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow backdrop-blur-md flex items-center gap-1 ${
                              rest.isPureVeg
                                ? 'bg-emerald-600/90 text-white'
                                : 'bg-rose-600/90 text-white'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${rest.isPureVeg ? 'bg-emerald-200' : 'bg-rose-200'}`} />
                              {rest.isPureVeg ? 'Pure Veg' : 'Veg & Non-Veg'}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-slate-900 text-base group-hover:text-[#D84315] transition-colors truncate">
                              {rest.name}
                            </h3>
                            <span className="text-xs font-bold text-[#14382B] flex items-center gap-0.5">
                              ★ {rest.rating || 4.5}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span className="truncate">{rest.tagline || 'Rooftop & Bistro'}</span>
                            <span className="flex items-center gap-1 font-semibold text-slate-700">
                              <MapPin className="w-3 h-3 text-[#D84315]" /> {rest.city}
                            </span>
                          </div>

                          <div className="pt-2 border-t border-sand-100 flex items-center justify-between text-xs font-bold text-slate-700">
                            <span>₹{rest.avgCostForTwo || 800} <span className="text-[10px] text-slate-400 font-normal">for two</span></span>
                            <span className="text-[10px] text-[#14382B] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 font-bold">
                              {rest.distance !== null && rest.distance !== undefined ? `${rest.distance} km away` : '📍 Nearby'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center border border-sand-200 max-w-lg mx-auto">
                  <Utensils className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="font-bold text-slate-900 text-base">No restaurants listed for this filter.</p>
                  {(!user || user.role === 'provider' || user.role === 'admin') && (
                    <p className="text-xs text-slate-500 mt-1">Register a partner venue in Partner POS & KDS above!</p>
                  )}
                </div>
              )}
            </section>

          </div>
        )}

        <Suspense fallback={<PageLoader />}>
          {currentTab === 'restaurants' && (
            <RestaurantsPage
              onOpenDetail={handleOpenDetail}
              initialCity={location ? location.split(',')[0].trim() : 'Bhopal'}
              initialSearchMode={searchMode}
              initialDate={searchDate}
              initialTime={searchTime}
              initialGuests={searchGuests}
            />
          )}

          {currentTab === 'detail' && selectedRestaurantId && (
            <RestaurantDetailPage
              restaurantId={selectedRestaurantId}
              onBack={() => setCurrentTab('home')}
              user={user}
              onOpenAuth={() => setIsAuthOpen(true)}
              initialDate={searchDate}
              initialTime={searchTime}
              initialGuests={searchGuests}
            />
          )}

          {currentTab === 'provider' && (
            <ProviderPortal user={user} onOpenAuth={() => setIsAuthOpen(true)} />
          )}

          {currentTab === 'profile' && (
            <CustomerProfilePage
              user={user}
              onOpenAuth={() => setIsAuthOpen(true)}
              onLogout={handleLogout}
              onUserUpdate={(updatedUser) => setUser(updatedUser)}
              initialTab={profileSubTab}
              onSubTabChange={(tab) => setProfileSubTab(tab)}
            />
          )}

          {currentTab === 'admin' && (
            user && user.role === 'admin' ? (
              <AdminDashboardPage adminUser={user} onLogout={handleLogout} />
            ) : (
              <AdminLoginPage onLoginSuccess={(u) => setUser(u)} />
            )
          )}

          {(currentTab === 'privacy' || currentTab === 'terms' || currentTab === 'cookies') && (
            <LegalDocumentPage
              docKey={currentTab}
              onNavigateDoc={(docKey) => navigateToTab(docKey)}
              onBackHome={() => navigateToTab('home')}
            />
          )}
        </Suspense>

      </main>

      {/* Floating Shushi AI Assistant Widget */}
      <Suspense fallback={null}>
        <AiFoodAssistant restaurantId={selectedRestaurantId} onOpenDetail={handleOpenDetail} />
      </Suspense>

      {/* Bottom Cookie Consent Banner (Prompted & stored only on user login when no choice is saved) */}
      <CookieBanner
        user={user}
        shouldPrompt={justLoggedIn}
        onPromptHandled={() => setJustLoggedIn(false)}
        forceOpen={cookieSettingsOpen}
        onCloseForceOpen={() => setCookieSettingsOpen(false)}
        onOpenFullPolicy={(docKey) => navigateToTab(docKey)}
      />

      {/* Footer */}
      <Footer
        onOpenAdminLogin={() => navigateToTab('admin')}
        onOpenCookieSettings={() => setCookieSettingsOpen(true)}
        onOpenLegalPage={(docKey) => navigateToTab(docKey)}
        isHomePage={currentTab === 'home'}
        user={user}
      />

      {/* Auth Modal - Always redirects to Home page by default after login */}
      {isAuthOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            googleClientId={googleClientId}
            onOpenLegalPage={(docKey) => navigateToTab(docKey)}
            onAuthSuccess={(u) => {
              setUser(u);
              setJustLoggedIn(true);
              setSelectedRestaurantId(null);
              setProfileSubTab('profile');
              navigateToTab('home');
              fetchRestaurants();
              window.scrollTo(0, 0);
            }}
          />
        </Suspense>
      )}

      {/* Past Time Modal */}
      <PastTimeModal
        isOpen={isPastTimeModalOpen}
        onClose={() => setIsPastTimeModalOpen(false)}
        selectedDate={searchDate}
        selectedTime={searchTime}
        nearestDate={nearestFutureSlot.date}
        nearestTime={nearestFutureSlot.time}
        onSelectNearestTime={handleSelectNearestTime}
      />

    </div>
  );
}
