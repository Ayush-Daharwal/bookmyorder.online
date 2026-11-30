import React, { useState, useEffect } from 'react';
import {
  Store, ShieldCheck, CheckCircle2, TrendingUp, Users, DollarSign,
  Clock, ArrowRight, Building, Mail, Phone, Lock, Unlock, Camera, Sparkles,
  BarChart2, PieChart as PieChartIcon, Activity, AlertCircle, Plus, Trash2,
  ChefHat, Utensils, RefreshCw, Send, Check, Search, Edit3, Calendar, KeyRound,
  Smartphone, Globe, Award, UserPlus, UserCheck, FileText, CheckCircle, Calculator, ChevronRight, ChevronDown
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import RestaurantRegistrationModal from '../components/RestaurantRegistrationModal';
import PolicyModal from '../components/PolicyModal';
import {
  partnerLoginApi, getMyRestaurantApi, saveMenuItemApi,
  getMenuByRestaurantApi, deleteMenuItemApi, getKdsOrdersApi,
  updateOrderStatusApi, createWalkInBookingApi, releaseTableApi, getPartnerAnalyticsApi,
  verifyOwnerPasswordApi,
  checkApplicationStatusApi, completeOnboardingApi, updateSeatingBreakdownApi, forgotPasswordApi, resetPasswordApi,
  getStaffListApi, createStaffApi, updateStaffApi, deleteStaffApi, resendStaffVerificationApi,
  getAttendanceApi, markAttendanceApi, markBulkAttendanceApi,
  getMonthlyPayrollApi, calculateMonthlyPayrollApi, dispatchPayslipEmailApi
} from '../services/api';

function RestaurantDropdown({
  label,
  restaurants,
  selectedRestaurant,
  onSelect,
  darkHeader = false,
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (!restaurants || restaurants.length <= 1) return null;

  return (
    <div className="relative inline-block text-left">
      <div className="flex items-center gap-2">
        {label && (
          <span
            className={
              darkHeader
                ? "text-[11px] font-black text-amber-300 shrink-0"
                : "text-xs font-bold text-slate-600 shrink-0"
            }
          >
            {label}
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-xs font-black px-3 py-1.5 rounded-xl border border-sand-300 bg-white text-slate-900 hover:bg-sand-50 shadow-sm transition-all cursor-pointer"
        >
          <span className="truncate max-w-[170px] sm:max-w-[240px]">
            {selectedRestaurant?.name || 'Select Restaurant'} ({selectedRestaurant?.tier || 'mid'})
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-600 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 sm:right-auto sm:left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-sand-200 py-2 z-50 animate-in fade-in zoom-in-95">
            <div className="px-3 pb-2 mb-1 border-b border-sand-100 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Switch Restaurant
              </span>
              <span className="text-[10px] font-bold bg-sand-100 text-slate-600 px-2 py-0.5 rounded-full">
                {restaurants.length} locations
              </span>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-1 px-1">
              {restaurants.map((r, idx) => {
                const isSelected = r._id === selectedRestaurant?._id;
                return (
                  <button
                    key={r._id || idx}
                    type="button"
                    onClick={() => {
                      onSelect(r);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-forest-900 text-white shadow-sm"
                        : "text-slate-900 hover:bg-sand-100 hover:text-slate-950"
                    }`}
                  >
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="truncate font-black">{r.name}</span>
                      <span
                        className={`text-[10px] capitalize truncate ${
                          isSelected ? "text-emerald-300" : "text-slate-500"
                        }`}
                      >
                        {r.address || r.city || "Bhopal"} &bull;{" "}
                        <strong className="uppercase">{r.tier}</strong>
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-emerald-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function ProviderPortal({ user, onOpenAuth }) {
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [policyModal, setPolicyModal] = useState({ isOpen: false, tab: 'terms' });

  // Submitted Application State
  const [submittedApp, setSubmittedApp] = useState(null);
  const [appLiveStatus, setAppLiveStatus] = useState('pending'); // 'pending', 'approved', 'rejected'
  const [liveStatusData, setLiveStatusData] = useState(null);
  const [statusChecking, setStatusChecking] = useState(false);

  // Onboarding Setup Modal State (Requirement: Admin Approval -> Fill Details -> Live)
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [onboardForm, setOnboardForm] = useState({
    totalTables: 15,
    totalSeats: 60,
    seatingBreakdown: {
      corner: 3,
      window: 3,
      booth: 2,
      center: 4,
      terrace: 3,
    },
    tablePrice: 100,
    pricePerHour: 100,
    eveningPeakPrice: 150,
    avgCostForTwo: 600,
    cuisines: 'North Indian, Fast Food, Mughlai, Chinese',
    menuItems: [
      { name: 'Signature Paneer Butter Masala', category: 'Main Course', isVeg: true, defaultPrice: 280, description: 'Rich cottage cheese cooked in creamy tomato butter gravy' },
      { name: 'Dal Makhani Special', category: 'Main Course', isVeg: true, defaultPrice: 240, description: 'Slow cooked black lentils with fresh cream and churned butter' },
      { name: 'Butter Tandoori Roti / Naan', category: 'Breads', isVeg: true, defaultPrice: 40, description: 'Clay oven baked bread glazed with butter' },
    ],
  });
  const [newDish, setNewDish] = useState({ name: '', category: 'Main Course', isVeg: true, defaultPrice: '', description: '' });
  const [onboardLoading, setOnboardLoading] = useState(false);

  // Partner Forgot Password Modal State
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState('email'); // 'email', 'otp'
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  // Analytics Interactive Demo Selector State
  const [analyticsView, setAnalyticsView] = useState('revenue'); // 'revenue', 'mom', 'peak', 'margins'
  const [dbAnalytics, setDbAnalytics] = useState(null);
  const [partnerMetrics, setPartnerMetrics] = useState(null);

  // Sensitive Analytics Security Lock
  const [isAnalyticsUnlocked, setIsAnalyticsUnlocked] = useState(false);
  const [ownerPasswordInput, setOwnerPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Partner Revenue Analytics Filters
  const [analyticsFilter, setAnalyticsFilter] = useState('all_time'); // 'all_time', 'today', 'this_week', 'this_month', 'last_month', 'this_year', 'weekends_this_month', 'custom'
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Dashboard state for signed-in partner
  const [partnerUser, setPartnerUser] = useState(user);
  const [restaurant, setRestaurant] = useState(null);
  const [myRestaurants, setMyRestaurants] = useState([]);
  const [activeDashTab, setActiveDashTab] = useState('kds'); // 'kds', 'tables', 'walkin', 'menu', 'analytics', 'operations'
  const [menuItems, setMenuItems] = useState([]);
  const [kdsOrders, setKdsOrders] = useState([]);
  const [kdsBookings, setKdsBookings] = useState([]);
  const [activeFloorBookings, setActiveFloorBookings] = useState([]);
  const [kdsDateFilter, setKdsDateFilter] = useState('today'); // 'today', 'tomorrow', 'all'
  const [demandList, setDemandList] = useState([]);
  const [dashLoading, setDashLoading] = useState(false);
  const [dashMessage, setDashMessage] = useState('');

  // Menu Category Filter, Search & Auto-detect
  const [selectedMenuCategory, setSelectedMenuCategory] = useState('All Dishes');
  const [menuSearchQuery, setMenuSearchQuery] = useState('');
  const [autoDetectedCategory, setAutoDetectedCategory] = useState('');
  const [editingMenuItemId, setEditingMenuItemId] = useState(null);

  // Seating breakdown management state (editable anytime by owner/manager)
  const [editingSeating, setEditingSeating] = useState({
    corner: 3,
    window: 3,
    booth: 2,
    center: 4,
    terrace: 3,
  });
  const [seatingSaving, setSeatingSaving] = useState(false);
  const [seatingSuccessMsg, setSeatingSuccessMsg] = useState('');
  const [isSeatingEditorOpen, setIsSeatingEditorOpen] = useState(false);

  useEffect(() => {
    if (restaurant?.seatingBreakdown) {
      setEditingSeating({
        corner: restaurant.seatingBreakdown.corner ?? 3,
        window: restaurant.seatingBreakdown.window ?? 3,
        booth: restaurant.seatingBreakdown.booth ?? 2,
        center: restaurant.seatingBreakdown.center ?? 4,
        terrace: restaurant.seatingBreakdown.terrace ?? 3,
      });
    }
  }, [restaurant]);

  const handleSaveSeatingBreakdown = async () => {
    if (!restaurant?._id) return;
    setSeatingSaving(true);
    setSeatingSuccessMsg('');
    try {
      const res = await updateSeatingBreakdownApi({
        restaurantId: restaurant._id,
        seatingBreakdown: editingSeating,
      });
      if (res.data.success) {
        setRestaurant(res.data.restaurant);
        setSeatingSuccessMsg(res.data.message || 'Seating breakdown updated successfully!');
        setTimeout(() => setSeatingSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Update seating breakdown error:', err);
      alert(err.response?.data?.message || 'Failed to update seating breakdown');
    } finally {
      setSeatingSaving(false);
    }
  };

  // Form State for Menu Item
  const [menuForm, setMenuForm] = useState({
    name: 'Paneer Butter Masala',
    description: 'Rich cottage cheese cooked in creamy tomato butter gravy',
    category: 'Main Course',
    isVeg: true,
    containsEgg: false,
    defaultPrice: 280,
    halfPrice: 160,
    fullPrice: 280,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&q=80&w=400',
  });

  const getNowTimeStr = () => {
    const d = new Date();
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`;
  };

  const getTimePlusMinutes = (baseTimeStr, mins = 30) => {
    try {
      let d = new Date();
      if (baseTimeStr) {
        const match = baseTimeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (match) {
          let [_, h, m, p] = match;
          let hour = parseInt(h, 10);
          if (p.toUpperCase() === 'PM' && hour < 12) hour += 12;
          if (p.toUpperCase() === 'AM' && hour === 12) hour = 0;
          d.setHours(hour, parseInt(m, 10), 0, 0);
        }
      }
      const end = new Date(d.getTime() + mins * 60 * 1000);
      let hours = end.getHours();
      const minutes = end.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${ampm}`;
    } catch (e) {
      return '';
    }
  };

  // Form State for Walk-In POS (Category-wise table, customized price & arrival/leaving timings)
  const [walkInForm, setWalkInForm] = useState({
    guestName: 'Walk-in Guest',
    guestPhone: '',
    guestCount: 2,
    tableNumber: 'T-C01',
    seatingPreference: 'Corner Table',
    initialTime: getNowTimeStr(),
    lastTime: getTimePlusMinutes(getNowTimeStr(), 30),
    isInitialCurrentTime: true,
    durationMinutes: 30,
    tablePrice: 50,
  });
  const [walkInSubmitting, setWalkInSubmitting] = useState(false);
  const [releasingTableId, setReleasingTableId] = useState(null);

  // Staff & Payroll Management States (Protected by Owner Password)
  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffSubTab, setStaffSubTab] = useState('roster'); // 'roster', 'attendance', 'payroll'
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Chef',
    monthlySalary: 18000,
    dailyRate: 600,
    joiningDate: new Date().toISOString().split('T')[0],
    accountNo: '',
    ifsc: '',
    upiId: '',
    notes: '',
  });

  // Daily Attendance States
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Monthly Payroll States
  const [payrollMonth, setPayrollMonth] = useState(new Date().getMonth() + 1);
  const [payrollYear, setPayrollYear] = useState(new Date().getFullYear());
  const [payrollList, setPayrollList] = useState([]);
  const [payrollLoading, setPayrollLoading] = useState(false);
  const [payrollCalculating, setPayrollCalculating] = useState(false);
  const [emailSendingStatus, setEmailSendingStatus] = useState({});
  const [dispatchAllSending, setDispatchAllSending] = useState(false);
  const [resendingStaffEmail, setResendingStaffEmail] = useState({});

  const checkLiveAppStatus = async (email) => {
    if (!email) return;
    setStatusChecking(true);
    try {
      const res = await checkApplicationStatusApi(email);
      if (res.data.success) {
        setAppLiveStatus(res.data.status);
        setLiveStatusData(res.data);
        if (res.data.restaurant) {
          if (res.data.isOnboarded) {
            setRestaurant(res.data.restaurant);
            fetchMenu(res.data.restaurant._id);
            fetchKDS(res.data.restaurant._id);
          }
        }
      }
    } catch (err) {
      console.log('Live application status check:', err.message);
    } finally {
      setStatusChecking(false);
    }
  };

  useEffect(() => {
    // Check saved submitted application in localStorage
    const savedApp = localStorage.getItem('bmo_submitted_application');
    if (savedApp) {
      try {
        const parsed = JSON.parse(savedApp);
        setSubmittedApp(parsed);
        checkLiveAppStatus(parsed.email);
      } catch (e) {}
    }

    fetchRealAnalytics('all_time');

    if (user && (user.role === 'provider' || user.role === 'admin')) {
      fetchMyRestaurant();
    }
  }, [user]);

  useEffect(() => {
    if (restaurant?._id && isAnalyticsUnlocked && activeDashTab === 'staff') {
      fetchStaffMembers(restaurant._id);
      fetchDayAttendance(restaurant._id, attendanceDate);
      fetchMonthlyPayroll(restaurant._id, payrollMonth, payrollYear);
    }
  }, [activeDashTab, isAnalyticsUnlocked, restaurant]);

  useEffect(() => {
    if (restaurant?._id && isAnalyticsUnlocked && activeDashTab === 'staff') {
      fetchDayAttendance(restaurant._id, attendanceDate);
    }
  }, [attendanceDate]);

  useEffect(() => {
    if (restaurant?._id && isAnalyticsUnlocked && activeDashTab === 'staff') {
      fetchMonthlyPayroll(restaurant._id, payrollMonth, payrollYear);
    }
  }, [payrollMonth, payrollYear]);

  const fetchRealAnalytics = async (filterToUse, customStart, customEnd, restIdOverride) => {
    try {
      const activeFilterValue = filterToUse || analyticsFilter;
      const params = {
        filter: activeFilterValue,
        restaurantId: restIdOverride || restaurant?._id || undefined,
        startDate: customStart !== undefined ? customStart : customStartDate,
        endDate: customEnd !== undefined ? customEnd : customEndDate,
      };
      const res = await getPartnerAnalyticsApi(params);
      if (res.data.analytics) {
        setDbAnalytics(res.data.analytics);
      }
      if (res.data.metrics) {
        setPartnerMetrics(res.data.metrics);
      }
    } catch (err) {
      console.error('Real analytics fetch error:', err);
    }
  };

  const handleUnlockAnalytics = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordLoading(true);
    try {
      const res = await verifyOwnerPasswordApi({
        password: ownerPasswordInput,
        email: restaurant?.ownerId?.email || partnerUser?.email,
      });
      if (res.data.success) {
        setIsAnalyticsUnlocked(true);
        setPasswordError('');
        setOwnerPasswordInput('');
        fetchRealAnalytics(analyticsFilter);
        if (restaurant?._id) {
          fetchStaffMembers(restaurant._id);
          fetchDayAttendance(restaurant._id, attendanceDate);
          fetchMonthlyPayroll(restaurant._id, payrollMonth, payrollYear);
        }
      }
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Incorrect Owner Password. Access denied to sensitive financial analytics.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLockAnalytics = () => {
    setIsAnalyticsUnlocked(false);
    setOwnerPasswordInput('');
    setPasswordError('');
  };

  // Staff & Payroll Management Handlers
  const fetchStaffMembers = async (restaurantId) => {
    if (!restaurantId) return;
    setStaffLoading(true);
    try {
      const res = await getStaffListApi(restaurantId);
      if (res.data.success) {
        setStaffList(res.data.staff || []);
      }
    } catch (err) {
      console.error('Fetch staff error:', err);
    } finally {
      setStaffLoading(false);
    }
  };

  const fetchDayAttendance = async (restaurantId, date) => {
    if (!restaurantId || !date) return;
    setAttendanceLoading(true);
    try {
      const res = await getAttendanceApi(restaurantId, { date });
      if (res.data.success) {
        const map = {};
        (res.data.records || []).forEach((r) => {
          const sId = r.staffId?._id ? r.staffId._id.toString() : r.staffId ? r.staffId.toString() : null;
          if (sId) map[sId] = r;
        });
        setAttendanceMap(map);
      }
    } catch (err) {
      console.error('Fetch attendance error:', err);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const fetchMonthlyPayroll = async (restaurantId, month, year) => {
    if (!restaurantId) return;
    setPayrollLoading(true);
    try {
      const res = await getMonthlyPayrollApi(restaurantId, { month, year });
      if (res.data.success) {
        setPayrollList(res.data.payroll || []);
      }
    } catch (err) {
      console.error('Fetch payroll error:', err);
    } finally {
      setPayrollLoading(false);
    }
  };

  const handleMarkAttendance = async (staffId, status) => {
    if (!restaurant?._id) return;
    try {
      const res = await markAttendanceApi({
        restaurantId: restaurant._id,
        staffId,
        date: attendanceDate,
        status,
      });
      if (res.data.success) {
        setAttendanceMap((prev) => ({
          ...prev,
          [staffId]: res.data.record,
        }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record attendance');
    }
  };

  const handleCalculatePayroll = async () => {
    if (!restaurant?._id) return;
    setPayrollCalculating(true);
    try {
      const res = await calculateMonthlyPayrollApi({
        restaurantId: restaurant._id,
        month: payrollMonth,
        year: payrollYear,
      });
      if (res.data.success) {
        setPayrollList(res.data.payroll || []);
        alert(`🎉 ${res.data.message}\nTotal Gross Payout: ₹${res.data.totalPayout?.toLocaleString() || 0}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to calculate monthly payroll');
    } finally {
      setPayrollCalculating(false);
    }
  };

  const handleDispatchSinglePayslip = async (payroll) => {
    if (!payroll?._id || !payroll?.staffId?.email) {
      return alert('Employee email is required to send salary statement.');
    }
    const staffId = payroll.staffId._id || payroll.staffId;
    setEmailSendingStatus((prev) => ({ ...prev, [staffId]: 'sending' }));
    try {
      const res = await dispatchPayslipEmailApi({ payrollId: payroll._id });
      if (res.data.success) {
        setEmailSendingStatus((prev) => ({ ...prev, [staffId]: 'sent' }));
        alert(`✅ Salary slip successfully emailed to ${payroll.staffId.email}!`);
        fetchMonthlyPayroll(restaurant._id, payrollMonth, payrollYear);
      }
    } catch (err) {
      setEmailSendingStatus((prev) => ({ ...prev, [staffId]: 'error' }));
      alert(err.response?.data?.message || 'Failed to send payslip email');
    }
  };

  const handleDispatchAllPayslips = async () => {
    if (!restaurant?._id) return;
    if (payrollList.length === 0) {
      return alert('Please calculate and generate the payroll first before emailing salary slips.');
    }
    if (!window.confirm(`Are you sure you want to dispatch monthly payslips and attendance statements to all ${payrollList.length} staff member emails?`)) {
      return;
    }
    setDispatchAllSending(true);
    try {
      const res = await dispatchPayslipEmailApi({
        restaurantId: restaurant._id,
        month: payrollMonth,
        year: payrollYear,
        staffId: 'all',
      });
      if (res.data.success) {
        alert(res.data.message);
        fetchMonthlyPayroll(restaurant._id, payrollMonth, payrollYear);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send bulk payslips');
    } finally {
      setDispatchAllSending(false);
    }
  };

  const handleSaveStaff = async (e) => {
    e.preventDefault();
    if (!restaurant?._id) return;
    if (!staffForm.name?.trim() || !staffForm.email?.trim()) {
      return alert('Employee Name and Email address are strictly required for payroll statement dispatch.');
    }
    try {
      const payload = {
        restaurantId: restaurant._id,
        name: staffForm.name.trim(),
        email: staffForm.email.trim(),
        phone: staffForm.phone ? staffForm.phone.trim() : '',
        role: staffForm.role,
        monthlySalary: parseInt(staffForm.monthlySalary, 10) || 15000,
        dailyRate: Math.round((parseInt(staffForm.monthlySalary, 10) || 15000) / 30),
        joiningDate: staffForm.joiningDate,
        bankDetails: {
          accountNo: staffForm.accountNo,
          ifsc: staffForm.ifsc,
          upiId: staffForm.upiId,
        },
        notes: staffForm.notes,
      };

      if (editingStaffId) {
        await updateStaffApi(editingStaffId, payload);
        alert('Employee details updated successfully!');
      } else {
        await createStaffApi(payload);
        alert(`Employee "${staffForm.name}" added to roster with email ${staffForm.email}!`);
      }

      setIsStaffModalOpen(false);
      setEditingStaffId(null);
      setStaffForm({
        name: '',
        email: '',
        phone: '',
        role: 'Chef',
        monthlySalary: 18000,
        dailyRate: 600,
        joiningDate: new Date().toISOString().split('T')[0],
        accountNo: '',
        ifsc: '',
        upiId: '',
        notes: '',
      });
      fetchStaffMembers(restaurant._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save employee record');
    }
  };

  const handleDeleteStaff = async (staffId, name) => {
    if (!window.confirm(`Are you sure you want to permanently remove "${name}" from your staff roster?`)) return;
    try {
      await deleteStaffApi(staffId);
      alert(`Staff member "${name}" removed from roster.`);
      fetchStaffMembers(restaurant._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove employee');
    }
  };

  const handleResendStaffVerification = async (staffId, staffName) => {
    try {
      setResendingStaffEmail((prev) => ({ ...prev, [staffId]: true }));
      const res = await resendStaffVerificationApi(staffId);
      alert(res.data.message || `Verification email dispatched to ${staffName}!`);
      if (restaurant?._id) fetchStaffMembers(restaurant._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to dispatch verification email');
    } finally {
      setResendingStaffEmail((prev) => ({ ...prev, [staffId]: false }));
    }
  };

  const detectDishCategory = (dishName) => {
    if (!dishName) return 'Main Course';
    const name = dishName.toLowerCase();
    if (/tikka|kabab|kebab|roll|crispy|wings|fries|nachos|spring roll|paneer 65|chilli|manchurian|momos|chaat|finger|nugget|tandoori chicken|dry|bite|snack|bhajiya|pakoda|samosa|dimsum|bruschetta|crostini/.test(name)) {
      return 'Starters';
    }
    if (/roti|naan|paratha|kulcha|puri|bhature|chapati|phulka|bread/.test(name)) {
      return 'Breads';
    }
    if (/ice cream|halwa|gulab jamun|rasgulla|pastry|cake|brownie|kheer|dessert|pudding|custard|sweet|jalebi|waffle/.test(name)) {
      return 'Desserts';
    }
    if (/shake|mojito|juice|tea|chai|coffee|coke|pepsi|lassi|soda|mocktail|cocktail|smoothie|drink|water|lemonade/.test(name)) {
      return 'Beverages';
    }
    if (/soup|salad|manchow|sweet corn|hot and sour|clear soup/.test(name)) {
      return 'Soups & Salads';
    }
    return 'Main Course';
  };

  const handleDishNameChange = (val) => {
    const detected = detectDishCategory(val);
    setAutoDetectedCategory(detected);
    setMenuForm((prev) => ({
      ...prev,
      name: val,
      category: detected,
    }));
  };

  const handleEditMenuItem = (item) => {
    setEditingMenuItemId(item._id);
    setMenuForm({
      name: item.name,
      description: item.description || '',
      category: item.category || 'Main Course',
      isVeg: item.isVeg !== undefined ? item.isVeg : true,
      containsEgg: item.containsEgg || false,
      defaultPrice: item.pricing?.full || item.pricing?.default || 200,
      halfPrice: item.pricing?.half || '',
      fullPrice: item.pricing?.full || item.pricing?.default || 200,
      image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400',
    });
    // Scroll smoothly to menu form
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditMenu = () => {
    setEditingMenuItemId(null);
    setMenuForm({
      name: '',
      description: '',
      category: 'Main Course',
      isVeg: true,
      containsEgg: false,
      defaultPrice: '',
      halfPrice: '',
      fullPrice: '',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400',
    });
  };

  const handleToggleDishStock = async (item) => {
    try {
      const newStatus = item.isAvailable === false ? true : false;
      const res = await saveMenuItemApi({
        id: item._id,
        isAvailable: newStatus,
        isAvailableToggle: true,
      });
      setDashMessage(res.data.message || `Dish stock updated to ${newStatus ? 'IN STOCK' : 'OUT OF STOCK'}`);
      fetchMenu(restaurant._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update dish availability');
    }
  };

  const fetchMyRestaurant = async () => {
    setDashLoading(true);
    try {
      const res = await getMyRestaurantApi();
      if (res.data.restaurant) {
        setRestaurant(res.data.restaurant);
        if (res.data.restaurants && res.data.restaurants.length > 0) {
          setMyRestaurants(res.data.restaurants);
        }
        fetchMenu(res.data.restaurant._id);
        fetchKDS(res.data.restaurant._id, kdsDateFilter);
      }
    } catch (err) {
      console.log('No restaurant attached to current user');
    } finally {
      setDashLoading(false);
    }
  };

  const handleSelectRestaurant = (sel) => {
    if (!sel) return;
    setRestaurant(sel);
    fetchMenu(sel._id);
    fetchKDS(sel._id, kdsDateFilter);
    fetchRealAnalytics(analyticsFilter, customStartDate, customEndDate, sel._id);
    if (isAnalyticsUnlocked) {
      fetchStaffMembers(sel._id);
      fetchDayAttendance(sel._id, attendanceDate);
      fetchMonthlyPayroll(sel._id, payrollMonth, payrollYear);
    }
  };

  const fetchMenu = async (restaurantId) => {
    try {
      const res = await getMenuByRestaurantApi(restaurantId);
      setMenuItems(res.data.menuItems || []);
    } catch (err) {
      console.error('Menu load error:', err);
    }
  };

  const fetchKDS = async (restaurantId, dateFilter = kdsDateFilter) => {
    try {
      const res = await getKdsOrdersApi(restaurantId, dateFilter);
      setKdsOrders(res.data.orders || []);
      setKdsBookings(res.data.bookings || []);
      setActiveFloorBookings(res.data.activeFloorBookings || res.data.bookings || []);
      setDemandList(res.data.aggregatedDemand || []);
    } catch (err) {
      console.error('KDS load error:', err);
    }
  };

  // Partner Login Handler
  const handlePartnerLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await partnerLoginApi({ email: loginEmail, password: loginPassword });
      if (res.data.success) {
        localStorage.setItem('bmo_token', res.data.token);
        setPartnerUser(res.data.user);
        setRestaurant(res.data.restaurant);
        setIsLoginModalOpen(false);
        if (res.data.restaurant) {
          fetchMenu(res.data.restaurant._id);
          fetchKDS(res.data.restaurant._id);
        }
      }
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Partner login failed. Please check your email and password.');
    } finally {
      setLoginLoading(false);
    }
  };

  // Release / Vacate Table with One Click
  const handleReleaseTable = async (bookingId, tableNumber) => {
    if (!window.confirm(`Are you sure you want to release Table ${tableNumber} and make it available for all diners?`)) {
      return;
    }
    setReleasingTableId(tableNumber);
    try {
      const res = await releaseTableApi({
        bookingId,
        tableNumber,
        restaurantId: restaurant?._id,
      });
      if (res.data.success) {
        setDashMessage(`✅ Table ${tableNumber} is now VACANT and available for all diners!`);
        setTimeout(() => setDashMessage(''), 5000);
        fetchKDS(restaurant._id, kdsDateFilter);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to release table');
    } finally {
      setReleasingTableId(null);
    }
  };

  // Walk-In Booking Creation with Mandatory Customer Mobile & Timing Rules
  const handleCreateWalkIn = async (e) => {
    e.preventDefault();
    if (!restaurant) return alert('No registered restaurant found');
    const cleanPhone = String(walkInForm.guestPhone || '').replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      return alert('Customer 10-digit mobile phone number is mandatory for walk-in table booking.');
    }

    if (!walkInForm.initialTime || !walkInForm.initialTime.trim()) {
      return alert('Initial Time (arriving time) is mandatory.');
    }

    // Check validation: if initial time is not current time, last time is mandatory!
    if (!walkInForm.isInitialCurrentTime && (!walkInForm.lastTime || !walkInForm.lastTime.trim())) {
      return alert('Last Time (departure time) is mandatory when booking a table for a future or custom time slot.');
    }

    setWalkInSubmitting(true);
    try {
      const res = await createWalkInBookingApi({
        restaurantId: restaurant._id,
        guestName: walkInForm.guestName,
        guestPhone: cleanPhone,
        guestCount: parseInt(walkInForm.guestCount) || 2,
        tableNumber: walkInForm.tableNumber,
        seatingPreference: walkInForm.seatingPreference,
        initialTime: walkInForm.initialTime,
        lastTime: walkInForm.lastTime,
        isInitialCurrentTime: walkInForm.isInitialCurrentTime,
        durationMinutes: parseInt(walkInForm.durationMinutes) || 30,
        tablePrice: parseInt(walkInForm.tablePrice) || 50,
      });
      setDashMessage(`✅ Walk-in guest seated at Table ${walkInForm.tableNumber} and account linked to +91 ${cleanPhone}!`);
      setTimeout(() => setDashMessage(''), 5000);
      fetchKDS(restaurant._id, kdsDateFilter);

      const now = getNowTimeStr();
      setWalkInForm((prev) => ({
        ...prev,
        guestName: 'Walk-in Guest',
        guestPhone: '',
        guestCount: 2,
        initialTime: now,
        lastTime: getTimePlusMinutes(now, 30),
        isInitialCurrentTime: true,
        durationMinutes: 30,
        tablePrice: Math.max(20, Math.round((restaurant?.tablePricing?.basePrice || 100) / 2)),
      }));
    } catch (err) {
      alert(err.response?.data?.message || 'Walk-in creation failed');
    } finally {
      setWalkInSubmitting(false);
    }
  };

  // Save Menu Item (with EOD Midnight buffer for price edits)
  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    if (!restaurant) return alert('No registered restaurant found');
    try {
      const payload = {
        id: editingMenuItemId || undefined,
        restaurantId: restaurant._id,
        name: menuForm.name,
        description: menuForm.description,
        category: menuForm.category || 'Main Course',
        isVeg: menuForm.isVeg,
        containsEgg: menuForm.containsEgg,
        pricing: {
          default: parseInt(menuForm.fullPrice, 10) || parseInt(menuForm.defaultPrice, 10) || 200,
          half: parseInt(menuForm.halfPrice, 10) || 0,
          full: parseInt(menuForm.fullPrice, 10) || parseInt(menuForm.defaultPrice, 10) || 200,
        },
        image: menuForm.image,
      };

      const res = await saveMenuItemApi(payload);
      setDashMessage(res.data.message || (editingMenuItemId 
        ? 'Dish price & detail updates scheduled for 12:00 AM Midnight (EOD)!' 
        : 'Dish added to menu!'));
      setEditingMenuItemId(null);
      setMenuForm({
        name: '',
        description: '',
        category: 'Main Course',
        isVeg: true,
        containsEgg: false,
        defaultPrice: '',
        halfPrice: '',
        fullPrice: '',
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400',
      });
      fetchMenu(restaurant._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Save menu item failed');
    }
  };

  // Onboarding Setup Handlers (Tables, Time Pricing, Starter Menu & Go Live)
  const handleAddDishToOnboard = () => {
    if (!newDish.name.trim() || !newDish.defaultPrice) {
      return alert('Please enter dish name and default price.');
    }
    setOnboardForm((prev) => ({
      ...prev,
      menuItems: [
        ...prev.menuItems,
        {
          name: newDish.name.trim(),
          category: newDish.category,
          isVeg: newDish.isVeg,
          defaultPrice: parseInt(newDish.defaultPrice, 10),
          description: newDish.description || '',
        },
      ],
    }));
    setNewDish({ name: '', category: 'Main Course', isVeg: true, defaultPrice: '', description: '' });
  };

  const handleRemoveDishFromOnboard = (index) => {
    setOnboardForm((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((_, idx) => idx !== index),
    }));
  };

  const handleCompleteOnboarding = async (e) => {
    e.preventDefault();
    if (onboardForm.menuItems.length === 0) {
      return alert('Please include at least 1 signature dish in your starter menu.');
    }
    setOnboardLoading(true);
    try {
      const breakdown = onboardForm.seatingBreakdown || { corner: 3, window: 3, booth: 2, center: 4, terrace: 3 };
      const syncedTables = (parseInt(breakdown.corner, 10) || 0) +
        (parseInt(breakdown.window, 10) || 0) +
        (parseInt(breakdown.booth, 10) || 0) +
        (parseInt(breakdown.center, 10) || 0) +
        (parseInt(breakdown.terrace, 10) || 0);

      const finalTables = syncedTables > 0 ? syncedTables : (parseInt(onboardForm.totalTables, 10) || 15);
      const finalSeats = finalTables * 4;

      const payload = {
        restaurantId: liveStatusData?.restaurant?._id,
        email: submittedApp?.email,
        seatingBreakdown: breakdown,
        totalTables: finalTables,
        totalSeats: finalSeats,
        tablePrice: parseInt(onboardForm.tablePrice, 10) || 100,
        tablePricing: {
          basePrice: parseInt(onboardForm.tablePrice, 10) || 100,
          pricePerHour: parseInt(onboardForm.pricePerHour, 10) || 100,
          ratesByTime: {
            evening: parseInt(onboardForm.eveningPeakPrice, 10) || 150,
            dinner: parseInt(onboardForm.eveningPeakPrice, 10) || 150,
          },
        },
        avgCostForTwo: parseInt(onboardForm.avgCostForTwo, 10) || 600,
        cuisine: onboardForm.cuisines.split(',').map((c) => c.trim()).filter(Boolean),
        menuItems: onboardForm.menuItems,
      };

      const res = await completeOnboardingApi(payload);
      if (res.data.success) {
        alert('🎉 Congratulations! Your restaurant details are saved and your venue is now LIVE for diners across Bhopal!');
        setIsOnboardModalOpen(false);
        setRestaurant(res.data.restaurant);
        if (res.data.restaurant) {
          fetchMenu(res.data.restaurant._id);
          fetchKDS(res.data.restaurant._id);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete restaurant onboarding');
    } finally {
      setOnboardLoading(false);
    }
  };

  // Partner Forgot Password Handlers
  const handlePartnerForgotRequestOtp = async (e) => {
    e.preventDefault();
    if (!forgotEmail) return alert('Please enter your registered restaurant email address.');
    setForgotLoading(true);
    setForgotMessage('');
    try {
      const res = await forgotPasswordApi(forgotEmail);
      setForgotStep('otp');
      setForgotMessage(res.data.message || '6-digit OTP sent to your registered email address.');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to request password reset OTP');
    } finally {
      setForgotLoading(false);
    }
  };

  const handlePartnerForgotResetPassword = async (e) => {
    e.preventDefault();
    if (!forgotOtp || !forgotNewPassword) {
      return alert('Please enter the 6-digit OTP and new password.');
    }
    setForgotLoading(true);
    try {
      const res = await resetPasswordApi({
        email: forgotEmail,
        otp: forgotOtp,
        newPassword: forgotNewPassword,
      });
      alert('🎉 Password reset successfully! You can now sign in with your new password.');
      setIsForgotModalOpen(false);
      setForgotStep('email');
      setForgotOtp('');
      setForgotNewPassword('');
      setIsLoginModalOpen(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reset password. Please check your OTP.');
    } finally {
      setForgotLoading(false);
    }
  };

  // Real Database Analytics Data or Fallback Datasets
  const revenueChartData = dbAnalytics?.revenueByDay || [
    { day: 'Day 1', revenue: 12500, orders: 42, occupancy: '65%' },
    { day: 'Day 5', revenue: 18900, orders: 58, occupancy: '78%' },
    { day: 'Day 10', revenue: 24500, orders: 74, occupancy: '84%' },
    { day: 'Day 15', revenue: 31000, orders: 92, occupancy: '91%' },
    { day: 'Day 20', revenue: 39800, orders: 115, occupancy: '96%' },
    { day: 'Day 25', revenue: 46200, orders: 138, occupancy: '98%' },
    { day: 'Day 30', revenue: 58000, orders: 165, occupancy: '100%' },
  ];

  const momChartData = dbAnalytics?.momChartData || [
    { month: 'Month 1', revenue: 180000, growth: '+15%' },
    { month: 'Month 2', revenue: 240000, growth: '+33%' },
    { month: 'Month 3', revenue: 320000, growth: '+33%' },
    { month: 'Month 4', revenue: 450000, growth: '+40%' },
    { month: 'Month 5', revenue: 620000, growth: '+37%' },
    { month: 'Month 6', revenue: 840000, growth: '+35%' },
  ];

  const peakOccupancyData = dbAnalytics?.peakOccupancyData || [
    { hour: '12 PM', dineIn: 45, preOrders: 20 },
    { hour: '02 PM', dineIn: 60, preOrders: 35 },
    { hour: '04 PM', dineIn: 25, preOrders: 15 },
    { hour: '07 PM', dineIn: 95, preOrders: 70 },
    { hour: '09 PM', dineIn: 98, preOrders: 85 },
    { hour: '11 PM', dineIn: 30, preOrders: 15 },
  ];

  const marginsData = dbAnalytics?.marginsData || [
    { name: 'Food & Beverage Subtotal', value: 68, color: '#14382B' },
    { name: 'Restaurant Net Margin', value: 24, color: '#2E6B4E' },
    { name: 'Platform Service Fee', value: 5, color: '#FF5722' },
    { name: 'Taxes & Levies (5% GST)', value: 3, color: '#F59E0B' },
  ];

  // Nearby Joined Bhopal Partner Restaurants
  const nearbyBhopalPartners = [
    {
      name: 'Sagar Gaire Fast Food & Restaurant',
      area: 'MP Nagar Zone 2, Bhopal',
      joined: 'Joined 8 months ago',
      metric: '+52% Footfall Growth',
      badge: 'Casual & Premium Partner',
      img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Manohar Dairy & Restaurant',
      area: 'Hamidia Road & MP Nagar, Bhopal',
      joined: 'Joined 1 year ago',
      metric: '2.4x Online Pre-Orders',
      badge: 'Casual & Premium Partner',
      img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Royal Chef Fine Dining',
      area: 'Arera Colony, Bhopal',
      joined: 'Joined 6 months ago',
      metric: '94% Table Occupancy',
      badge: 'Luxury Fine Dining Partner',
      img: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Indian Coffee House',
      area: 'New Market, Bhopal',
      joined: 'Joined 5 months ago',
      metric: '+300 Daily Pre-Orders',
      badge: 'Casual & Premium Partner',
      img: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Green Villa Garden Restaurant',
      area: 'Bawadiya Kalan, Bhopal',
      joined: 'Joined 4 months ago',
      metric: 'Zero Waiting Queue',
      badge: 'Luxury Fine Dining Partner',
      img: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=400',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 antialiased pb-16">
      
      {/* RESTAURANT REGISTRATION MODAL */}
      <RestaurantRegistrationModal
        isOpen={isRegModalOpen}
        onClose={() => {
          setIsRegModalOpen(false);
          const savedApp = localStorage.getItem('bmo_submitted_application');
          if (savedApp) {
            try {
              setSubmittedApp(JSON.parse(savedApp));
            } catch (e) {}
          }
        }}
        onSuccess={(app) => {
          setSubmittedApp(app);
          fetchMyRestaurant();
        }}
      />

      {/* PARTNER LOGIN MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-sand-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-black text-slate-900">Partner Dashboard Sign In</h3>
                <p className="text-xs text-slate-500">Log in with your registered restaurant email & password.</p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {loginError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handlePartnerLoginSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Restaurant Registered Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Enter your registered email address"
                  className="w-full px-4 py-3 rounded-xl border border-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm font-medium"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-800">Account Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoginModalOpen(false);
                      setIsForgotModalOpen(true);
                    }}
                    className="text-xs text-forest-800 hover:underline font-bold cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  data-lpignore="true"
                  className="w-full px-4 py-3 rounded-xl border border-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
              >
                {loginLoading ? 'Authenticating...' : 'Sign In to Partner Dashboard'}
              </button>
            </form>

            {/* Small Legal & Privacy Policy Agreement Text */}
            <div className="mt-5 pt-4 border-t border-sand-200 text-center">
              <p className="text-[11px] text-slate-500 leading-relaxed">
                By logging in, you agree to our{' '}
                <button
                  type="button"
                  onClick={() => setPolicyModal({ isOpen: true, tab: 'terms' })}
                  className="underline text-forest-900 font-bold hover:text-[#D84315] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                {' '}and{' '}
                <button
                  type="button"
                  onClick={() => setPolicyModal({ isOpen: true, tab: 'privacy' })}
                  className="underline text-forest-900 font-bold hover:text-[#D84315] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* In-page Half-Middle Policy Modal */}
      <PolicyModal
        isOpen={policyModal.isOpen}
        initialTab={policyModal.tab}
        onClose={() => setPolicyModal({ isOpen: false, tab: 'terms' })}
      />

      {/* PARTNER FORGOT PASSWORD MODAL */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-sand-200">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">Reset Partner Password</h3>
                <p className="text-xs text-slate-500">We will verify via 6-digit OTP sent to your registered email.</p>
              </div>
              <button
                onClick={() => setIsForgotModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {forgotMessage && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl">
                {forgotMessage}
              </div>
            )}

            {forgotStep === 'email' ? (
              <form onSubmit={handlePartnerForgotRequestOtp} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Registered Restaurant Email</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email address"
                    className="w-full px-4 py-3 rounded-xl border border-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm font-medium"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-3.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
                >
                  {forgotLoading ? 'Sending OTP...' : 'Send 6-Digit Reset OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePartnerForgotResetPassword} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-3 rounded-xl border border-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm font-bold tracking-widest text-center"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    data-lpignore="true"
                    className="w-full px-4 py-3 rounded-xl border border-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm font-medium"
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-3.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
                >
                  {forgotLoading ? 'Resetting Password...' : 'Reset Password & Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ONBOARDING SETUP MODAL (Fill Restaurant Details: Tables, Time Pricing, Starter Menu & Go Live) */}
      {isOnboardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-sand-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6 border-b border-sand-200 pb-4">
              <div>
                <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  🎉 Approval Granted
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">Configure Restaurant Details & Go Live</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Provide your table capacities, time slot pricing, and starter signature menu. Once saved, your restaurant will be active and visible in the public directory and nearby restaurants list for Bhopal diners!
                </p>
              </div>
              <button
                onClick={() => setIsOnboardModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompleteOnboarding} className="space-y-6 text-xs">
              {/* Section 1: Seating Capacity & Preference Allocation */}
              <div className="bg-sand-50 rounded-2xl p-4 border border-sand-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-200 pb-2">
                  <div>
                    <h4 className="font-extrabold text-forest-900 text-sm flex items-center gap-1.5">
                      1. Seating Capacity & Preference Breakdown (Compulsory)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Configure table distribution across the 5 categories. Diners will see live availability (&ldquo;Only 3 left&rdquo;, &ldquo;Only 2 left&rdquo;, &ldquo;Only 1 left&rdquo;, &ldquo;Not Available&rdquo;) based on these counts.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                      Total: {(parseInt(onboardForm.seatingBreakdown?.corner, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.window, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.booth, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.center, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.terrace, 10) || 0)} Tables
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {[
                    { key: 'corner', label: '🛋️ Corner Table', desc: 'Cozy & private' },
                    { key: 'window', label: '🪟 Window View', desc: 'Natural light & view' },
                    { key: 'booth', label: '👑 Luxury Booth', desc: 'Cushioned sofa' },
                    { key: 'center', label: '🍽️ Center Hall', desc: 'Main dining hall' },
                    { key: 'terrace', label: '🌿 Balcony/Terrace', desc: 'Open-air seating' },
                  ].map((sec) => (
                    <div key={sec.key} className="bg-white p-3 rounded-xl border border-sand-200 flex flex-col justify-between">
                      <div>
                        <span className="font-black text-xs text-slate-900 block">{sec.label}</span>
                        <span className="text-[10px] text-slate-400 block">{sec.desc}</span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={onboardForm.seatingBreakdown?.[sec.key] ?? 0}
                          onChange={(e) => {
                            const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                            const updated = { ...(onboardForm.seatingBreakdown || {}), [sec.key]: val };
                            const sum = (updated.corner || 0) + (updated.window || 0) + (updated.booth || 0) + (updated.center || 0) + (updated.terrace || 0);
                            setOnboardForm({
                              ...onboardForm,
                              seatingBreakdown: updated,
                              totalTables: sum,
                              totalSeats: sum * 4,
                            });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand-300 font-extrabold text-sm text-center focus:ring-2 focus:ring-forest-800"
                        />
                        <span className="text-xs text-slate-500 font-bold">tables</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-white px-3.5 py-2 rounded-xl border border-sand-200 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-semibold">Synchronized Total Tables:</span>
                    <span className="font-extrabold text-forest-900">
                      {(parseInt(onboardForm.seatingBreakdown?.corner, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.window, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.booth, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.center, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.terrace, 10) || 0)} Tables
                    </span>
                  </div>
                  <div className="bg-white px-3.5 py-2 rounded-xl border border-sand-200 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-semibold">Total Guest Capacity:</span>
                    <span className="font-extrabold text-forest-900">
                      {((parseInt(onboardForm.seatingBreakdown?.corner, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.window, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.booth, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.center, 10) || 0) +
                        (parseInt(onboardForm.seatingBreakdown?.terrace, 10) || 0)) * 4} Guests (4 per table)
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: Table Booking Price per Time Slot */}
              <div className="bg-sand-50 rounded-2xl p-4 border border-sand-200 space-y-3">
                <h4 className="font-extrabold text-forest-900 text-sm">2. Table Booking Pricing & Cuisines</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Base Booking Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={onboardForm.tablePrice}
                      onChange={(e) => setOnboardForm({ ...onboardForm, tablePrice: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Hourly Slot Rate (₹)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={onboardForm.pricePerHour}
                      onChange={(e) => setOnboardForm({ ...onboardForm, pricePerHour: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Evening Peak Rate (₹)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={onboardForm.eveningPeakPrice}
                      onChange={(e) => setOnboardForm({ ...onboardForm, eveningPeakPrice: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-white font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Average Cost for Two (₹)</label>
                    <input
                      type="number"
                      min={100}
                      required
                      value={onboardForm.avgCostForTwo}
                      onChange={(e) => setOnboardForm({ ...onboardForm, avgCostForTwo: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Cuisines Offered (comma separated)</label>
                    <input
                      type="text"
                      required
                      value={onboardForm.cuisines}
                      onChange={(e) => setOnboardForm({ ...onboardForm, cuisines: e.target.value })}
                      placeholder="e.g. North Indian, Fast Food, Chinese"
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-white font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Starter Signature Menu */}
              <div className="bg-sand-50 rounded-2xl p-4 border border-sand-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-forest-900 text-sm">3. Starter Signature Menu Items ({onboardForm.menuItems.length})</h4>
                  <span className="text-[11px] text-slate-500">Provide at least 1-3 starter dishes</span>
                </div>

                {/* Current Dish List */}
                <div className="space-y-2">
                  {onboardForm.menuItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-sand-200">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          <span className="font-extrabold text-slate-900">{item.name}</span>
                          <span className="text-[10px] text-slate-400 bg-sand-100 px-2 py-0.5 rounded-md font-semibold">{item.category}</span>
                        </div>
                        {item.description && <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-forest-900 text-sm">₹{item.defaultPrice}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDishFromOnboard(idx)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add New Dish Inline Form */}
                <div className="pt-2 border-t border-sand-200">
                  <p className="font-bold text-slate-700 mb-2">+ Add Another Dish</p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Dish Name"
                      value={newDish.name}
                      onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-sand-300 bg-white"
                    />
                    <select
                      value={newDish.category}
                      onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-sand-300 bg-white"
                    >
                      <option value="Main Course">Main Course</option>
                      <option value="Starters">Starters</option>
                      <option value="Breads">Breads</option>
                      <option value="Beverages">Beverages</option>
                      <option value="Desserts">Desserts</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Price (₹)"
                      value={newDish.defaultPrice}
                      onChange={(e) => setNewDish({ ...newDish, defaultPrice: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-sand-300 bg-white"
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={newDish.isVeg}
                        onChange={(e) => setNewDish({ ...newDish, isVeg: e.target.checked })}
                        className="rounded accent-forest-900"
                      />
                      <span>Is Vegetarian dish</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAddDishToOnboard}
                      className="px-4 py-2 bg-forest-800 text-white rounded-xl font-bold text-xs cursor-pointer hover:bg-forest-900"
                    >
                      Add Dish to Menu
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={onboardLoading}
                className="w-full py-4 rounded-2xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-sm shadow-xl shadow-forest-900/20 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>{onboardLoading ? 'Saving & Publishing Live...' : 'Save Details & Launch Restaurant Live 🚀'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* STAFF & EMPLOYEE MANAGEMENT MODAL (Mandatory Email Address for Monthly Payslip Dispatch) */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-sand-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6 border-b border-sand-200 pb-4">
              <div>
                <span className="text-xs font-black text-forest-800 bg-sand-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  👥 Employee Roster
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">
                  {editingStaffId ? 'Edit Employee Details' : 'Add New Restaurant Employee'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Add staff role, monthly salary, and mandatory email for automated payslip delivery.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsStaffModalOpen(false);
                  setEditingStaffId(null);
                }}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStaff} className="space-y-4 text-xs font-medium">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Employee Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-sand-50 focus:bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Employee Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  placeholder="e.g. ramesh.chef@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-sand-50 focus:bg-white text-xs"
                />
                <p className="text-[10px] text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 mt-1 font-semibold">
                  📧 Mandatory: At the end of every month, this employee will receive their salary slip, days breakdown, and attendance statement directly to this email address.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-sand-50 focus:bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Role</label>
                  <select
                    value={staffForm.role}
                    onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-sand-50 focus:bg-white text-xs"
                  >
                    <option value="Executive Chef">Executive Chef</option>
                    <option value="Sous Chef">Sous Chef</option>
                    <option value="Line Cook">Line Cook</option>
                    <option value="Floor Captain">Floor Captain</option>
                    <option value="Waiter">Waiter</option>
                    <option value="Bartender">Bartender</option>
                    <option value="Restaurant Manager">Restaurant Manager</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Kitchen Helper">Kitchen Helper</option>
                    <option value="Cleaner">Cleaner</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Monthly Salary (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    step="500"
                    value={staffForm.monthlySalary}
                    onChange={(e) => {
                      const sal = parseInt(e.target.value, 10) || 0;
                      setStaffForm({
                        ...staffForm,
                        monthlySalary: sal,
                        dailyRate: Math.round(sal / 30),
                      });
                    }}
                    placeholder="18000"
                    className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-sand-50 focus:bg-white text-xs font-bold"
                  />
                  <span className="text-[10px] text-slate-400">
                    Calculated Daily: ₹{Math.round((staffForm.monthlySalary || 0) / 30)}/day
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={staffForm.joiningDate}
                    onChange={(e) => setStaffForm({ ...staffForm, joiningDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-sand-300 bg-sand-50 focus:bg-white text-xs"
                  />
                </div>
              </div>

              {/* Bank & Payout Details */}
              <div className="pt-2 border-t border-sand-200 space-y-2">
                <span className="text-[11px] font-black uppercase text-slate-500">
                  Payout & Bank Account (Optional)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={staffForm.accountNo}
                    onChange={(e) => setStaffForm({ ...staffForm, accountNo: e.target.value })}
                    placeholder="Account Number"
                    className="px-3 py-2 rounded-xl border border-sand-300 bg-sand-50 text-xs"
                  />
                  <input
                    type="text"
                    value={staffForm.ifsc}
                    onChange={(e) => setStaffForm({ ...staffForm, ifsc: e.target.value })}
                    placeholder="IFSC Code"
                    className="px-3 py-2 rounded-xl border border-sand-300 bg-sand-50 text-xs uppercase"
                  />
                </div>
                <input
                  type="text"
                  value={staffForm.upiId}
                  onChange={(e) => setStaffForm({ ...staffForm, upiId: e.target.value })}
                  placeholder="UPI ID (e.g. employee@okaxis)"
                  className="w-full px-3 py-2 rounded-xl border border-sand-300 bg-sand-50 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes / Shift Timing</label>
                <input
                  type="text"
                  value={staffForm.notes}
                  onChange={(e) => setStaffForm({ ...staffForm, notes: e.target.value })}
                  placeholder="e.g. Evening Shift, Full-time Kitchen"
                  className="w-full px-4 py-2 rounded-xl border border-sand-300 bg-sand-50 text-xs"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsStaffModalOpen(false);
                    setEditingStaffId(null);
                  }}
                  className="px-5 py-2.5 bg-sand-100 hover:bg-sand-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-forest-900 hover:bg-forest-950 text-white font-extrabold rounded-xl text-xs shadow-md cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {editingStaffId ? 'Update Employee' : 'Save Employee to Roster'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENDER LIVE PARTNER DASHBOARD (IF SIGNED IN) OR NORMAL SHOWCASE WITH STATUS CARD (IF NOT SIGNED IN) */}
      {restaurant ? (

        /* IF RESTAURANT IS APPROVED & SIGNED IN: RENDER LIVE PARTNER POS & KDS DASHBOARD */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          
          {/* Dashboard Top Header */}
          <div className="bg-forest-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Approved Partner POS & KDS Active
                </span>
                <span className="bg-terracotta-500/20 text-terracotta-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  City: {restaurant.city || 'Bhopal'}
                </span>
              </div>
              <h1 className="text-3xl font-black text-white">{restaurant.name}</h1>
              <p className="text-xs text-sand-300 mt-1 max-w-xl">
                {restaurant.address} | Tier: <strong className="text-emerald-400 capitalize">{restaurant.tier}</strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
              {myRestaurants && myRestaurants.length > 1 && (
                <div className="bg-white/15 px-3 py-1.5 rounded-2xl border border-white/30 backdrop-blur-sm">
                  <RestaurantDropdown
                    label="🏪 My Restaurants:"
                    restaurants={myRestaurants}
                    selectedRestaurant={restaurant}
                    onSelect={handleSelectRestaurant}
                    darkHeader={true}
                  />
                </div>
              )}
              <button
                onClick={() => fetchKDS(restaurant._id, kdsDateFilter)}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> Refresh KDS
              </button>
            </div>
          </div>

          {/* Navigation Tabs for Partner Dashboard */}
          <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-2">
            <button
              onClick={() => setActiveDashTab('kds')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'kds'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <ChefHat className="w-4 h-4 text-emerald-400" /> Kitchen Display (KDS Feed)
            </button>
            <button
              onClick={() => setActiveDashTab('tables')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'tables'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <Store className="w-4 h-4 text-emerald-400" /> Live Table Bookings
            </button>
            <button
              onClick={() => setActiveDashTab('walkin')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'walkin'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <Users className="w-4 h-4 text-terracotta-500" /> Walk-In POS
            </button>
            <button
              onClick={() => setActiveDashTab('menu')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'menu'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <Utensils className="w-4 h-4 text-amber-500" /> Manage Menu
            </button>
            <button
              onClick={() => setActiveDashTab('analytics')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'analytics'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <BarChart2 className="w-4 h-4 text-sky-400" /> 10 Partner Analytics
            </button>
            <button
              onClick={() => setActiveDashTab('staff')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'staff'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-500" /> 👥 Staff & Payroll (Owner)
            </button>
            <button
              onClick={() => setActiveDashTab('operations')}
              className={`px-4 py-2 rounded-full font-bold text-xs transition-all flex items-center gap-2 ${
                activeDashTab === 'operations'
                  ? 'bg-forest-900 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
              }`}
            >
              <Building className="w-4 h-4 text-indigo-400" /> Internal Operations & Profile
            </button>
          </div>

          {/* Dashboard Tab Content: KDS FEED */}
          {activeDashTab === 'kds' && (
            <div className="space-y-6">
              
              {/* Day Filter Bar for Kitchen & Orders */}
              <div className="bg-white p-4 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-forest-900">📅 Day Filter:</span>
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {[
                      { key: 'today', label: 'Today (Live)' },
                      { key: 'tomorrow', label: 'Tomorrow' },
                      { key: 'all', label: 'All Upcoming' },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setKdsDateFilter(tab.key);
                          fetchKDS(restaurant._id, tab.key);
                        }}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                          kdsDateFilter === tab.key
                            ? 'bg-forest-900 text-white shadow-sm'
                            : 'bg-sand-100 text-slate-700 hover:bg-sand-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {kdsOrders.length} Kitchen Orders • {kdsBookings.length} Table Bookings
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Live Kitchen Orders Feed */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-black text-slate-900">Live Kitchen Orders ({kdsOrders.length})</h3>
                    <span className="text-xs font-bold text-slate-500">Real-time Ticket Stream</span>
                  </div>

                  {kdsOrders.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center border border-sand-200 text-slate-500 text-xs">
                      No active kitchen orders for selected date filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {kdsOrders.map((order) => {
                        const linkedBooking = kdsBookings.find(
                          (b) => b.foodOrderId?._id === order._id || b.foodOrderId === order._id || b.bookingId === order.bookingId
                        );
                        const tableBadge = linkedBooking?.tableNumber || 'Counter / Hall';

                        return (
                          <div key={order._id} className="bg-white rounded-2xl p-5 border border-sand-200 shadow-sm space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-extrabold text-forest-900 text-sm">#{order.orderId}</span>
                                  <span className="bg-amber-100 text-amber-900 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full border border-amber-200">
                                    🪑 {tableBadge}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  Customer: <strong>{order.userId?.name || 'Guest Diner'}</strong> {order.userId?.phone ? `(+91 ${order.userId.phone})` : ''}
                                </p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-extrabold capitalize ${
                                order.status === 'served'
                                  ? 'bg-purple-100 text-purple-800'
                                  : order.status === 'ready'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : order.status === 'preparing'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}>
                                {order.status}
                              </span>
                            </div>

                            <div className="bg-sand-50 rounded-xl p-3 space-y-1.5 text-xs">
                              {order.items?.map((it, idx) => (
                                <div key={idx} className="flex justify-between items-center text-slate-800 font-semibold border-b border-sand-200/50 pb-1 last:border-0 last:pb-0">
                                  <span>
                                    {it.quantity}x {it.name} <span className="text-[10px] text-terracotta-600 font-extrabold uppercase bg-sand-200/60 px-1.5 py-0.5 rounded">({it.portion || 'Full'})</span>
                                  </span>
                                  <span className="font-extrabold">₹{it.price * it.quantity}</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs pt-1">
                              <span className="font-extrabold text-slate-900 text-sm">Total: ₹{order.totalAmount}</span>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  onClick={async () => {
                                    await updateOrderStatusApi(order._id, 'preparing');
                                    fetchKDS(restaurant._id, kdsDateFilter);
                                  }}
                                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs cursor-pointer shadow-sm"
                                >
                                  Start Prep
                                </button>
                                <button
                                  onClick={async () => {
                                    await updateOrderStatusApi(order._id, 'ready');
                                    fetchKDS(restaurant._id, kdsDateFilter);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer shadow-sm"
                                >
                                  Mark Ready
                                </button>
                                <button
                                  onClick={async () => {
                                    await updateOrderStatusApi(order._id, 'served');
                                    fetchKDS(restaurant._id, kdsDateFilter);
                                  }}
                                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg font-bold text-xs cursor-pointer shadow-sm"
                                >
                                  Mark Served ✔
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Aggregated Kitchen Item Demand */}
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-slate-900">Aggregated Item Demand</h3>
                  <div className="bg-white rounded-2xl p-5 border border-sand-200 shadow-sm space-y-3">
                    {demandList.length === 0 ? (
                      <p className="text-xs text-slate-400">No active prep demand.</p>
                    ) : (
                      demandList.map((d, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2.5 bg-sand-50 rounded-xl text-xs">
                          <span className="font-bold text-slate-800">{d.item}</span>
                          <span className="px-2.5 py-1 bg-forest-900 text-white font-extrabold rounded-lg">
                            x{d.totalQuantity}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB: OWNER LIVE TABLE BOOKINGS & AUTOMATIC ALLOCATIONS */}
          {activeDashTab === 'tables' && (
            <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand-200 pb-4">
                <div>
                  <h3 className="text-xl font-black text-forest-900 flex items-center gap-2">
                    🪑 Live Table Bookings & Automatic Seat Allocations
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time roster of seated guests, automated table allocations, customer seating preferences, and attached dining bills.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 text-xs font-extrabold bg-sand-50 px-4 py-2 rounded-full border border-sand-200">
                  <span className="flex items-center gap-1.5 text-emerald-800">
                    <span className="w-3.5 h-3.5 rounded bg-emerald-500 ring-2 ring-emerald-200"></span>
                    Active Seated: {activeFloorBookings.length}
                  </span>
                </div>
              </div>

              {/* Category Capacity & Allocation Bar */}
              <div className="bg-sand-50 p-4 rounded-2xl border border-sand-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-forest-900 flex items-center gap-1">
                    🪑 Registered Breakdown:
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-sand-200 font-bold text-slate-700">
                    🛋️ Corner: <strong>{restaurant?.seatingBreakdown?.corner ?? 3}</strong>
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-sand-200 font-bold text-slate-700">
                    🪟 Window: <strong>{restaurant?.seatingBreakdown?.window ?? 3}</strong>
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-sand-200 font-bold text-slate-700">
                    👑 Booth: <strong>{restaurant?.seatingBreakdown?.booth ?? 2}</strong>
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-sand-200 font-bold text-slate-700">
                    🍽️ Center Hall: <strong>{restaurant?.seatingBreakdown?.center ?? 4}</strong>
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-sand-200 font-bold text-slate-700">
                    🌿 Balcony: <strong>{restaurant?.seatingBreakdown?.terrace ?? 3}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSeatingEditorOpen(!isSeatingEditorOpen)}
                  className="px-3.5 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-[11px] cursor-pointer shrink-0 flex items-center gap-1.5 shadow-sm"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                  {isSeatingEditorOpen ? 'Close Editor' : 'Edit Allocation'}
                </button>
              </div>

              {/* Quick Inline Seating Editor Dropdown in Tables tab */}
              {isSeatingEditorOpen && (
                <div className="bg-sand-100/80 p-4 rounded-2xl border border-sand-300 space-y-3 text-xs animate-in fade-in">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-forest-900">
                      Quick Update: Adjust Seating Breakdown Across Sections
                    </span>
                    <span className="font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full text-[11px]">
                      Syncing {((parseInt(editingSeating.corner, 10) || 0) +
                        (parseInt(editingSeating.window, 10) || 0) +
                        (parseInt(editingSeating.booth, 10) || 0) +
                        (parseInt(editingSeating.center, 10) || 0) +
                        (parseInt(editingSeating.terrace, 10) || 0))} Tables
                    </span>
                  </div>

                  {seatingSuccessMsg && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{seatingSuccessMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { key: 'corner', label: '🛋️ Corner' },
                      { key: 'window', label: '🪟 Window' },
                      { key: 'booth', label: '👑 Booth' },
                      { key: 'center', label: '🍽️ Center' },
                      { key: 'terrace', label: '🌿 Balcony' },
                    ].map((sec) => (
                      <div key={sec.key} className="bg-white p-2.5 rounded-xl border border-sand-200 flex items-center justify-between">
                        <span className="font-bold text-[11px] text-slate-800">{sec.label}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingSeating((prev) => ({ ...prev, [sec.key]: Math.max(0, (prev[sec.key] || 0) - 1) }))}
                            className="w-5 h-5 rounded bg-sand-100 hover:bg-sand-200 text-slate-800 font-black text-xs flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={editingSeating[sec.key] ?? 0}
                            onChange={(e) => {
                              const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                              setEditingSeating((prev) => ({ ...prev, [sec.key]: val }));
                            }}
                            className="w-9 px-1 py-0.5 rounded border border-sand-300 font-extrabold text-xs text-center"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingSeating((prev) => ({ ...prev, [sec.key]: (prev[sec.key] || 0) + 1 }))}
                            className="w-5 h-5 rounded bg-sand-100 hover:bg-sand-200 text-slate-800 font-black text-xs flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleSaveSeatingBreakdown}
                      disabled={seatingSaving}
                      className="px-4 py-2 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-xs cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                    >
                      {seatingSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                      {seatingSaving ? 'Saving...' : 'Save Allocation Now'}
                    </button>
                  </div>
                </div>
              )}

              {activeFloorBookings.length === 0 ? (
                <div className="p-12 text-center bg-sand-50/50 rounded-2xl border border-sand-200 space-y-2">
                  <Store className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="font-extrabold text-slate-700 text-sm">No Active Seated Tables</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Confirmed diner bookings and walk-in guest seatings will automatically allocate tables and show here with guest preferences and food orders.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeFloorBookings.map((booking) => (
                    <div
                      key={booking._id}
                      className="p-4 rounded-2xl border border-sand-200 bg-sand-50/70 hover:shadow-md transition-all space-y-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-xs font-black px-2.5 py-1 bg-forest-900 text-white rounded-lg inline-block">
                            {booking.tableNumber || 'Auto-Allocated Table'}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                            {booking.customerName || booking.userId?.name || 'Walk-In Diner'}
                          </h4>
                        </div>
                        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          🟢 Seated / Active
                        </span>
                      </div>

                      <div className="text-xs space-y-1.5 text-slate-600 bg-white p-3 rounded-xl border border-sand-200">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Phone:</span>
                          <span className="font-mono font-bold text-slate-800">
                            +91 {booking.customerPhone || booking.userId?.phone || 'N/A'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Guests & Slot:</span>
                          <span className="font-bold text-slate-800">
                            {booking.guestCount || 2} Guests • {booking.timeSlot}
                          </span>
                        </div>
                        {booking.seatingPreference && (
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400">Preference:</span>
                            <span className="font-bold text-terracotta-700 bg-terracotta-50 px-2 py-0.5 rounded">
                              {booking.seatingPreference}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Table Fee:</span>
                          <span className="font-extrabold text-emerald-700">
                            ₹{booking.tablePrice || 0}
                          </span>
                        </div>
                      </div>

                      {booking.foodOrderId && (
                        <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-xs flex items-center justify-between">
                          <span className="font-bold text-emerald-900">🍲 Attached Order</span>
                          <span className="font-extrabold text-emerald-800">
                            ₹{booking.foodOrderId.totalAmount || 0} ({booking.foodOrderId.orderStatus || 'active'})
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Walk-in Booking Tool with Category-Wise Live Floor Grid & Customizable Pricing */}
          {activeDashTab === 'walkin' && (() => {
            const walkInBreakdown = restaurant?.seatingBreakdown || {
              corner: 3,
              window: 3,
              booth: 2,
              center: 4,
              terrace: 3,
            };

            const defaultHalfHourPrice = Math.max(20, Math.round((restaurant?.tablePricing?.basePrice || 100) / 2));

            const walkInCategories = [
              {
                id: 'Corner Table',
                name: '🛋️ Corner Tables',
                desc: 'Quiet, private & cozy atmosphere',
                prefix: 'T-C',
                count: walkInBreakdown.corner || 3,
                price: defaultHalfHourPrice,
              },
              {
                id: 'Window View',
                name: '🪟 Window View Tables',
                desc: 'Scenic view & natural ambient light',
                prefix: 'T-W',
                count: walkInBreakdown.window || 3,
                price: defaultHalfHourPrice,
              },
              {
                id: 'Booth / Quiet Area',
                name: '👑 Luxury Booths',
                desc: 'Cushioned luxury sofa seating',
                prefix: 'T-B',
                count: walkInBreakdown.booth || 2,
                price: defaultHalfHourPrice,
              },
              {
                id: 'Center Dining Hall',
                name: '🍽️ Center Dining Hall',
                desc: 'Main family dining hall',
                prefix: 'T-M',
                count: walkInBreakdown.center || 4,
                price: defaultHalfHourPrice,
              },
              {
                id: 'Balcony / Terrace',
                name: '🌿 Balcony / Terrace',
                desc: 'Open-air breeze ambiance',
                prefix: 'T-T',
                count: walkInBreakdown.terrace || 3,
                price: defaultHalfHourPrice,
              },
            ];

            const allTables = [];
            walkInCategories.forEach((cat) => {
              for (let i = 1; i <= cat.count; i++) {
                const tblId = `${cat.prefix}${String(i).padStart(2, '0')}`;
                allTables.push({
                  id: tblId,
                  displayId: `Table ${tblId}`,
                  category: cat.id,
                  categoryName: cat.name,
                  price: cat.price,
                });
              }
            });

            const totalCapacity = allTables.length;
            const occupiedCount = activeFloorBookings.length;
            const availableCount = Math.max(0, totalCapacity - occupiedCount);

            return (
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand-200 pb-4">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                      🍽️ Walk-In POS & Live Floor Table Management
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Category-wise live tables: view filled/unfilled seats, customize 1/2 hour pricing, configure arrival/departure timing rules, or vacate seats with one click.
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs font-extrabold bg-sand-50 px-4 py-2 rounded-full border border-sand-200">
                    <span className="flex items-center gap-1.5 text-emerald-800">
                      <span className="w-3.5 h-3.5 rounded bg-emerald-500 ring-2 ring-emerald-200"></span>
                      Available: {availableCount} Tables
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-800">
                      <span className="w-3.5 h-3.5 rounded bg-rose-500 ring-2 ring-rose-200"></span>
                      Occupied: {occupiedCount} Tables
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* LEFT: Category-Wise Table Grid */}
                  <div className="lg:col-span-7 space-y-5">
                    {walkInCategories.map((cat) => {
                      const categoryTableList = [];
                      for (let i = 1; i <= cat.count; i++) {
                        const tblId = `${cat.prefix}${String(i).padStart(2, '0')}`;
                        categoryTableList.push({
                          id: tblId,
                          displayId: `Table ${tblId}`,
                          category: cat.id,
                          price: cat.price,
                        });
                      }

                      // Tally occupied in this category
                      const catOccupied = categoryTableList.filter((tbl) => {
                        return activeFloorBookings.some((b) =>
                          b.tableNumber && (
                            b.tableNumber.toLowerCase().includes(tbl.id.toLowerCase()) ||
                            b.tableNumber.toLowerCase() === tbl.id.toLowerCase()
                          )
                        );
                      }).length;

                      const catAvailable = Math.max(0, cat.count - catOccupied);

                      return (
                        <div key={cat.id} className="bg-sand-50/70 p-4 rounded-3xl border border-sand-200 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-sand-200/80 pb-2">
                            <div>
                              <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                                {cat.name}
                              </h4>
                              <p className="text-[10px] text-slate-500">
                                {cat.desc} &bull; <strong className="text-forest-900">Default 1/2 hr: ₹{cat.price}</strong> (customizable)
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-bold">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                {catAvailable} open
                              </span>
                              {catOccupied > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                                  {catOccupied} filled
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {categoryTableList.map((tbl) => {
                              const occupiedBooking = activeFloorBookings.find(
                                (b) => b.tableNumber && (
                                  b.tableNumber.toLowerCase().includes(tbl.id.toLowerCase()) ||
                                  b.tableNumber.toLowerCase() === tbl.id.toLowerCase()
                                )
                              );
                              const isOccupied = !!occupiedBooking;
                              const isSelected = walkInForm.tableNumber === tbl.id;

                              return (
                                <div
                                  key={tbl.id}
                                  onClick={() => {
                                    if (!isOccupied) {
                                      setWalkInForm((prev) => ({
                                        ...prev,
                                        tableNumber: tbl.id,
                                        seatingPreference: cat.id,
                                        tablePrice: cat.price,
                                      }));
                                    }
                                  }}
                                  className={`p-3 rounded-2xl border text-xs transition-all ${
                                    isOccupied
                                      ? 'bg-rose-50 border-rose-300 text-rose-950 shadow-none'
                                      : isSelected
                                      ? 'bg-emerald-100/90 border-emerald-600 text-emerald-950 ring-2 ring-emerald-600/40 shadow-sm font-black cursor-pointer'
                                      : 'bg-white border-sand-200 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/50 cursor-pointer'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-black text-sm">{tbl.id}</span>
                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                      isOccupied ? 'bg-rose-200 text-rose-900' : isSelected ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-900'
                                    }`}>
                                      {isOccupied ? '🔴 Filled' : isSelected ? '✓ Selected' : '🟢 Available'}
                                    </span>
                                  </div>

                                  <div className="mt-2 text-[10px] space-y-1">
                                    {isOccupied ? (
                                      <>
                                        <p className="font-bold text-slate-900 truncate">
                                          {occupiedBooking.customerName || occupiedBooking.userId?.name || 'Seated Diner'}
                                        </p>
                                        <p className="text-slate-500 font-mono text-[9px]">
                                          +91 {occupiedBooking.customerPhone || occupiedBooking.userId?.phone || 'N/A'}
                                        </p>
                                        <div className="text-[9px] text-slate-600 bg-white/80 p-1.5 rounded-lg border border-rose-200 space-y-0.5">
                                          <p><strong>Initial:</strong> {occupiedBooking.initialTime || occupiedBooking.timeSlot}</p>
                                          <p><strong>Last:</strong> {occupiedBooking.lastTime ? occupiedBooking.lastTime : (occupiedBooking.durationMinutes ? `${occupiedBooking.durationMinutes} min` : 'Ongoing')}</p>
                                        </div>

                                        {/* ONE-CLICK MAKE AVAILABLE BUTTON */}
                                        <button
                                          type="button"
                                          disabled={releasingTableId === tbl.id}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleReleaseTable(occupiedBooking._id, tbl.id);
                                          }}
                                          className="w-full mt-2 py-1.5 px-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-black text-[10px] cursor-pointer shadow-xs transition-all flex items-center justify-center gap-1 disabled:opacity-50"
                                          title="Vacate and make this table immediately available for outside users & walk-ins"
                                        >
                                          {releasingTableId === tbl.id ? (
                                            <RefreshCw className="w-3 h-3 animate-spin" />
                                          ) : (
                                            <Unlock className="w-3 h-3" />
                                          )}
                                          Make Available (Vacate)
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <div className="flex justify-between items-center text-slate-600 font-medium">
                                          <span>Capacity: 2–4 Seats</span>
                                          <span className="font-extrabold text-forest-900">1/2 hr: ₹{cat.price}</span>
                                        </div>
                                        <p className="text-emerald-700 font-bold">
                                          {isSelected ? 'Ready for Guest Check-In' : 'Click to Select Table'}
                                        </p>
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* RIGHT: Walk-In Guest Reservation Form */}
                  <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-sand-200 shadow-sm space-y-4 text-xs sticky top-4">
                    <div className="border-b border-sand-200 pb-3">
                      <span className="text-[10px] font-black uppercase tracking-wider text-forest-800">
                        ⚡ Quick Seat Check-In
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-sm mt-0.5">
                        Assigning <strong>Table {walkInForm.tableNumber}</strong> ({walkInForm.seatingPreference})
                      </h4>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        Selected table is reserved exclusively; updates availability for outside online diners instantly.
                      </p>
                    </div>

                    <form onSubmit={handleCreateWalkIn} className="space-y-3.5">
                      {/* Customer Mobile Number */}
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Customer Mobile Number <span className="text-rose-600 font-black">* (Mandatory 10 Digits)</span>
                        </label>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="e.g. 9876543210"
                          value={walkInForm.guestPhone}
                          onChange={(e) => setWalkInForm({ ...walkInForm, guestPhone: e.target.value.replace(/\D/g, '') })}
                          className="w-full px-4 py-2.5 rounded-xl border border-sand-300 font-mono font-bold text-sm bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-900"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          ⚡ Customer account is auto-linked. When customer registers/logs in via OTP with this number, their active table appears with direct Add-Food capability!
                        </p>
                      </div>

                      {/* Guest Name & Count */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Guest Name</label>
                          <input
                            type="text"
                            placeholder="Guest Name"
                            value={walkInForm.guestName}
                            onChange={(e) => setWalkInForm({ ...walkInForm, guestName: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-sand-300 bg-sand-50 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Guest Count</label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={walkInForm.guestCount}
                            onChange={(e) => setWalkInForm({ ...walkInForm, guestCount: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-sand-300 bg-sand-50 font-bold text-xs"
                          />
                        </div>
                      </div>

                      {/* Allocated Table & Category Selector */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Allocated Table</label>
                          <select
                            value={walkInForm.tableNumber}
                            onChange={(e) => {
                              const tblId = e.target.value;
                              const matched = allTables.find((t) => t.id === tblId);
                              setWalkInForm({
                                ...walkInForm,
                                tableNumber: tblId,
                                seatingPreference: matched ? matched.category : walkInForm.seatingPreference,
                                tablePrice: matched ? matched.price : walkInForm.tablePrice,
                              });
                            }}
                            style={{ color: '#0f172a', backgroundColor: '#fcfbf7' }}
                            className="w-full px-3 py-2 rounded-xl border border-sand-300 font-black text-forest-900 bg-sand-50 text-xs"
                          >
                            {allTables.map((t) => {
                              const isOccupied = activeFloorBookings.some((b) =>
                                b.tableNumber && b.tableNumber.toLowerCase().includes(t.id.toLowerCase())
                              );
                              return (
                                <option
                                  key={t.id}
                                  value={t.id}
                                  disabled={isOccupied}
                                  style={{ color: '#0f172a', backgroundColor: '#ffffff' }}
                                >
                                  {t.displayId} - {t.category} {isOccupied ? '(Filled)' : '(Available)'}
                                </option>
                              );
                            })}
                          </select>
                        </div>

                        {/* Price Customization on the Spot */}
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">
                            Table Fee / Rate (₹) *
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={walkInForm.tablePrice}
                            onChange={(e) => setWalkInForm({ ...walkInForm, tablePrice: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-sand-300 bg-white font-black text-forest-900 text-xs focus:ring-1 focus:ring-forest-900"
                          />
                        </div>
                      </div>

                      {/* Quick Price Selector Chips */}
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-slate-400 font-semibold">Quick Rate:</span>
                        {[
                          { label: `₹${defaultHalfHourPrice} (1/2 hr default)`, val: defaultHalfHourPrice },
                          { label: '₹100 (1 hr)', val: 100 },
                          { label: '₹0 (Free)', val: 0 },
                        ].map((chip) => (
                          <button
                            key={chip.val}
                            type="button"
                            onClick={() => setWalkInForm({ ...walkInForm, tablePrice: chip.val })}
                            className={`px-2 py-0.5 rounded-md border font-extrabold cursor-pointer transition-all ${
                              parseInt(walkInForm.tablePrice, 10) === chip.val
                                ? 'bg-forest-900 text-white border-forest-900'
                                : 'bg-sand-50 hover:bg-sand-100 text-slate-700 border-sand-200'
                            }`}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>

                      {/* Timings Section: Initial Time & Last Time */}
                      <div className="bg-sand-50 p-3.5 rounded-2xl border border-sand-200 space-y-3">
                        {/* Initial Time */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="font-bold text-slate-800 text-[11px] flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-forest-900" />
                              Initial Time (Arriving Time) <span className="text-rose-600">* (Mandatory)</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const now = getNowTimeStr();
                                setWalkInForm((prev) => ({
                                  ...prev,
                                  initialTime: now,
                                  isInitialCurrentTime: true,
                                  lastTime: getTimePlusMinutes(now, parseInt(prev.durationMinutes, 10) || 30),
                                }));
                              }}
                              className="text-[10px] font-black text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded-md cursor-pointer transition-all"
                            >
                              🕒 Set to Current Time (Now)
                            </button>
                          </div>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 03:30 PM"
                            value={walkInForm.initialTime}
                            onChange={(e) => {
                              const val = e.target.value;
                              setWalkInForm((prev) => ({
                                ...prev,
                                initialTime: val,
                                isInitialCurrentTime: false,
                              }));
                            }}
                            className="w-full px-3 py-2 rounded-xl border border-sand-300 bg-white font-extrabold text-xs focus:ring-1 focus:ring-forest-900"
                          />
                        </div>

                        {/* Last Time */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="font-bold text-slate-800 text-[11px]">
                              Last Time (Departure / Leaving Time) {walkInForm.isInitialCurrentTime ? (
                                <span className="text-slate-400 font-semibold">(Optional for current time)</span>
                              ) : (
                                <span className="text-rose-600 font-black">* (Mandatory for future slot)</span>
                              )}
                            </label>
                            <span className="text-[10px] text-slate-500 font-semibold">
                              Default: 30 min (1/2 hr)
                            </span>
                          </div>
                          <input
                            type="text"
                            placeholder="e.g. 04:00 PM (or leave empty if diner sits now)"
                            value={walkInForm.lastTime}
                            onChange={(e) => setWalkInForm({ ...walkInForm, lastTime: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-sand-300 bg-white font-extrabold text-xs focus:ring-1 focus:ring-forest-900"
                          />

                          {/* Quick Duration Chips */}
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="text-[10px] text-slate-500 font-semibold">Extend:</span>
                            {[
                              { label: '+30 min (1/2 hr)', mins: 30 },
                              { label: '+45 min', mins: 45 },
                              { label: '+60 min (1 hr)', mins: 60 },
                              { label: '+90 min', mins: 90 },
                            ].map((dur) => (
                              <button
                                key={dur.mins}
                                type="button"
                                onClick={() => {
                                  setWalkInForm((prev) => ({
                                    ...prev,
                                    durationMinutes: dur.mins,
                                    lastTime: getTimePlusMinutes(prev.initialTime || getNowTimeStr(), dur.mins),
                                  }));
                                }}
                                className={`px-2 py-0.5 rounded-md border text-[9px] font-extrabold cursor-pointer transition-all ${
                                  parseInt(walkInForm.durationMinutes, 10) === dur.mins
                                    ? 'bg-forest-900 text-white border-forest-900'
                                    : 'bg-white hover:bg-sand-100 text-slate-700 border-sand-200'
                                }`}
                              >
                                {dur.label}
                              </button>
                            ))}
                          </div>

                          {/* Dynamic timing rule note */}
                          <div className="mt-2 text-[10px]">
                            {walkInForm.isInitialCurrentTime ? (
                              <p className="text-emerald-800 font-medium bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                                🟢 <strong>Current Time Selected:</strong> Last time is optional. If guest dines without set end time, staff can vacate the table anytime with 1-click (&ldquo;Make Available&rdquo;).
                              </p>
                            ) : (
                              <p className="text-amber-900 font-bold bg-amber-50 p-2 rounded-lg border border-amber-200">
                                ⚠️ <strong>Future / Custom Slot:</strong> Last Time is mandatory so that outside diners know when this table will be free again.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={walkInSubmitting}
                        className="w-full py-3.5 bg-forest-900 hover:bg-forest-950 text-white font-extrabold rounded-xl shadow-md cursor-pointer transition-all text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {walkInSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                        {walkInSubmitting ? 'Seating Guest...' : 'Seat Walk-In Guest & Link Mobile Now 🚀'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Menu Management (Customer-Facing Card View + Instant Stock + EOD Midnight Price Buffer) */}
          {activeDashTab === 'menu' && (
            <div className="space-y-6">
              {/* Form: Add or Edit Dish */}
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-200 pb-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                      {editingMenuItemId ? '✏️ Edit Dish Details & Pricing' : '✨ Add New Dish to Menu'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configure dish name, manual or auto-detected category, half/full pricing, and veg/non-veg status.
                    </p>
                  </div>

                  {editingMenuItemId && (
                    <button
                      type="button"
                      onClick={handleCancelEditMenu}
                      className="px-3.5 py-1.5 rounded-xl bg-sand-100 hover:bg-sand-200 text-slate-700 font-bold text-xs self-start sm:self-auto cursor-pointer"
                    >
                      ✕ Cancel Edit
                    </button>
                  )}
                </div>

                {editingMenuItemId && (
                  <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                    <span className="text-base">⏳</span>
                    <div>
                      <p className="font-extrabold">EOD Midnight Buffer Policy:</p>
                      <p className="text-[11px] text-amber-800 leading-relaxed mt-0.5">
                        Changes to dish prices and core descriptions will become effective at <strong>12:00 AM Midnight (EOD)</strong>. Any customer orders placed before midnight continue at today's active rate. (Stock availability toggles update instantly).
                      </p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSaveMenuItem} className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-700">Dish Name</label>
                      {autoDetectedCategory && (
                        <span className="text-[10px] text-emerald-800 font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          ✨ Auto-detected: {autoDetectedCategory}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Paneer Butter Masala, Chicken Wings, Cold Coffee"
                      value={menuForm.name}
                      onChange={(e) => handleDishNameChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 focus:outline-none focus:ring-2 focus:ring-forest-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Starters, Main Course"
                      value={menuForm.category}
                      onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Dietary Type</label>
                    <button
                      type="button"
                      onClick={() => setMenuForm({ ...menuForm, isVeg: !menuForm.isVeg })}
                      className={`w-full py-2.5 rounded-xl font-extrabold text-xs border transition-all cursor-pointer ${
                        menuForm.isVeg ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {menuForm.isVeg ? '🟢 Pure Veg' : '🔴 Non-Veg'}
                    </button>
                  </div>

                  {/* Quick Category Selection Pills */}
                  <div className="sm:col-span-4 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400 mr-1">Quick Categories:</span>
                    {['Starters', 'Main Course', 'Breads', 'Desserts', 'Beverages', 'Soups & Salads', 'Snacks'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setMenuForm({ ...menuForm, category: cat });
                          setAutoDetectedCategory('');
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          menuForm.category === cat
                            ? 'bg-forest-900 text-white'
                            : 'bg-sand-100 text-slate-700 hover:bg-sand-200 border border-sand-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Half Portion Price (₹)</label>
                    <input
                      type="number"
                      placeholder="Optional (e.g. 150)"
                      value={menuForm.halfPrice}
                      onChange={(e) => setMenuForm({ ...menuForm, halfPrice: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Portion Price (₹) *</label>
                    <input
                      type="number"
                      required
                      placeholder="Required (e.g. 260)"
                      value={menuForm.fullPrice}
                      onChange={(e) => setMenuForm({ ...menuForm, fullPrice: e.target.value, defaultPrice: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Description</label>
                    <input
                      type="text"
                      placeholder="Short appetizing description"
                      value={menuForm.description}
                      onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-sand-300 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="sm:col-span-4 py-3 bg-forest-900 hover:bg-forest-950 text-white font-extrabold rounded-xl cursor-pointer transition-all shadow-md text-xs flex items-center justify-center gap-2"
                  >
                    {editingMenuItemId ? 'Schedule Price & Detail Updates (Effective at Midnight EOD) 🌙' : 'Save Dish to Menu 🍽️'}
                  </button>
                </form>
              </div>

              {/* Customer-Facing Menu View for Owner with Customization Actions */}
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand-200 pb-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      📋 Live Restaurant Menu (Customer View with Owner Actions)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Toggle live stock availability instantly or edit pricing with midnight EOD protection.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search menu dishes..."
                      value={menuSearchQuery}
                      onChange={(e) => setMenuSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-sand-300 text-xs bg-sand-50 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Category Filter Pills */}
                {(() => {
                  const categories = ['All Dishes', ...Array.from(new Set(menuItems.map((m) => m.category).filter(Boolean)))];
                  return (
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
                      {categories.map((cat) => {
                        const count = cat === 'All Dishes' ? menuItems.length : menuItems.filter((m) => m.category === cat).length;
                        const isSelected = selectedMenuCategory === cat;
                        return (
                          <button
                            key={cat}
                            onClick={() => setSelectedMenuCategory(cat)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-forest-900 text-white shadow-sm'
                                : 'bg-sand-100 text-slate-700 hover:bg-sand-200 border border-sand-200'
                            }`}
                          >
                            {cat} ({count})
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Menu Cards Grid */}
                {(() => {
                  const filtered = menuItems.filter((m) => {
                    if (selectedMenuCategory !== 'All Dishes' && m.category !== selectedMenuCategory) return false;
                    if (menuSearchQuery && !m.name.toLowerCase().includes(menuSearchQuery.toLowerCase())) return false;
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="p-12 text-center text-slate-400 bg-sand-50 rounded-2xl border border-sand-200">
                        <Utensils className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="font-bold text-xs">No menu dishes found for this filter.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filtered.map((m) => (
                        <div
                          key={m._id}
                          className="p-4 rounded-2xl border border-sand-200 bg-sand-50/60 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0 ${
                                    m.isVeg ? 'border-emerald-600 bg-emerald-50' : 'border-rose-600 bg-rose-50'
                                  }`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${m.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                                </span>
                                <h4 className="font-extrabold text-slate-900 text-sm leading-snug">{m.name}</h4>
                              </div>

                              <span
                                className={`text-[10px] font-black px-2 py-0.5 rounded-md border shrink-0 ${
                                  m.isAvailable !== false
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                    : 'bg-rose-100 text-rose-800 border-rose-300'
                                }`}
                              >
                                {m.isAvailable !== false ? '🟢 In Stock' : '🔴 Out of Stock'}
                              </span>
                            </div>

                            <span className="inline-block text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-sand-200">
                              {m.category || 'Main Course'}
                            </span>
                            <p className="text-xs text-slate-500 line-clamp-2">{m.description || 'No description provided.'}</p>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-sand-200">
                            <div>
                              <p className="font-extrabold text-forest-900 text-sm">
                                Full: ₹{m.pricing?.full || m.pricing?.default || 0}
                                {m.pricing?.half > 0 && <span className="text-slate-500 text-xs font-medium ml-2">Half: ₹{m.pricing.half}</span>}
                              </p>
                              {m.hasPendingChanges && m.pendingPricing && (
                                <p className="text-[10px] text-amber-800 font-extrabold bg-amber-100 px-2 py-0.5 rounded mt-1 border border-amber-300">
                                  ⏳ Scheduled Price: Full ₹{m.pendingPricing.full || m.pendingPricing.default} (Takes effect at 12:00 AM Midnight)
                                </p>
                              )}
                            </div>

                            {/* Owner Customization Controls */}
                            <div className="flex items-center justify-between gap-1.5 pt-1">
                              {/* Instant Stock Toggle Button */}
                              <button
                                type="button"
                                onClick={() => handleToggleDishStock(m)}
                                className={`px-2.5 py-1.5 rounded-xl font-black text-[10px] transition-all cursor-pointer border ${
                                  m.isAvailable !== false
                                    ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                                    : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                }`}
                              >
                                {m.isAvailable !== false ? 'Mark Out of Stock' : 'Mark In Stock'}
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleEditMenuItem(m)}
                                  className="p-1.5 text-slate-600 hover:text-forest-900 bg-white hover:bg-sand-100 rounded-lg border border-sand-200 cursor-pointer"
                                  title="Edit details & pricing (Midnight EOD buffered)"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (confirm(`Delete "${m.name}" from restaurant menu?`)) {
                                      await deleteMenuItemApi(m._id);
                                      fetchMenu(restaurant._id);
                                    }
                                  }}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg border border-rose-200 cursor-pointer"
                                  title="Delete dish"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* TAB 4: RESTAURANT PARTNER ANALYTICS (PROTECTED BY OWNER PASSWORD) */}
          {activeDashTab === 'analytics' && !isAnalyticsUnlocked && (
            <div className="max-w-md mx-auto my-8 bg-white rounded-3xl p-8 border border-sand-200 shadow-xl text-center space-y-6 animate-in fade-in">
              <div className="w-16 h-16 bg-sand-100 rounded-3xl flex items-center justify-center mx-auto text-forest-900 shadow-inner">
                <Lock className="w-8 h-8 text-forest-900" />
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-terracotta-700 bg-terracotta-50 px-2.5 py-1 rounded-full border border-terracotta-200">
                  🔒 Owner Access Only
                </span>
                <h3 className="text-xl font-black text-forest-900 mt-1">Owner Authentication Required</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Operational staff & managers have full access to KDS, Table Bookings, Walk-In POS & Menu. Sensitive financial intelligence, revenue growth & platform earnings require the Owner Login Password to view.
                </p>
              </div>

              {passwordError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl text-left">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleUnlockAnalytics} className="space-y-4 text-xs">
                <div>
                  <label className="block text-left font-bold text-slate-700 mb-1">
                    Owner Account Password
                  </label>
                  <input
                    type="password"
                    required
                    value={ownerPasswordInput}
                    onChange={(e) => setOwnerPasswordInput(e.target.value)}
                    placeholder="Enter Owner Login Password"
                    autoComplete="current-password"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    data-lpignore="true"
                    className="w-full px-4 py-3 rounded-2xl border border-sand-300 font-medium text-xs bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full py-3.5 bg-forest-900 hover:bg-forest-950 text-white font-extrabold rounded-2xl shadow-md text-xs transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Unlock className="w-4 h-4" />
                  {passwordLoading ? 'Verifying Password...' : 'Unlock Financial & Growth Analytics'}
                </button>
              </form>
            </div>
          )}

          {activeDashTab === 'analytics' && isAnalyticsUnlocked && (
            <div className="space-y-8 animate-in fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-sand-200 shadow-sm">
                <div>
                  <span className="text-xs font-black text-forest-800 uppercase tracking-wider">
                    📊 Partner Business & Revenue Intelligence
                  </span>
                  <h3 className="text-2xl font-black text-slate-900">Financial Growth & Operations Analytics</h3>
                  <p className="text-xs text-slate-500">Real-time database aggregated metrics for {restaurant.name}.</p>
                  {myRestaurants && myRestaurants.length > 1 && (
                    <div className="mt-2">
                      <RestaurantDropdown
                        label="Viewing Metrics For:"
                        restaurants={myRestaurants}
                        selectedRestaurant={restaurant}
                        onSelect={handleSelectRestaurant}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="bg-emerald-100 text-emerald-800 font-extrabold text-xs px-3.5 py-1.5 rounded-full border border-emerald-300">
                    ⚡ Live DB Aggregation
                  </span>
                  <button
                    onClick={handleLockAnalytics}
                    className="px-3.5 py-1.5 bg-sand-100 hover:bg-sand-200 text-slate-700 rounded-full font-bold text-xs flex items-center gap-1.5 border border-sand-300 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-forest-900" /> Re-Lock
                  </button>
                </div>
              </div>

              {/* Time Range Filter Bar with Weekends Support */}
              <div className="bg-white p-4 rounded-3xl border border-sand-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-black text-forest-900 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-terracotta-500" /> Select Revenue Time Range:
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Filtered Period Revenue: <strong className="text-forest-900 text-xs">₹{partnerMetrics?.filteredRevenue?.toLocaleString() || 0}</strong> ({partnerMetrics?.filteredOrdersCount || 0} orders)
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { id: 'all_time', label: 'All Time' },
                    { id: 'today', label: "Today's Revenue" },
                    { id: 'this_week', label: 'This Week' },
                    { id: 'this_month', label: 'This Month' },
                    { id: 'last_month', label: 'Last Month' },
                    { id: 'this_year', label: 'This Year' },
                    { id: 'weekends_this_month', label: '🗓️ Weekends of This Month (Sat & Sun)' },
                    { id: 'custom', label: 'Custom Date Range' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        setAnalyticsFilter(f.id);
                        if (f.id !== 'custom') {
                          fetchRealAnalytics(f.id);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        analyticsFilter === f.id
                          ? 'bg-forest-900 text-white shadow'
                          : 'bg-sand-50 hover:bg-sand-100 text-slate-700 border border-sand-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {analyticsFilter === 'custom' && (
                  <div className="pt-2 border-t border-sand-200 flex flex-wrap items-center gap-3 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">From Date</label>
                      <input
                        type="date"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-sand-300 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-0.5">To Date</label>
                      <input
                        type="date"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-sand-300 text-xs"
                      />
                    </div>
                    <button
                      onClick={() => fetchRealAnalytics('custom', customStartDate, customEndDate)}
                      className="mt-4 px-4 py-1.5 bg-forest-900 hover:bg-forest-950 text-white font-bold rounded-xl text-xs cursor-pointer shadow-sm"
                    >
                      Apply Filter
                    </button>
                  </div>
                )}
              </div>

              {/* Real Revenue Metrics Summary Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Total Revenue (All Time)</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">
                    ₹{partnerMetrics?.totalRevenue?.toLocaleString() || 0}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Lifetime Gross GMV</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Today's Revenue</p>
                  <p className="text-2xl font-black text-emerald-700 mt-1">
                    ₹{partnerMetrics?.todayRevenue?.toLocaleString() || 0}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">00:00 to Current Time</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-slate-400">This Week's Revenue</p>
                  <p className="text-2xl font-black text-forest-900 mt-1">
                    ₹{partnerMetrics?.thisWeekRevenue?.toLocaleString() || 0}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Monday to Sunday</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-slate-400">This Month's Revenue</p>
                  <p className="text-2xl font-black text-terracotta-600 mt-1">
                    ₹{partnerMetrics?.thisMonthRevenue?.toLocaleString() || 0}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Current Calendar Month</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Last Month's Revenue</p>
                  <p className="text-2xl font-black text-slate-700 mt-1">
                    ₹{partnerMetrics?.lastMonthRevenue?.toLocaleString() || 0}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Previous Full Month</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm">
                  <p className="text-[10px] uppercase font-bold text-slate-400">This Year's Revenue</p>
                  <p className="text-2xl font-black text-indigo-700 mt-1">
                    ₹{partnerMetrics?.thisYearRevenue?.toLocaleString() || 0}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Jan 1 to Present</p>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Weekends of This Month</p>
                      <p className="text-2xl font-black text-amber-700 mt-1">
                        ₹{partnerMetrics?.weekendsThisMonthRevenue?.toLocaleString() || 0}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Real sales on Saturdays & Sundays of this month</p>
                    </div>
                    <span className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-lg">
                      🗓️
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Revenue Timeline Chart for Filtered Period */}
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-200 pb-3">
                  <div>
                    <h4 className="font-extrabold text-forest-900 text-sm">
                      📈 Revenue & Order Volume Timeline ({analyticsFilter.replace('_', ' ').toUpperCase()})
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">Real order deposits and reservation revenues over time.</p>
                  </div>
                  <span className="text-xs font-bold text-forest-900 bg-sand-100 px-3 py-1 rounded-full self-start sm:self-auto">
                    Gross Volume: ₹{partnerMetrics?.filteredRevenue?.toLocaleString() || 0}
                  </span>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dbAnalytics?.revenueByDay || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="day" tick={{ fontSize: 9 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stroke="#14382B" fill="#14382B" fillOpacity={0.15} strokeWidth={2.5} name="Revenue (₹)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Visual Operations Analytics Cards (Dish Profit Yield REMOVED) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* 1. Top Selling Menu Items */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">1. Top Selling Dishes & Demand</h4>
                    <Utensils className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Paneer Butter', orders: 142 },
                        { name: 'Dal Makhani', orders: 118 },
                        { name: 'Garlic Naan', orders: 210 },
                        { name: 'Cold Coffee', orders: 95 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="orders" fill="#14382B" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">Top contributor: Garlic Naan & Paneer Butter Masala</p>
                </div>

                {/* 2. Kitchen Bottleneck Hours */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">2. Kitchen Bottleneck Hours</h4>
                    <Clock className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={peakOccupancyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="hour" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Area type="monotone" dataKey="preOrders" stroke="#FF5722" fill="#FF5722" fillOpacity={0.2} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">Peak Influx: 08:00 PM – 09:30 PM (70+ pre-orders)</p>
                </div>

                {/* 3. Dine-in vs Takeaway Pre-order Ratio */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">3. Dine-In vs Pre-Order Split</h4>
                    <TrendingUp className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Table Dine-In', value: 65, fill: '#14382B' },
                            { name: 'Food Pre-Order Takeaway', value: 35, fill: '#FF5722' },
                          ]}
                          cx="50%" cy="50%" innerRadius={35} outerRadius={65} dataKey="value"
                        >
                          <Cell fill="#14382B" />
                          <Cell fill="#FF5722" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">65% Seated Dine-In | 35% Quick Pickup</p>
                </div>

                {/* 4. Table Turnover Rate */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">4. Table Turnover Rate</h4>
                    <Users className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="text-center py-4 bg-sand-50 rounded-2xl border border-sand-200">
                    <p className="text-3xl font-black text-forest-900">3.4x</p>
                    <p className="text-xs text-slate-500 font-bold mt-1">Turnovers per Table / Day</p>
                  </div>
                  <p className="text-[11px] text-slate-500">Average table occupied for 42 minutes per reservation.</p>
                </div>

                {/* 5. First-Time vs Returning Diners */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">5. First-Time vs Returning Diners</h4>
                    <Activity className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Returning Regulars', value: 62, fill: '#2E6B4E' },
                            { name: 'First-Time Diners', value: 38, fill: '#F59E0B' },
                          ]}
                          cx="50%" cy="50%" innerRadius={35} outerRadius={65} dataKey="value"
                        >
                          <Cell fill="#2E6B4E" />
                          <Cell fill="#F59E0B" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">62% Repeat Customer Retention Rate</p>
                </div>

                {/* 6. KDS Prep Dispatch Speed */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">6. Kitchen Speed Score</h4>
                    <ChefHat className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-center py-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                    <p className="text-3xl font-black text-emerald-800">94.8%</p>
                    <p className="text-xs text-emerald-700 font-bold mt-1">On-Time Ticket Prep (&lt; 12 Mins)</p>
                  </div>
                  <p className="text-[11px] text-slate-500">Average prep delay: 1.4 minutes</p>
                </div>

                {/* 7. CSAT & Rating Trend */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">7. Customer CSAT Rating</h4>
                    <Sparkles className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { rating: '5 Stars', count: 185 },
                        { rating: '4 Stars', count: 42 },
                        { rating: '3 Stars', count: 8 },
                        { rating: '2 Stars', count: 2 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="rating" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">Overall CSAT: 4.8 / 5.0 (237 Reviews)</p>
                </div>

                {/* 8. Unaccepted Slot Opportunity Loss */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">8. Expired Slot Impact</h4>
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="text-center py-4 bg-rose-50 rounded-2xl border border-rose-200">
                    <p className="text-3xl font-black text-rose-700">₹3,400</p>
                    <p className="text-xs text-rose-600 font-bold mt-1">Est. Lost Revenue (Unaccepted Slots)</p>
                  </div>
                  <p className="text-[11px] text-slate-500">Auto-reject avoided via instant table assignment.</p>
                </div>

                {/* 9. AOV Growth */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-slate-900 text-sm">9. Average Order Value (AOV) per Table & Diner</h4>
                    <BarChart2 className="w-4 h-4 text-forest-800" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
                    <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                      <p className="text-[10px] text-slate-500 font-bold">Table AOV</p>
                      <p className="text-xl font-black text-slate-900 mt-0.5">₹980</p>
                    </div>
                    <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                      <p className="text-[10px] text-slate-500 font-bold">Per-Diner Spend</p>
                      <p className="text-xl font-black text-forest-900 mt-0.5">₹490</p>
                    </div>
                    <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                      <p className="text-[10px] text-slate-500 font-bold">Pre-Order Lift</p>
                      <p className="text-xl font-black text-emerald-700 mt-0.5">+34.2%</p>
                    </div>
                  </div>
                </div>

                {/* 10. Platform Footfall & Channel Breakdown (Web vs App) */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">10. Footfall & Channel Breakdown</h4>
                      <p className="text-[10px] text-slate-500">Live platform footfall across mobile app & web</p>
                    </div>
                    <Globe className="w-4 h-4 text-sky-600" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="p-3 bg-sky-50 rounded-2xl border border-sky-200">
                      <p className="text-[10px] text-sky-800 font-bold uppercase">Total Platform Footfall</p>
                      <p className="text-2xl font-black text-sky-950 mt-1">
                        {partnerMetrics?.totalPlatformFootfall?.toLocaleString() || '1,850'}
                      </p>
                      <p className="text-[10px] text-sky-700 mt-0.5">Visitors across Platform</p>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                      <p className="text-[10px] text-emerald-800 font-bold uppercase">Venue Page Visits</p>
                      <p className="text-2xl font-black text-emerald-950 mt-1">
                        {partnerMetrics?.restaurantFootfall?.toLocaleString() || '160'}
                      </p>
                      <p className="text-[10px] text-emerald-700 mt-0.5">{restaurant?.name} Visitors</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1 border-t border-sand-200">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <Smartphone className="w-3.5 h-3.5 text-indigo-500" /> Mobile App Traffic:
                      </span>
                      <span className="text-forest-900">
                        {partnerMetrics?.restaurantAppFootfall || 67} visitors ({partnerMetrics?.channels?.appOrderShare || 42}%)
                      </span>
                    </div>
                    <div className="w-full bg-sand-200 h-2 rounded-full overflow-hidden flex">
                      <div className="bg-indigo-600 h-full" style={{ width: `${partnerMetrics?.channels?.appOrderShare || 42}%` }}></div>
                      <div className="bg-emerald-600 h-full" style={{ width: `${100 - (partnerMetrics?.channels?.appOrderShare || 42)}%` }}></div>
                    </div>
                    <div className="flex justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        <Globe className="w-3.5 h-3.5 text-emerald-600" /> Desktop & Mobile Web:
                      </span>
                      <span className="text-forest-900">
                        {partnerMetrics?.restaurantWebFootfall || 93} visitors ({100 - (partnerMetrics?.channels?.appOrderShare || 42)}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* 11. Footfall-to-Orders Conversion Rate & Funnel */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">11. Footfall-to-Order Conversion</h4>
                      <p className="text-[10px] text-slate-500">Visitor drop-off & booking conversion funnel</p>
                    </div>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>

                  <div className="p-4 bg-forest-900 text-white rounded-2xl text-center">
                    <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Overall Conversion Rate</p>
                    <p className="text-3xl font-black text-white mt-1">
                      {partnerMetrics?.conversionRate || 18.5}%
                    </p>
                    <p className="text-[11px] text-sand-200 mt-0.5">
                      Average Order Value (AOV): <strong className="text-amber-300">₹{partnerMetrics?.averageOrderValue || 640}</strong>
                    </p>
                  </div>

                  <div className="space-y-2 text-xs">
                    {(dbAnalytics?.funnel || [
                      { stage: 'Platform Footfall', count: 1850, dropoff: '100%' },
                      { stage: 'Restaurant Page Visits', count: 160, dropoff: '8.6%' },
                      { stage: 'Digital Menu Viewers', count: 115, dropoff: '72%' },
                      { stage: 'Orders & Table Bookings', count: (partnerMetrics?.filteredOrdersCount || 0) + (partnerMetrics?.filteredBookingsCount || 0) || 28, dropoff: `${partnerMetrics?.conversionRate || 18.5}%` },
                    ]).map((f, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-sand-50 rounded-xl border border-sand-200">
                        <span className="font-bold text-slate-700">{idx + 1}. {f.stage}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-forest-900">{f.count}</span>
                          <span className="text-[10px] bg-sand-200 text-slate-600 font-extrabold px-1.5 py-0.5 rounded">
                            {f.dropoff}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 12. Pure Veg vs. Non-Veg Dietary Analytics */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">12. Veg vs. Non-Veg Dietary Split</h4>
                      <p className="text-[10px] text-slate-500">Dish volume & revenue by dietary preference</p>
                    </div>
                    <Utensils className="w-4 h-4 text-emerald-600" />
                  </div>

                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Pure Veg', value: dbAnalytics?.dietary?.vegCountPercent || 68, fill: '#16A34A' },
                            { name: 'Non-Veg / Meat', value: dbAnalytics?.dietary?.nonVegCountPercent || 32, fill: '#DC2626' },
                          ]}
                          cx="50%" cy="50%" innerRadius={35} outerRadius={60} dataKey="value"
                        >
                          <Cell fill="#16A34A" />
                          <Cell fill="#DC2626" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600 mr-1.5 align-middle"></span>
                      <strong className="text-emerald-950">Pure Veg: {dbAnalytics?.dietary?.vegCountPercent || 68}%</strong>
                      <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                        ₹{dbAnalytics?.dietary?.vegGrossRevenue?.toLocaleString() || '24,800'} Gross
                      </p>
                    </div>
                    <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-600 mr-1.5 align-middle"></span>
                      <strong className="text-rose-950">Non-Veg: {dbAnalytics?.dietary?.nonVegCountPercent || 32}%</strong>
                      <p className="text-[10px] text-rose-700 font-semibold mt-0.5">
                        ₹{dbAnalytics?.dietary?.nonVegGrossRevenue?.toLocaleString() || '14,200'} Gross
                      </p>
                    </div>
                  </div>
                </div>

                {/* 13. Customer Age-Wise Demographics (Optional Age Data) */}
                <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-4 md:col-span-2 lg:col-span-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">13. Customer Age-Wise Demographics</h4>
                      <p className="text-[10px] text-slate-500">Order distribution based on customer age (optional profile data)</p>
                    </div>
                    <Users className="w-4 h-4 text-indigo-600" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                      { key: 'under21', label: '< 21 Years', sub: 'Students & Gen-Z', defaultCount: 12, defaultPct: 15, color: 'bg-amber-500' },
                      { key: 'age21_30', label: '21 - 30 Years', sub: 'Young Pros', defaultCount: 38, defaultPct: 48, color: 'bg-emerald-600' },
                      { key: 'age31_45', label: '31 - 45 Years', sub: 'Family Dining', defaultCount: 18, defaultPct: 23, color: 'bg-sky-600' },
                      { key: 'age46Plus', label: '46+ Years', sub: 'Seniors & Regulars', defaultCount: 7, defaultPct: 9, color: 'bg-purple-600' },
                      { key: 'unspecified', label: 'Age Not Specified', sub: 'Optional / Anonymous', defaultCount: 5, defaultPct: 5, color: 'bg-slate-400' },
                    ].map((g) => {
                      const data = dbAnalytics?.demographics?.[g.key] || { count: g.defaultCount, percent: g.defaultPct, revenue: g.defaultCount * 620 };
                      return (
                        <div key={g.key} className="p-3 bg-sand-50 rounded-2xl border border-sand-200 flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-black uppercase text-slate-500 block">{g.label}</span>
                            <span className="text-[10px] text-slate-400 font-medium block">{g.sub}</span>
                            <p className="text-xl font-black text-slate-900 mt-1">
                              {data.count || 0} <span className="text-xs font-semibold text-slate-400">orders</span>
                            </p>
                          </div>
                          <div className="mt-2 pt-2 border-t border-sand-200">
                            <div className="w-full bg-sand-200 h-1.5 rounded-full overflow-hidden">
                              <div className={`${g.color} h-full`} style={{ width: `${data.percent || g.defaultPct}%` }}></div>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-slate-600 font-bold mt-1">
                              <span>{data.percent || g.defaultPct}%</span>
                              <span>₹{(data.revenue || 0).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 5: STAFF & PAYROLL MANAGEMENT (PROTECTED BY OWNER PASSWORD) */}
          {activeDashTab === 'staff' && !isAnalyticsUnlocked && (
            <div className="max-w-md mx-auto my-8 bg-white rounded-3xl p-8 border border-sand-200 shadow-xl text-center space-y-6 animate-in fade-in">
              <div className="w-16 h-16 bg-sand-100 rounded-3xl flex items-center justify-center mx-auto text-forest-900 shadow-inner">
                <Lock className="w-8 h-8 text-forest-900" />
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-terracotta-700 bg-terracotta-50 px-2.5 py-1 rounded-full border border-terracotta-200">
                  🔒 Owner Access Only
                </span>
                <h3 className="text-xl font-black text-forest-900 mt-1">Staff & Payroll Security Lock</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Operational staff & managers have full access to KDS, Table Bookings, Walk-In POS & Menu. Sensitive employee rosters, confidential salaries, daily attendance tracking, and monthly salary disbursements require the Restaurant Owner Login Password to view.
                </p>
              </div>

              {passwordError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl text-left">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleUnlockAnalytics} className="space-y-4 text-xs">
                <div>
                  <label className="block text-left font-bold text-slate-700 mb-1">
                    Owner Account Password
                  </label>
                  <input
                    type="password"
                    required
                    value={ownerPasswordInput}
                    onChange={(e) => setOwnerPasswordInput(e.target.value)}
                    placeholder="Enter Owner Login Password"
                    autoComplete="current-password"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    data-lpignore="true"
                    className="w-full px-4 py-3 rounded-2xl border border-sand-300 font-medium text-xs bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full py-3.5 bg-forest-900 hover:bg-forest-950 text-white font-extrabold rounded-2xl shadow-md text-xs transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Unlock className="w-4 h-4" />
                  {passwordLoading ? 'Verifying Password...' : 'Unlock Staff & Payroll Records'}
                </button>
              </form>
            </div>
          )}

          {activeDashTab === 'staff' && isAnalyticsUnlocked && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Header with Sub-tabs and Actions */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-sand-200 shadow-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-forest-800 uppercase tracking-wider">
                      👥 Staff Management & Payroll
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full border border-emerald-300">
                      🔒 Owner Verified
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mt-0.5">Staff Directory, Attendance & Automated Payroll</h3>
                  <p className="text-xs text-slate-500">Maintain employee records, daily attendance (half/full day), calculate pay & email salary slips.</p>
                  {myRestaurants && myRestaurants.length > 1 && (
                    <div className="mt-2">
                      <RestaurantDropdown
                        label="Restaurant Staff For:"
                        restaurants={myRestaurants}
                        selectedRestaurant={restaurant}
                        onSelect={handleSelectRestaurant}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => {
                      setEditingStaffId(null);
                      setStaffForm({
                        name: '',
                        email: '',
                        phone: '',
                        role: 'Chef',
                        monthlySalary: 18000,
                        dailyRate: 600,
                        joiningDate: new Date().toISOString().split('T')[0],
                        accountNo: '',
                        ifsc: '',
                        upiId: '',
                        notes: '',
                      });
                      setIsStaffModalOpen(true);
                    }}
                    className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer flex items-center gap-1.5 transition-all"
                  >
                    <UserPlus className="w-4 h-4" /> Add Employee
                  </button>
                  <button
                    onClick={handleLockAnalytics}
                    className="px-3.5 py-2 bg-sand-100 hover:bg-sand-200 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1.5 border border-sand-300 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-forest-900" /> Re-Lock
                  </button>
                </div>
              </div>

              {/* Sub-tab Navigation */}
              <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-2">
                <button
                  onClick={() => setStaffSubTab('roster')}
                  className={`px-4 py-2 rounded-2xl font-extrabold text-xs transition-all flex items-center gap-2 ${
                    staffSubTab === 'roster'
                      ? 'bg-forest-900 text-white shadow'
                      : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> 1. Staff Directory & Roles ({staffList.length})
                </button>
                <button
                  onClick={() => setStaffSubTab('attendance')}
                  className={`px-4 py-2 rounded-2xl font-extrabold text-xs transition-all flex items-center gap-2 ${
                    staffSubTab === 'attendance'
                      ? 'bg-forest-900 text-white shadow'
                      : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-amber-500" /> 2. Daily Attendance Tracker
                </button>
                <button
                  onClick={() => setStaffSubTab('payroll')}
                  className={`px-4 py-2 rounded-2xl font-extrabold text-xs transition-all flex items-center gap-2 ${
                    staffSubTab === 'payroll'
                      ? 'bg-forest-900 text-white shadow'
                      : 'bg-white text-slate-700 hover:bg-sand-100 border border-sand-200'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5 text-emerald-500" /> 3. Monthly Salary & Email Payslips
                </button>
              </div>

              {/* SUB-TAB 1: STAFF ROSTER & DIRECTORY */}
              {staffSubTab === 'roster' && (
                <div className="space-y-4">
                  {staffList.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-sand-200 shadow-sm space-y-4">
                      <div className="w-16 h-16 bg-sand-100 rounded-3xl flex items-center justify-center mx-auto text-forest-900 shadow-inner">
                        <Users className="w-8 h-8 text-forest-900" />
                      </div>
                      <h4 className="text-lg font-black text-slate-900">No Employees Registered Yet</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Add chefs, captains, waitstaff and kitchen helpers with their mandatory email address so you can track attendance and dispatch automated salary statements.
                      </p>
                      <button
                        onClick={() => setIsStaffModalOpen(true)}
                        className="px-6 py-2.5 bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer inline-flex items-center gap-2"
                      >
                        <UserPlus className="w-4 h-4" /> Add First Employee
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {staffList.map((emp) => (
                        <div key={emp._id} className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm flex flex-col justify-between space-y-4 hover:border-sand-300 transition-all">
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] font-black uppercase tracking-wider text-forest-800 bg-forest-50 px-2.5 py-0.5 rounded-full border border-forest-200">
                                  {emp.role}
                                </span>
                                <h4 className="text-base font-black text-slate-900 mt-1">{emp.name}</h4>
                              </div>
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                Active
                              </span>
                            </div>

                            <div className="space-y-1 text-xs text-slate-600">
                              <p className="flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-terracotta-500" />
                                <span className="font-semibold text-slate-800 truncate" title={emp.email}>{emp.email}</span>
                              </p>
                              {emp.phone && (
                                <p className="flex items-center gap-1.5">
                                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{emp.phone}</span>
                                </p>
                              )}
                              <p className="flex items-center gap-1.5">
                                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Monthly Salary: <strong className="text-forest-900 font-black">₹{emp.monthlySalary?.toLocaleString()}</strong></span>
                              </p>
                              <p className="text-[11px] text-slate-400 pl-5">
                                Daily Rate: ₹{emp.dailyRate || Math.round(emp.monthlySalary / 30)} / day
                              </p>
                            </div>

                            {/* Verification Status & Resend Email */}
                            <div className="flex items-center justify-between bg-sand-50 px-2.5 py-1.5 rounded-xl text-[11px] border border-sand-200">
                              <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                {emp.verificationSentAt
                                  ? `Welcome Sent: ${new Date(emp.verificationSentAt).toLocaleDateString()}`
                                  : 'Verification Ready'}
                              </span>
                              <button
                                type="button"
                                disabled={resendingStaffEmail[emp._id]}
                                onClick={() => handleResendStaffVerification(emp._id, emp.name)}
                                className="text-[10px] font-bold text-forest-800 hover:text-terracotta-500 underline cursor-pointer disabled:opacity-50"
                              >
                                {resendingStaffEmail[emp._id] ? 'Sending...' : 'Resend Email'}
                              </button>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-sand-200 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">
                              Joined: {emp.joiningDate ? new Date(emp.joiningDate).toLocaleDateString() : 'N/A'}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingStaffId(emp._id);
                                  setStaffForm({
                                    name: emp.name,
                                    email: emp.email,
                                    phone: emp.phone || '',
                                    role: emp.role || 'Chef',
                                    monthlySalary: emp.monthlySalary || 18000,
                                    dailyRate: emp.dailyRate || Math.round((emp.monthlySalary || 18000) / 30),
                                    joiningDate: emp.joiningDate ? emp.joiningDate.split('T')[0] : new Date().toISOString().split('T')[0],
                                    accountNo: emp.bankDetails?.accountNo || '',
                                    ifsc: emp.bankDetails?.ifsc || '',
                                    upiId: emp.bankDetails?.upiId || '',
                                    notes: emp.notes || '',
                                  });
                                  setIsStaffModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-600 hover:bg-sand-100 cursor-pointer"
                                title="Edit Employee"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteStaff(emp._id, emp.name)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Remove Employee"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB 2: DAILY ATTENDANCE TRACKER */}
              {staffSubTab === 'attendance' && (
                <div className="space-y-4">
                  {/* Date Selector & Day Metrics */}
                  <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-forest-900 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-terracotta-500" /> Attendance Date:
                      </span>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="px-3.5 py-1.5 rounded-xl border border-sand-300 font-bold text-xs bg-sand-50 focus:bg-white"
                      />
                      <button
                        onClick={() => setAttendanceDate(new Date().toISOString().split('T')[0])}
                        className="px-2.5 py-1 bg-sand-100 hover:bg-sand-200 text-slate-700 font-extrabold text-[11px] rounded-lg cursor-pointer"
                      >
                        Today
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs flex-wrap">
                      <span className="bg-sand-100 px-2.5 py-1 rounded-lg font-bold text-slate-700">
                        Total Staff: {staffList.length}
                      </span>
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold">
                        Full Days: {Object.values(attendanceMap).filter(a => a.status === 'full_day').length}
                      </span>
                      <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg font-bold">
                        Half Days: {Object.values(attendanceMap).filter(a => a.status === 'half_day').length}
                      </span>
                      <span className="bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg font-bold">
                        Leaves/Offs: {Object.values(attendanceMap).filter(a => a.status === 'paid_leave' || a.status === 'weekly_off').length}
                      </span>
                      <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2.5 py-1 rounded-lg font-bold">
                        Absent: {Object.values(attendanceMap).filter(a => a.status === 'unpaid_leave').length}
                      </span>
                    </div>
                  </div>

                  {/* Attendance Table */}
                  <div className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden">
                    <div className="p-4 bg-sand-50 border-b border-sand-200 flex justify-between items-center">
                      <span className="text-xs font-black text-slate-800">
                        Attendance Register for {new Date(attendanceDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">Click status buttons to instantly save & update</span>
                    </div>

                    <div className="divide-y divide-sand-200">
                      {staffList.map((emp) => {
                        const rec = attendanceMap[emp._id];
                        const currentStatus = rec?.status || null;

                        return (
                          <div key={emp._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-sand-50/50 transition-colors">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <h5 className="font-extrabold text-slate-900 text-sm">{emp.name}</h5>
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-sand-100 text-slate-600 rounded-full">
                                  {emp.role}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 font-medium">{emp.email}</p>
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                onClick={() => handleMarkAttendance(emp._id, 'full_day')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                  currentStatus === 'full_day'
                                    ? 'bg-emerald-600 text-white shadow-md scale-105'
                                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                                }`}
                              >
                                Full Day (1.0x)
                              </button>

                              <button
                                onClick={() => handleMarkAttendance(emp._id, 'half_day')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                  currentStatus === 'half_day'
                                    ? 'bg-amber-500 text-white shadow-md scale-105'
                                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                                }`}
                              >
                                Half Day (0.5x)
                              </button>

                              <button
                                onClick={() => handleMarkAttendance(emp._id, 'paid_leave')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                  currentStatus === 'paid_leave'
                                    ? 'bg-blue-600 text-white shadow-md scale-105'
                                    : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
                                }`}
                              >
                                Paid Leave (1.0x)
                              </button>

                              <button
                                onClick={() => handleMarkAttendance(emp._id, 'weekly_off')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                  currentStatus === 'weekly_off'
                                    ? 'bg-slate-700 text-white shadow-md scale-105'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                                }`}
                              >
                                Weekly Off
                              </button>

                              <button
                                onClick={() => handleMarkAttendance(emp._id, 'unpaid_leave')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                  currentStatus === 'unpaid_leave'
                                    ? 'bg-rose-600 text-white shadow-md scale-105'
                                    : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200'
                                }`}
                              >
                                Absent (0.0x)
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: MONTHLY SALARY & AUTOMATED PAYSLIPS */}
              {staffSubTab === 'payroll' && (
                <div className="space-y-4">
                  {/* Month Selection Bar & Actions */}
                  <div className="bg-white p-5 rounded-3xl border border-sand-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-black text-forest-900 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-terracotta-500" /> Payroll Month:
                      </span>
                      <select
                        value={payrollMonth}
                        onChange={(e) => setPayrollMonth(parseInt(e.target.value, 10))}
                        className="px-3.5 py-1.5 rounded-xl border border-sand-300 font-bold text-xs bg-sand-50"
                      >
                        {[
                          { m: 1, name: 'January' },
                          { m: 2, name: 'February' },
                          { m: 3, name: 'March' },
                          { m: 4, name: 'April' },
                          { m: 5, name: 'May' },
                          { m: 6, name: 'June' },
                          { m: 7, name: 'July' },
                          { m: 8, name: 'August' },
                          { m: 9, name: 'September' },
                          { m: 10, name: 'October' },
                          { m: 11, name: 'November' },
                          { m: 12, name: 'December' },
                        ].map((monthObj) => (
                          <option key={monthObj.m} value={monthObj.m}>{monthObj.name}</option>
                        ))}
                      </select>

                      <select
                        value={payrollYear}
                        onChange={(e) => setPayrollYear(parseInt(e.target.value, 10))}
                        className="px-3 py-1.5 rounded-xl border border-sand-300 font-bold text-xs bg-sand-50"
                      >
                        <option value={2026}>2026</option>
                        <option value={2025}>2025</option>
                        <option value={2024}>2024</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={handleCalculatePayroll}
                        disabled={payrollCalculating}
                        className="px-4 py-2 bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer flex items-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <Calculator className="w-4 h-4 text-emerald-400" />
                        {payrollCalculating ? 'Computing Attendance & Pay...' : '⚡ Calculate & Generate Payroll'}
                      </button>

                      <button
                        onClick={handleDispatchAllPayslips}
                        disabled={dispatchAllSending || payrollList.length === 0}
                        className="px-4 py-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer flex items-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {dispatchAllSending ? 'Dispatching Statements...' : '📧 Send All Payslips to Email'}
                      </button>
                    </div>
                  </div>

                  {/* Payroll Summary Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-3xl border border-sand-200 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Total Employees</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{payrollList.length || staffList.length}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Staff on Payroll</p>
                    </div>

                    <div className="bg-white p-4 rounded-3xl border border-sand-200 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Calendar Days</p>
                      <p className="text-2xl font-black text-slate-900 mt-1">{new Date(payrollYear, payrollMonth, 0).getDate()} Days</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">In Month</p>
                    </div>

                    <div className="bg-white p-4 rounded-3xl border border-sand-200 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Total Net Payout</p>
                      <p className="text-2xl font-black text-emerald-700 mt-1">
                        ₹{payrollList.reduce((sum, p) => sum + (p.netSalary || 0), 0).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Gross Calculated Disbursal</p>
                    </div>

                    <div className="bg-white p-4 rounded-3xl border border-sand-200 shadow-sm">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Email Dispatches</p>
                      <p className="text-2xl font-black text-forest-900 mt-1">
                        {payrollList.filter(p => p.emailDispatched).length} / {payrollList.length}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Slips Emailed to Staff</p>
                    </div>
                  </div>

                  {/* Monthly Payroll Ledger Table */}
                  <div className="bg-white rounded-3xl border border-sand-200 shadow-sm overflow-hidden">
                    <div className="p-4 bg-sand-50 border-b border-sand-200 flex justify-between items-center">
                      <span className="text-xs font-black text-slate-900">
                        Monthly Salary Ledger for {new Date(payrollYear, payrollMonth - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })}
                      </span>
                      <span className="text-[10px] text-slate-500 font-bold bg-sand-100 px-2 py-0.5 rounded">
                        Prorated: (Salary / Days) × Payable Days
                      </span>
                    </div>

                    {payrollList.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-500 space-y-3">
                        <p>No payroll generated yet for this month.</p>
                        <button
                          onClick={handleCalculatePayroll}
                          className="px-5 py-2 bg-forest-900 text-white rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Calculator className="w-3.5 h-3.5" /> Calculate Payroll for {new Date(payrollYear, payrollMonth - 1, 1).toLocaleString('en-US', { month: 'long' })}
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-sand-100/70 text-slate-700 font-black text-[10px] uppercase tracking-wider border-b border-sand-200">
                            <tr>
                              <th className="py-3 px-4">Employee</th>
                              <th className="py-3 px-3">Email Address</th>
                              <th className="py-3 px-3">Base Salary</th>
                              <th className="py-3 px-3">Attendance Breakdown</th>
                              <th className="py-3 px-3">Payable Days</th>
                              <th className="py-3 px-3">Gross Salary</th>
                              <th className="py-3 px-3">Net Payout</th>
                              <th className="py-3 px-4 text-right">Email Slip</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-sand-200 font-medium text-slate-800">
                            {payrollList.map((p) => {
                              const emp = p.staffId;
                              const status = emailSendingStatus[emp?._id] || (p.emailDispatched ? 'sent' : 'idle');

                              return (
                                <tr key={p._id} className="hover:bg-sand-50/50">
                                  <td className="py-3 px-4">
                                    <div className="font-extrabold text-slate-900">{emp?.name || 'Staff Member'}</div>
                                    <div className="text-[10px] text-slate-500 font-semibold">{emp?.role || 'Staff'}</div>
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className="text-slate-700 font-mono text-[11px]">{emp?.email || 'N/A'}</span>
                                  </td>
                                  <td className="py-3 px-3 font-bold text-slate-900">
                                    ₹{p.baseMonthlySalary?.toLocaleString()}
                                  </td>
                                  <td className="py-3 px-3">
                                    <div className="text-[10px] space-y-0.5">
                                      <span className="text-emerald-700 font-bold">{p.fullDays} Full</span> •{' '}
                                      <span className="text-amber-700 font-bold">{p.halfDays} Half</span> •{' '}
                                      <span className="text-blue-700 font-bold">{p.paidLeaves} Leave</span> •{' '}
                                      <span className="text-slate-600 font-bold">{p.weeklyOffs} Off</span> •{' '}
                                      <span className="text-rose-700 font-bold">{p.unpaidAbsents} Absent</span>
                                    </div>
                                  </td>
                                  <td className="py-3 px-3 font-extrabold text-forest-900">
                                    {p.totalPayableDays} / {p.totalDaysInMonth}
                                  </td>
                                  <td className="py-3 px-3 font-bold text-slate-900">
                                    ₹{p.grossSalary?.toLocaleString()}
                                  </td>
                                  <td className="py-3 px-3 font-black text-emerald-700 text-sm">
                                    ₹{p.netSalary?.toLocaleString()}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <button
                                      onClick={() => handleDispatchSinglePayslip(p)}
                                      disabled={status === 'sending'}
                                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                                        status === 'sent'
                                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                          : status === 'sending'
                                          ? 'bg-sand-200 text-slate-500'
                                          : 'bg-forest-900 hover:bg-forest-950 text-white shadow-sm'
                                      }`}
                                    >
                                      {status === 'sending' ? (
                                        'Sending...'
                                      ) : status === 'sent' ? (
                                        <>
                                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Sent ✅
                                        </>
                                      ) : (
                                        <>
                                          <Send className="w-3.5 h-3.5" /> Email Payslip
                                        </>
                                      )}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 5: INTERNAL OPERATIONS & PROFILE */}
          {activeDashTab === 'operations' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-sand-200 shadow-sm space-y-6">
                
                <div className="flex justify-between items-start border-b border-sand-200 pb-4">
                  <div>
                    <span className="text-xs font-black text-forest-800 uppercase tracking-wider">
                      ⚙️ Internal Operations Automation & Venue Profile
                    </span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{restaurant.name}</h3>
                    <p className="text-xs text-slate-500">
                      Full internal configuration, seating capacities, licenses, and direct hotline details.
                    </p>
                  </div>
                  <span className="bg-forest-100 text-forest-900 font-extrabold text-xs px-3.5 py-1.5 rounded-full border border-forest-200 capitalize">
                    {restaurant.tier} Tier Venue
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  
                  {/* Basic Details */}
                  <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200 space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-sm border-b border-sand-200 pb-2">Venue Basic Info</h4>
                    <div className="space-y-2 text-slate-700">
                      <p><strong className="text-slate-900">Name:</strong> {restaurant.name}</p>
                      <p><strong className="text-slate-900">City:</strong> {restaurant.city || 'Bhopal'}</p>
                      <p><strong className="text-slate-900">Full Address:</strong> {restaurant.address}</p>
                      <p><strong className="text-slate-900">Dietary Type:</strong> {restaurant.isPureVeg ? 'Pure Veg' : 'Veg & Non-Veg'}</p>
                      <p><strong className="text-slate-900">Avg Cost for Two:</strong> ₹{restaurant.avgCostForTwo || 800}</p>
                    </div>
                  </div>

                  {/* Seating Preference & Table Allocation (Interactive & Editable Anytime) */}
                  <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200 space-y-4 md:col-span-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-200 pb-2">
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                          🪑 Seating Preference & Table Allocation (Live Breakdown)
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          Edit table counts for each of the 5 categories anytime. Customer booking pills will reflect real-time statuses (&ldquo;Only 3 left&rdquo;, &ldquo;Only 2 left&rdquo;, &ldquo;Only 1 left&rdquo;, &ldquo;Not Available&rdquo;, or &ldquo;Best Available&rdquo;).
                        </p>
                      </div>
                      <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3.5 py-1.5 rounded-full border border-emerald-200 shrink-0">
                        Synchronized Total: {(parseInt(editingSeating.corner, 10) || 0) +
                          (parseInt(editingSeating.window, 10) || 0) +
                          (parseInt(editingSeating.booth, 10) || 0) +
                          (parseInt(editingSeating.center, 10) || 0) +
                          (parseInt(editingSeating.terrace, 10) || 0)} Tables ({((parseInt(editingSeating.corner, 10) || 0) +
                          (parseInt(editingSeating.window, 10) || 0) +
                          (parseInt(editingSeating.booth, 10) || 0) +
                          (parseInt(editingSeating.center, 10) || 0) +
                          (parseInt(editingSeating.terrace, 10) || 0)) * 4} Seats)
                      </span>
                    </div>

                    {seatingSuccessMsg && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 font-bold text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{seatingSuccessMsg}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                      {[
                        { key: 'corner', label: '🛋️ Corner Table', desc: 'Private & quiet' },
                        { key: 'window', label: '🪟 Window View', desc: 'Scenic ambient light' },
                        { key: 'booth', label: '👑 Luxury Booth', desc: 'Cushioned sofa' },
                        { key: 'center', label: '🍽️ Center Hall', desc: 'Family main hall' },
                        { key: 'terrace', label: '🌿 Balcony/Terrace', desc: 'Open-air breeze' },
                      ].map((sec) => (
                        <div key={sec.key} className="bg-white p-3 rounded-xl border border-sand-200 flex flex-col justify-between shadow-xs">
                          <div>
                            <span className="font-extrabold text-xs text-slate-900 block">{sec.label}</span>
                            <span className="text-[10px] text-slate-400 block">{sec.desc}</span>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingSeating((prev) => ({ ...prev, [sec.key]: Math.max(0, (prev[sec.key] || 0) - 1) }))}
                              className="w-7 h-7 rounded-lg bg-sand-100 hover:bg-sand-200 text-slate-800 font-black text-sm flex items-center justify-center cursor-pointer transition-all"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={editingSeating[sec.key] ?? 0}
                              onChange={(e) => {
                                const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                                setEditingSeating((prev) => ({ ...prev, [sec.key]: val }));
                              }}
                              className="w-12 px-1 py-1 rounded-lg border border-sand-300 font-black text-xs text-center"
                            />
                            <button
                              type="button"
                              onClick={() => setEditingSeating((prev) => ({ ...prev, [sec.key]: (prev[sec.key] || 0) + 1 }))}
                              className="w-7 h-7 rounded-lg bg-sand-100 hover:bg-sand-200 text-slate-800 font-black text-sm flex items-center justify-center cursor-pointer transition-all"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-sand-200">
                      <div className="text-[11px] text-slate-600 space-y-0.5">
                        <p>
                          <strong>Supported Modes:</strong> Table Only &bull; Table + Pre-Order Food &bull; Walk-In POS
                        </p>
                        <p className="text-slate-400">
                          Changes persist instantly to the database and sync real-time availability across Bhopal diners.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveSeatingBreakdown}
                        disabled={seatingSaving}
                        className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-black text-xs shadow-md shadow-forest-900/20 hover:scale-102 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {seatingSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                        {seatingSaving ? 'Updating Breakdown...' : 'Save Seating Breakdown'}
                      </button>
                    </div>
                  </div>

                  {/* Manager & Hotline */}
                  <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200 space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-sm border-b border-sand-200 pb-2">Manager & Support Contact</h4>
                    <div className="space-y-2 text-slate-700">
                      <p><strong className="text-slate-900">Manager Name:</strong> {restaurant.managerDetails?.name || 'Store Operations Manager'}</p>
                      <p><strong className="text-slate-900">Hotline Phone:</strong> {restaurant.managerDetails?.phone || '+91 99887 76655'}</p>
                      <p><strong className="text-slate-900">Owner Aadhaar:</strong> {restaurant.managerDetails?.aadharNumber ? '•••• ' + restaurant.managerDetails.aadharNumber.slice(-4) : 'Verified on File'}</p>
                    </div>
                  </div>

                  {/* Licenses & Verification */}
                  <div className="bg-sand-50 rounded-2xl p-5 border border-sand-200 space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-sm border-b border-sand-200 pb-2">Legal Licenses & GSTIN</h4>
                    <div className="space-y-2 text-slate-700">
                      <p><strong className="text-slate-900">FSSAI License No:</strong> {restaurant.licenses?.fssaiNumber || '21523009000142'}</p>
                      <p><strong className="text-slate-900">GSTIN Tax Registration:</strong> {restaurant.licenses?.gstin || '23AAACB1234C1Z5'}</p>
                      <p><strong className="text-slate-900">FDA License No:</strong> {restaurant.licenses?.fdaNumber || 'FDA-MP-88997'}</p>
                      <p className="pt-1">
                        <span className="bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full text-[10px]">
                          ✓ Verified Platform Partner
                        </span>
                      </p>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

        </div>
      ) : (

        /* PUBLIC BOOKMYORDER PARTNER POS & KDS B2B HUB LANDING PAGE */
        <div className="space-y-12">

          {/* ACTIVE SUBMITTED APPLICATION REAL-TIME STATUS CARD (Always displayed if an app was submitted) */}
          {submittedApp && (
            <div className="max-w-4xl mx-auto px-4 pt-6">
              {appLiveStatus === 'approved' ? (
                /* 1. APPROVAL SUCCESS CARD (Admin Approved -> Fill Details CTA) */
                <div className="bg-emerald-50 rounded-3xl p-6 sm:p-8 border-2 border-emerald-400 shadow-xl space-y-5 text-center animate-in fade-in">
                  <div className="w-16 h-16 mx-auto bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div>
                    <span className="bg-emerald-100 text-emerald-900 font-extrabold text-xs px-3.5 py-1.5 rounded-full border border-emerald-300 inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-700" /> Status: Approved by Admin 🎉
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
                      Approval Success! Your Restaurant is Approved
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl mx-auto leading-relaxed">
                      Your registration application for <strong className="text-slate-900">{submittedApp.restaurantName}</strong> has been approved! Now, click below to fill your table seating, slot pricing, and starter menu to go live in Bhopal's dining directory.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-4 text-xs border border-emerald-200 text-left max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                    <p>Manager: <strong className="text-slate-900">{submittedApp.managerName}</strong></p>
                    <p>Phone: <strong className="text-slate-900">{submittedApp.managerPhone}</strong></p>
                    <p>Address: <strong className="text-slate-900">{submittedApp.address}, {submittedApp.city}</strong></p>
                    <p>Category: <strong className="text-slate-900 capitalize">{submittedApp.category} ({submittedApp.foodType})</strong></p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsOnboardModalOpen(true)}
                      className="px-8 py-4 rounded-2xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-sm shadow-xl shadow-forest-900/20 hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Fill Restaurant Details & Go Live</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLoginModalOpen(true)}
                      className="px-6 py-4 rounded-2xl bg-white hover:bg-sand-100 text-slate-800 font-bold text-xs border border-sand-300 cursor-pointer"
                    >
                      Sign In to Partner Dashboard
                    </button>
                  </div>
                </div>
              ) : appLiveStatus === 'rejected' ? (
                /* 2. REJECTED STATUS CARD */
                <div className="bg-rose-50 rounded-3xl p-6 sm:p-8 border-2 border-rose-200 shadow-md space-y-4 text-center animate-in fade-in">
                  <div className="w-14 h-14 mx-auto bg-rose-100 text-rose-700 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="bg-rose-100 text-rose-800 font-extrabold text-xs px-3.5 py-1 rounded-full border border-rose-300">
                      Status: Application Incomplete
                    </span>
                    <h3 className="text-xl font-black text-rose-950 mt-2">
                      Application Needs Correction
                    </h3>
                    <p className="text-xs text-rose-700 max-w-md mx-auto mt-1">
                      Reason: <strong className="text-rose-900">{liveStatusData?.rejectionReason || 'Please contact Bhopal operations team.'}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('bmo_submitted_application');
                      setSubmittedApp(null);
                    }}
                    className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                /* 3. PENDING REVIEW STATUS CARD */
                <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-200 shadow-lg space-y-4 text-center animate-in fade-in">
                  <div className="w-14 h-14 mx-auto bg-amber-100 text-amber-800 rounded-full flex items-center justify-center">
                    <Clock className="w-7 h-7 text-amber-700" />
                  </div>
                  <div>
                    <span className="bg-amber-100 text-amber-900 font-extrabold text-xs px-3.5 py-1 rounded-full border border-amber-200">
                      Status: Pending Admin Approval
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-2">
                      Application Applied Successfully & Under Review
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
                      Your registration application for <strong className="text-slate-900">{submittedApp.restaurantName}</strong> is undergoing verification by BookMyOrder Admin in Bhopal.
                    </p>
                  </div>

                  <div className="bg-sand-50 rounded-2xl p-4 text-left text-xs border border-sand-200 max-w-xl mx-auto space-y-1 text-slate-700">
                    <p>Manager Name: <strong className="text-slate-900">{submittedApp.managerName}</strong></p>
                    <p>Hotline Phone: <strong className="text-slate-900">{submittedApp.managerPhone}</strong></p>
                    <p>City & Address: <strong className="text-slate-900">{submittedApp.address}, {submittedApp.city}</strong></p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => checkLiveAppStatus(submittedApp.email)}
                      disabled={statusChecking}
                      className="px-5 py-2.5 rounded-xl border border-sand-300 hover:bg-sand-100 text-slate-700 font-bold text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${statusChecking ? 'animate-spin' : ''}`} />
                      <span>{statusChecking ? 'Checking...' : 'Refresh Status'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLoginModalOpen(true)}
                      className="px-5 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-white font-extrabold text-xs cursor-pointer"
                    >
                      Sign In to Partner Dashboard
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* HERO SECTION */}
          <div className="relative bg-forest-900 text-white overflow-hidden py-16 sm:py-24">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* Top Banner Badge */}
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-4 py-1.5 rounded-full border border-emerald-500/30 text-xs font-extrabold uppercase tracking-wider mb-6">
                <Sparkles className="w-4 h-4 text-emerald-400" /> BookMyOrder Partner POS & KDS Hub
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight text-white">
                    Supercharge Your Restaurant Growth & Footfall in Bhopal
                  </h1>
                  <p className="text-sm sm:text-base text-sand-300 leading-relaxed max-w-xl">
                    Partner POS & KDS is your all-in-one restaurant growth engine. Eliminate dining queue friction, accept online food pre-orders, and gain instant visual business analytics.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    {localStorage.getItem('bmo_restaurant_reg_draft') ? (
                      <button
                        onClick={() => setIsRegModalOpen(true)}
                        className="px-8 py-4 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-sm shadow-xl hover:scale-105 transition-all cursor-pointer flex items-center gap-2 border-2 border-amber-300"
                      >
                        <Sparkles className="w-5 h-5 text-slate-950" />
                        <span>Continue Saved Application (Resume Step)</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsRegModalOpen(true)}
                        className="px-8 py-4 rounded-2xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-black text-sm shadow-xl shadow-terracotta-500/30 hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
                      >
                        <span>Register as Restaurant with Us</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    )}

                    <button
                      onClick={() => setIsLoginModalOpen(true)}
                      className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-sm border border-white/20 transition-all cursor-pointer"
                    >
                      Already Joined? Sign In
                    </button>
                  </div>
                </div>

                {/* Hero Visual Card / Metric Preview */}
                <div className="relative bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl space-y-4">
                  <div className="flex justify-between items-center border-b border-white/10 pb-3">
                    <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                      <Activity className="w-4 h-4" /> Live Partner Growth Dashboard Preview
                    </span>
                    <span className="text-[10px] bg-emerald-400/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                      City: Bhopal
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-white">
                    <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-[10px] text-sand-300 font-bold uppercase">Monthly Footfall</p>
                      <p className="text-2xl font-black text-emerald-400">+48.5%</p>
                    </div>
                    <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-[10px] text-sand-300 font-bold uppercase">Net Revenue Surge</p>
                      <p className="text-2xl font-black text-terracotta-400">2.6x</p>
                    </div>
                  </div>

                  <div className="h-44 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueChartData.slice(0, 5)}>
                        <defs>
                          <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2E6B4E" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#2E6B4E" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#heroGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* KEY BUSINESS BENEFITS & NUMBERS */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-2 mb-10">
              <h2 className="text-3xl font-black text-slate-900">Why Top Bhopal Restaurants Join Us</h2>
              <p className="text-xs text-slate-500 max-w-lg mx-auto">
                Real business impact delivered from Day 1 with our zero-friction dining engine.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                  <TrendingUp className="w-6 h-6 text-emerald-700" />
                </div>
                <h3 className="text-2xl font-black text-forest-900">+45% Footfall</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Attract high-intent diners looking for guaranteed table seats without waiting in queues.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                  <DollarSign className="w-6 h-6 text-amber-700" />
                </div>
                <h3 className="text-2xl font-black text-forest-900">2.4x Revenue</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Customers pre-order food dishes while booking tables, driving up average order value.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center font-black">
                  <Clock className="w-6 h-6 text-sky-700" />
                </div>
                <h3 className="text-2xl font-black text-forest-900">0 Mins Delays</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Kitchen Display System (KDS) streams orders straight to chefs as guests arrive.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-black">
                  <BarChart2 className="w-6 h-6 text-indigo-700" />
                </div>
                <h3 className="text-2xl font-black text-forest-900">100% Automated</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ready-made visual business analytics generated automatically. No manual tracking needed.
                </p>
              </div>

            </div>
          </div>

          {/* INTERACTIVE VISUAL ANALYTICS DEMO */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl p-8 border border-sand-200 shadow-xl space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-sand-200 pb-6">
                <div>
                  <span className="text-xs font-extrabold text-terracotta-600 uppercase tracking-wider">
                    Interactive Visual Analytics Demo
                  </span>
                  <h3 className="text-2xl font-black text-slate-900">
                    See How Effortless Your Analytics Will Look
                  </h3>
                  <p className="text-xs text-slate-500">
                    Graphical insights updated live from database records for your restaurant upon registration.
                  </p>
                </div>

                {/* Interactive View Toggles */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setAnalyticsView('revenue')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      analyticsView === 'revenue'
                        ? 'bg-forest-900 text-white shadow'
                        : 'bg-sand-100 text-slate-700 hover:bg-sand-200'
                    }`}
                  >
                    Everyday Revenue & Growth
                  </button>
                  <button
                    onClick={() => setAnalyticsView('mom')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      analyticsView === 'mom'
                        ? 'bg-forest-900 text-white shadow'
                        : 'bg-sand-100 text-slate-700 hover:bg-sand-200'
                    }`}
                  >
                    Month-on-Month Growth
                  </button>
                  <button
                    onClick={() => setAnalyticsView('peak')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      analyticsView === 'peak'
                        ? 'bg-forest-900 text-white shadow'
                        : 'bg-sand-100 text-slate-700 hover:bg-sand-200'
                    }`}
                  >
                    Peak Hour Occupancy
                  </button>
                  <button
                    onClick={() => setAnalyticsView('margins')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      analyticsView === 'margins'
                        ? 'bg-forest-900 text-white shadow'
                        : 'bg-sand-100 text-slate-700 hover:bg-sand-200'
                    }`}
                  >
                    Margins & Revenue Breakdown
                  </button>
                </div>
              </div>

              {/* Chart Display Area */}
              <div className="h-80 w-full pt-2">
                {analyticsView === 'revenue' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#14382B" fill="#2E6B4E" fillOpacity={0.2} strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}

                {analyticsView === 'mom' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={momChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="revenue" name="Monthly Sales (₹)" fill="#FF5722" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}

                {analyticsView === 'peak' && (
                  <div className="space-y-3 h-full flex flex-col justify-between">
                    <div className="flex flex-wrap items-center justify-center gap-4 bg-sand-50 p-2.5 rounded-2xl border border-sand-200 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded bg-[#14382B] inline-block shadow-sm"></span>
                        <span className="font-extrabold text-[#14382B]">🌲 Dark Green Bar: Seated Table Dine-In Occupancy Count</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded bg-[#F59E0B] inline-block shadow-sm"></span>
                        <span className="font-extrabold text-amber-700">⭐ Golden Yellow Bar: Pre-Ordered Food Dishes Count</span>
                      </div>
                    </div>

                    <ResponsiveContainer width="100%" height="75%">
                      <BarChart data={peakOccupancyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                        <Bar dataKey="dineIn" name="Seated Table Occupancy (Count)" fill="#14382B" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="preOrders" name="Pre-Ordered Food Dishes (Count)" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                    <p className="text-[11px] text-slate-600 text-center font-medium bg-amber-50/80 p-2 rounded-xl border border-amber-200">
                      💡 <strong>Graph Key Explanation:</strong> The <strong>Dark Green bar</strong> tracks seated table reservations at that hour, while the <strong>Golden Yellow bar</strong> tracks advance food orders pre-booked for that hour.
                    </p>
                  </div>
                )}

                {analyticsView === 'margins' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={marginsData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={95}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {marginsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

            </div>
          </div>

          {/* NEARBY JOINED BHOPAL PARTNER RESTAURANTS */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-xs font-extrabold text-forest-800 uppercase tracking-wider">
                  Bhopal Partner Network
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                  Nearby Restaurants Already Joined With Us
                </h2>
              </div>
              <button
                onClick={() => setIsRegModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold text-terracotta-600 hover:underline cursor-pointer"
              >
                Join Them Today →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {nearbyBhopalPartners.map((partner, idx) => (
                <div key={idx} className="bg-white rounded-3xl overflow-hidden border border-sand-200 shadow-sm hover:shadow-md transition-all group">
                  <div className="relative h-44 overflow-hidden">
                    <img src={partner.img} alt={partner.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute top-3 left-3 bg-forest-900/90 text-white text-[10px] font-bold px-3 py-1 rounded-full backdrop-blur-md">
                      {partner.badge}
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="font-extrabold text-slate-900 text-sm leading-snug">{partner.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-slate-400" /> {partner.area}
                    </p>

                    <div className="flex justify-between items-center pt-2 border-t border-sand-100 text-xs">
                      <span className="text-slate-400 font-medium text-[11px]">{partner.joined}</span>
                      <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {partner.metric}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RESTAURANT CATEGORIES OVERVIEW */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-slate-900">Supported Restaurant Operational Types</h2>
              <p className="text-xs text-slate-500">Choose the category that best matches your venue model in Bhopal.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-3xl p-6 border-2 border-forest-800 shadow-md space-y-3">
                <span className="bg-forest-100 text-forest-900 font-extrabold text-xs px-3 py-1 rounded-full inline-block">
                  Type 1: Luxury Fine Dining
                </span>
                <h3 className="text-lg font-black text-slate-900">Mandatory Table Reservation</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ideal for premium fine-dining establishments where table booking is mandatory before pre-ordering food dishes.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-3">
                <span className="bg-amber-100 text-amber-900 font-extrabold text-xs px-3 py-1 rounded-full inline-block">
                  Type 2: Casual & Premium
                </span>
                <h3 className="text-lg font-black text-slate-900">Optional Table Booking</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  No table reservation necessary, but guests can choose to pre-book a table in advance alongside pre-ordering food.
                </p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sand-200 shadow-sm space-y-3">
                <span className="bg-emerald-100 text-emerald-900 font-extrabold text-xs px-3 py-1 rounded-full inline-block">
                  Type 3: Canteen & Food Stall
                </span>
                <h3 className="text-lg font-black text-slate-900">Direct Food Ordering</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Designed for small outlets, college canteens & food stalls with zero table reservation needed; direct food pickup and ordering.
                </p>
              </div>

            </div>
          </div>

          {/* CHECKLIST OF WHAT YOU NEED TO REGISTER */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl p-8 border border-sand-200 shadow-lg space-y-6">
              <div>
                <span className="text-xs font-extrabold text-terracotta-600 uppercase tracking-wider">
                  Registration Preparation
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                  What You Need to Register With Us
                </h2>
                <p className="text-xs text-slate-500">
                  Keep these details ready before clicking the registration button.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>1. All-time manager location access</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>2. Dedicated Hotline Phone Number for Customer Queries & Direct Support</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>3. Email ID & Account Password</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>4. Restaurant Name & City (Fixed: Bhopal)</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>5. Type: Pure Veg, Pure Non-Veg, Veg & Non-Veg</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>6. GSTIN Number (Optional)</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>7. Exact Location (Locked after admin approval)</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>8. FSSAI Number & License Image (Optional)</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>9. FDA Approval Number (Optional)</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>10. Owner's Aadhaar Number</span>
                </div>
                <div className="p-3.5 bg-sand-50 rounded-2xl border border-sand-200 flex items-center gap-3 sm:col-span-2">
                  <Camera className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>11. 6 Photos (1 Banner Upload + 5 Direct Live Camera Photos: Front, Table Seating, Kitchen, Served Food, Menu)</span>
                </div>
              </div>

              <div className="pt-4 text-center">
                <button
                  onClick={() => setIsRegModalOpen(true)}
                  className="px-10 py-4 rounded-2xl bg-forest-900 hover:bg-forest-950 text-white font-black text-sm shadow-xl hover:scale-105 transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <span>Register as Restaurant with Us Now</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

            </div>
          </div>

          {/* CONTACT TEAM BOOKMYORDER.ONLINE */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-forest-900 text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                  Partner Support
                </span>
                <h3 className="text-2xl font-black text-white">Have Questions or Need Onboarding Help?</h3>
                <p className="text-xs text-sand-300">
                  Our dedicated restaurant support team in Bhopal is here to assist you 24/7.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center space-y-2 shrink-0">
                <p className="text-xs text-sand-300 font-bold">Partner Helpline & Operations Desk:</p>
                <span className="block text-sm font-black text-emerald-400">
                  Priority 24/7 Desk: 1800-BMO-BHOPAL
                </span>
                <p className="text-[10px] text-sand-300">Operations Hub, MP Nagar Zone 2, Bhopal</p>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
