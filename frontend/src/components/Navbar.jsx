import React from 'react';
import { Store, User, LogOut, ShieldCheck, Home, Utensils, Calendar, ChefHat, BarChart2, ShoppingBag } from 'lucide-react';

export default function Navbar({ user, onOpenAuth, onLogout, currentTab, setCurrentTab, profileSubTab = 'profile', onNavigate }) {
  const handleGoProfile = (subTab) => {
    if (onNavigate) {
      onNavigate('profile', subTab);
    } else {
      setCurrentTab('profile');
    }
  };

  const isAdmin = (user && user.role === 'admin') || currentTab === 'admin';
  const isProvider = user && user.role === 'provider';

  // ==========================================
  // 1. ADMIN EXCLUSIVE NAVBAR
  // ==========================================
  if (isAdmin) {
    return (
      <header className="sticky top-0 z-40 bg-[#14382B] text-white border-b border-forest-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/logo.png" 
              alt="bookmyorder" 
              className="h-10 sm:h-12 w-auto object-contain bg-white/95 rounded-xl p-1 shadow"
            />
            <div>
              <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Admin Console
              </span>
              <h2 className="text-sm sm:text-base font-black text-white">Platform Operations & Control</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full border border-white/20 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-bold">{user?.name || 'Super Admin'}</span>
            </div>

            <button
              onClick={onLogout}
              className="bg-rose-600/90 hover:bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  // ==========================================
  // 2. PROVIDER EXCLUSIVE NAVBAR
  // ==========================================
  if (isProvider) {
    return (
      <header className="sticky top-0 z-40 bg-white border-b border-sand-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between">
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img 
              src="/logo.png" 
              alt="bookmyorder" 
              className="h-10 sm:h-14 w-auto object-contain"
            />
            <span className="hidden sm:inline-block bg-forest-900 text-white text-[10px] font-extrabold px-3 py-1 rounded-full">
              Partner Hub: POS & KDS
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setCurrentTab('home')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                currentTab === 'home'
                  ? 'bg-forest-900 text-white shadow-xs'
                  : 'bg-[#FAF8F5] text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('provider')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                currentTab === 'provider'
                  ? 'bg-forest-900 text-white shadow-xs'
                  : 'bg-[#FAF8F5] text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5 text-terracotta-500" />
              <span>Partner Hub</span>
            </button>

            <div className="hidden md:flex items-center gap-2 bg-[#FAF8F5] px-3.5 py-1.5 rounded-full border border-sand-200 text-xs">
              <div className="w-7 h-7 rounded-full bg-forest-900 text-white flex items-center justify-center font-bold text-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'P'}
              </div>
              <div className="text-left hidden sm:block">
                <p className="font-extrabold text-slate-900 text-xs leading-tight">{user?.name || 'Partner Manager'}</p>
                <p className="text-[10px] text-emerald-700 font-semibold leading-tight">Partner Account</p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="px-3.5 py-2 rounded-xl bg-sand-100 hover:bg-sand-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer border border-sand-200"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Partner Bottom Nav Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-sand-200 shadow-lg py-2 px-6 flex items-center justify-around">
          <button
            onClick={() => setCurrentTab('home')}
            className={`flex flex-col items-center gap-0.5 font-extrabold text-[10px] ${
              currentTab === 'home' ? 'text-forest-900' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </button>
          <button
            onClick={() => setCurrentTab('provider')}
            className={`flex flex-col items-center gap-0.5 font-extrabold text-[10px] ${
              currentTab === 'provider' ? 'text-forest-900' : 'text-slate-500'
            }`}
          >
            <ChefHat className="w-5 h-5" />
            <span>KDS & Orders</span>
          </button>
          <button
            onClick={onLogout}
            className="flex flex-col items-center gap-0.5 text-slate-500 font-bold text-[10px]"
          >
            <LogOut className="w-5 h-5 text-rose-600" />
            <span>Logout</span>
          </button>
        </div>
      </header>
    );
  }

  // ==========================================
  // 3. REGULAR CUSTOMER & VISITOR NAVBAR
  // ==========================================
  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-sand-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between">
          
          {/* Brand Logo */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <img 
              src="/logo.png" 
              alt="bookmyorder - Skip The Queue" 
              className="h-11 sm:h-16 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </div>

          {/* Navigation Tabs (Desktop) */}
          <nav className="hidden md:flex items-center gap-1.5 bg-[#FAF8F5] px-3 py-1.5 rounded-full border border-sand-200">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'home' 
                  ? 'bg-[#14382B] text-white shadow' 
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => setCurrentTab('restaurants')}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'restaurants' 
                  ? 'bg-[#14382B] text-white shadow' 
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Restaurants
            </button>
            
            {/* Always show Partner POS & KDS to unauthenticated visitors */}
            {!user && (
              <button
                onClick={() => setCurrentTab('provider')}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  currentTab === 'provider' 
                    ? 'bg-[#14382B] text-white shadow' 
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Store className="w-4 h-4 text-[#FF5722]" />
                Partner POS & KDS
              </button>
            )}

            {user && (
              <button
                onClick={() => handleGoProfile('bookings')}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  currentTab === 'profile' && profileSubTab === 'bookings'
                    ? 'bg-[#14382B] text-white shadow' 
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                My Bookings
              </button>
            )}
          </nav>

          {/* User Account / Sign In */}
          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={() => handleGoProfile('profile')}
                title="Click to view My Profile & Settings"
                className={`flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border transition-all cursor-pointer group ${
                  currentTab === 'profile' && profileSubTab === 'profile'
                    ? 'bg-[#14382B] text-white border-[#14382B] shadow-md'
                    : 'bg-[#FAF8F5] hover:bg-sand-100 text-slate-800 border-sand-200 shadow-sm'
                }`}
              >
                <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0 bg-[#14382B] text-white flex items-center justify-center font-extrabold text-sm">
                  {user.avatar && !user.avatar.includes('photo-1535713875002-d1d0cf377fde') ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-emerald-300" />
                  )}
                </div>
                <div className="text-left text-xs hidden sm:block">
                  <div className="flex items-center gap-1 font-bold leading-tight">
                    <span className="truncate max-w-[110px]">{user.name}</span>
                    {user.isEmailVerified && (
                      <span title="Verified Diner Account" className="text-sky-500 font-extrabold text-xs">
                        ✔
                      </span>
                    )}
                  </div>
                  <p className={`text-[10px] font-medium leading-none mt-0.5 ${currentTab === 'profile' && profileSubTab === 'profile' ? 'text-sand-200' : 'text-[#FF5722]'}`}>
                    View Profile
                  </p>
                </div>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="bg-[#14382B] hover:bg-[#1B4D36] text-white px-4 sm:px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow transition-all flex items-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>Login / Sign Up</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* MOBILE APP-STYLE FIXED BOTTOM NAVIGATION BAR */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-sand-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] py-1.5 px-3 flex items-center justify-around">
        <button
          type="button"
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            currentTab === 'home' ? 'text-forest-900 font-black' : 'text-slate-500 font-medium'
          }`}
        >
          <Home className={`w-5 h-5 ${currentTab === 'home' ? 'stroke-[2.5] text-forest-900' : ''}`} />
          <span className="text-[10px]">Home</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('restaurants')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            currentTab === 'restaurants' ? 'text-forest-900 font-black' : 'text-slate-500 font-medium'
          }`}
        >
          <Utensils className={`w-5 h-5 ${currentTab === 'restaurants' ? 'stroke-[2.5] text-forest-900' : ''}`} />
          <span className="text-[10px]">Explore</span>
        </button>

        {user ? (
          <button
            type="button"
            onClick={() => handleGoProfile('bookings')}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
              currentTab === 'profile' && profileSubTab === 'bookings' ? 'text-[#FF5722] font-black' : 'text-slate-500 font-medium'
            }`}
          >
            <Calendar className={`w-5 h-5 ${currentTab === 'profile' && profileSubTab === 'bookings' ? 'stroke-[2.5] text-[#FF5722]' : ''}`} />
            <span className="text-[10px]">Bookings</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCurrentTab('provider')}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
              currentTab === 'provider' ? 'text-forest-900 font-black' : 'text-slate-500 font-medium'
            }`}
          >
            <Store className={`w-5 h-5 text-[#FF5722] ${currentTab === 'provider' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px]">Partner POS</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (user) {
              handleGoProfile('profile');
            } else {
              onOpenAuth();
            }
          }}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-all ${
            currentTab === 'profile' && profileSubTab === 'profile' ? 'text-forest-900 font-black' : 'text-slate-500 font-medium'
          }`}
        >
          <User className={`w-5 h-5 ${currentTab === 'profile' && profileSubTab === 'profile' ? 'stroke-[2.5] text-forest-900' : ''}`} />
          <span className="text-[10px]">{user ? 'Profile' : 'Sign In'}</span>
        </button>
      </nav>
    </>
  );
}
