import { Restaurant } from '../models/Restaurant.js';
import { MenuItem } from '../models/MenuItem.js';
import { TableBooking } from '../models/TableBooking.js';
import { FoodOrder } from '../models/FoodOrder.js';
import { Review } from '../models/Review.js';
import cacheService from '../utils/cacheService.js';
import { calculateHaversineDistanceKm, estimateDriveMinutes, resolveBhopalCoordinates } from '../utils/geoUtils.js';

const getPublicApiOrigin = (req) => {
  const configured = (process.env.BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const host = req.get('host');
  return host ? `${req.protocol}://${host}` : '';
};

const sendImageSource = (req, res, source, fallbackUrl) => {
  if (typeof source === 'string' && source.startsWith('data:')) {
    const match = source.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (match) {
      const mimeType = match[1];
      const buffer = Buffer.from(match[2], 'base64');
      res.set('Content-Type', mimeType);
      res.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.send(buffer);
    }
  }
  if (typeof source === 'string' && /^https?:\/\//i.test(source)) {
    return res.redirect(302, source);
  }
  return res.redirect(302, fallbackUrl);
};

// Helper to convert time string e.g. "07:30 PM" to minutes from 00:00
export function timeSlotToMinutes(slotStr) {
  if (!slotStr) return 0;
  const match = slotStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const ampm = match[3] ? match[3].toUpperCase() : 'AM';
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

// Master candidate time slots across the operating day
export const ALL_TIME_SLOTS = [
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
  '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
  '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM',
  '07:00 PM', '07:30 PM', '08:00 PM', '08:30 PM',
  '09:00 PM', '09:30 PM', '10:00 PM', '10:30 PM'
];

// Helper to calculate seating preference availability per slot
export function calculatePreferenceAvailability(restaurant, bookingsInSlot) {
  const breakdown = restaurant?.seatingBreakdown || {
    corner: 3,
    window: 3,
    booth: 2,
    center: 4,
    terrace: 3,
  };

  const totalCapacity = (breakdown.corner || 0) +
    (breakdown.window || 0) +
    (breakdown.booth || 0) +
    (breakdown.center || 0) +
    (breakdown.terrace || 0);

  // Tally bookings by preference in this slot
  const bookedCounts = {
    corner: 0,
    window: 0,
    booth: 0,
    center: 0,
    terrace: 0,
    any: 0,
  };

  (bookingsInSlot || []).forEach((b) => {
    const pref = (b.seatingPreference || '').toLowerCase();
    if (pref.includes('corner')) {
      bookedCounts.corner++;
    } else if (pref.includes('window')) {
      bookedCounts.window++;
    } else if (pref.includes('booth') || pref.includes('quiet') || pref.includes('romantic')) {
      bookedCounts.booth++;
    } else if (pref.includes('center') || pref.includes('hall')) {
      bookedCounts.center++;
    } else if (pref.includes('balcony') || pref.includes('terrace')) {
      bookedCounts.terrace++;
    } else {
      bookedCounts.any++;
    }
  });

  const totalBookedInSlot = (bookingsInSlot || []).length;
  const overallRemaining = Math.max(0, totalCapacity - totalBookedInSlot);

  // Helper to format status text:
  // "either this table is available or not or number till 3 like only 3 left , only 3 left , only one left or not not available"
  const getStatus = (remaining, total) => {
    if (total <= 0 || remaining <= 0) {
      return { status: 'Not Available', isAvailable: false, badgeClass: 'not_available' };
    }
    if (remaining === 1) {
      return { status: 'Only 1 left', isAvailable: true, badgeClass: 'only_1' };
    }
    if (remaining === 2) {
      return { status: 'Only 2 left', isAvailable: true, badgeClass: 'only_2' };
    }
    if (remaining === 3) {
      return { status: 'Only 3 left', isAvailable: true, badgeClass: 'only_3' };
    }
    return { status: 'Available', isAvailable: true, badgeClass: 'available' };
  };

  const categories = [
    { id: 'Corner Table', key: 'corner', total: breakdown.corner || 0 },
    { id: 'Window View', key: 'window', total: breakdown.window || 0 },
    { id: 'Booth / Quiet Area', key: 'booth', total: breakdown.booth || 0 },
    { id: 'Center Dining Hall', key: 'center', total: breakdown.center || 0 },
    { id: 'Balcony / Terrace', key: 'terrace', total: breakdown.terrace || 0 },
  ];

  const result = {};

  categories.forEach((cat) => {
    const booked = bookedCounts[cat.key];
    const rawRemaining = Math.max(0, cat.total - booked);
    // Cannot exceed overall remaining tables in restaurant
    const remaining = Math.min(rawRemaining, overallRemaining);
    const { status, isAvailable, badgeClass } = getStatus(remaining, cat.total);

    result[cat.id] = {
      total: cat.total,
      booked,
      remaining,
      status,
      isAvailable,
      badgeClass,
    };
  });

  // "if even a single tablae is empty in restaunats or user dont have any preference they can select best available or bt defualt we will give them best available"
  const anyStatus = getStatus(overallRemaining, totalCapacity);
  result['Any Available Table'] = {
    total: totalCapacity,
    booked: totalBookedInSlot,
    remaining: overallRemaining,
    status: anyStatus.status,
    isAvailable: overallRemaining > 0,
    badgeClass: anyStatus.badgeClass,
  };

  return {
    preferenceAvailability: result,
    seatingBreakdown: breakdown,
    totalCapacity,
    totalBooked: totalBookedInSlot,
    overallRemaining,
    hasAnyTableEmpty: overallRemaining > 0,
  };
}

export async function checkSlotAvailability(restaurantId, bookingDate, requestedSlot) {
  const restaurant = await Restaurant.findById(restaurantId).lean();
  if (!restaurant) return { isAvailable: false, nearestSlots: ALL_TIME_SLOTS.slice(0, 3) };

  const totalTables = restaurant.seatingCapacity?.totalTables || 15;
  const isLuxury = restaurant.tier === 'premium';
  
  const bookings = await TableBooking.find({
    restaurantId,
    bookingDate,
    status: { $nin: ['cancelled', 'completed'] }
  }).lean();

  const slotCounts = {};
  const bookingsBySlot = {};
  bookings.forEach((b) => {
    slotCounts[b.timeSlot] = (slotCounts[b.timeSlot] || 0) + 1;
    if (!bookingsBySlot[b.timeSlot]) bookingsBySlot[b.timeSlot] = [];
    bookingsBySlot[b.timeSlot].push(b);
  });

  const bookedAtRequested = slotCounts[requestedSlot] || 0;
  const isRequestedAvailable = requestedSlot 
    ? (isLuxury ? bookedAtRequested === 0 : bookedAtRequested < totalTables)
    : true;

  const availableSlots = ALL_TIME_SLOTS.filter((slot) => {
    const count = slotCounts[slot] || 0;
    return isLuxury ? count === 0 : count < totalTables;
  });

  let nearestSlots = availableSlots.filter((slot) => slot !== requestedSlot).slice(0, 3);
  if (nearestSlots.length === 0) {
    nearestSlots = ALL_TIME_SLOTS.filter((slot) => slot !== requestedSlot).slice(0, 3);
  }

  const requestedBookings = bookingsBySlot[requestedSlot] || [];
  const prefCalculations = calculatePreferenceAvailability(restaurant, requestedBookings);

  return {
    isAvailable: isRequestedAvailable,
    bookedCount: bookedAtRequested,
    totalCapacity: totalTables,
    isLuxury,
    nearestSlots,
    ...prefCalculations,
  };
}

// @desc    Get Upcoming Available Time Slots for a Restaurant & Date
// @route   GET /api/customer/restaurants/:id/available-slots
export const getRestaurantAvailableSlots = async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    const restaurant = await Restaurant.findById(id).lean();
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const selectedDate = date || todayStr;
    const isToday = (selectedDate === todayStr);

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const minAllowedMinutes = currentMinutes + 15; // 15 mins buffer

    // Step 1: Filter out past times if date is today
    let upcomingSlots = ALL_TIME_SLOTS;
    if (isToday) {
      upcomingSlots = ALL_TIME_SLOTS.filter((slot) => timeSlotToMinutes(slot) >= minAllowedMinutes);
    }

    // Step 2: Query active bookings for this restaurant on this date
    const bookings = await TableBooking.find({
      restaurantId: id,
      bookingDate: selectedDate,
      status: { $nin: ['cancelled', 'completed'] },
    }).lean();

    const slotCounts = {};
    const bookedTablesBySlot = {};
    bookings.forEach((b) => {
      slotCounts[b.timeSlot] = (slotCounts[b.timeSlot] || 0) + 1;
      if (b.tableNumber && !b.tableNumber.toLowerCase().includes('no table')) {
        if (!bookedTablesBySlot[b.timeSlot]) bookedTablesBySlot[b.timeSlot] = [];
        bookedTablesBySlot[b.timeSlot].push(b.tableNumber);
      }
    });

    const totalTables = restaurant.seatingCapacity?.totalTables || 15;
    const isLuxury = restaurant.tier === 'premium';

    // Step 3: Available slots algorithm
    // For luxury restaurants: only show slots where restaurant has NO table booking at that time
    // For regular restaurants: only show slots where booked tables < totalTables
    const availableSlots = upcomingSlots.filter((slot) => {
      const booked = slotCounts[slot] || 0;
      if (isLuxury) {
        return booked === 0;
      }
      return booked < totalTables;
    });

    // Step 4: Calculate seating preference availability breakdown for each upcoming slot
    const preferenceAvailabilityBySlot = {};
    for (const slot of upcomingSlots) {
      const slotBookings = bookings.filter((b) => b.timeSlot === slot);
      preferenceAvailabilityBySlot[slot] = calculatePreferenceAvailability(restaurant, slotBookings);
    }

    res.json({
      success: true,
      selectedDate,
      isToday,
      isLuxury,
      totalCapacity: totalTables,
      seatingBreakdown: restaurant.seatingBreakdown || {
        corner: 3,
        window: 3,
        booth: 2,
        center: 4,
        terrace: 3,
      },
      availableSlots,
      allUpcomingCount: upcomingSlots.length,
      bookedCounts: slotCounts,
      bookedTablesBySlot,
      preferenceAvailabilityBySlot,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get All Restaurants with Filtering, Search & Location Sorting (Cached & Fast)
// @route   GET /api/customer/restaurants
export const getRestaurants = async (req, res) => {
  try {
    const apiOrigin = getPublicApiOrigin(req);
    const cacheKey = `restaurants:${apiOrigin}:${JSON.stringify(req.query)}`;
    const cachedData = cacheService.get(cacheKey);
    if (cachedData) {
      res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
      return res.json(cachedData);
    }

    const {
      city,
      tier,
      cuisine,
      search,
      sortBy,
      hasTableBooking,
      searchMode,
      bookingDate,
      timeSlot,
      lat,
      lng,
      userLat,
      userLng,
      locationText,
      maxDistance,
    } = req.query;
    let query = { 
      isActive: true,
      'deOnboarding.isScheduled': { $ne: true }
    };

    if (city && city.toLowerCase() !== 'all') {
      query.city = { $regex: city, $options: 'i' };
    }
    if (tier && ['premium', 'mid', 'canteen'].includes(tier)) {
      query.tier = tier;
    } else if (hasTableBooking === 'true' || searchMode === 'table') {
      query.tier = { $ne: 'canteen' };
    } else if (searchMode === 'preorder' || req.query.preorderOnly === 'true') {
      query.tier = { $in: ['mid', 'canteen'] };
    }

    if (cuisine) {
      query.cuisine = { $in: [new RegExp(cuisine, 'i')] };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tagline: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { cuisine: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Filter restaurants that have available tables at requested bookingDate & timeSlot
    if (bookingDate && timeSlot) {
      const bookings = await TableBooking.find({
        bookingDate,
        timeSlot,
        status: { $ne: 'cancelled' }
      }).lean();

      const restaurantBookingCount = {};
      bookings.forEach((b) => {
        const rId = b.restaurantId.toString();
        restaurantBookingCount[rId] = (restaurantBookingCount[rId] || 0) + 1;
      });

      const bookedRestIds = Object.keys(restaurantBookingCount);
      const bookedRestaurants = bookedRestIds.length > 0
        ? await Restaurant.find({ _id: { $in: bookedRestIds } }).select('seatingCapacity tier').lean()
        : [];
      const restMap = new Map(bookedRestaurants.map((r) => [r._id.toString(), r]));

      const fullyBookedIds = [];
      for (const [rId, count] of Object.entries(restaurantBookingCount)) {
        const rest = restMap.get(rId);
        if (rest) {
          const cap = rest.seatingCapacity?.totalTables || 15;
          const isLux = rest.tier === 'premium';
          if ((isLux && count > 0) || count >= cap) {
            fullyBookedIds.push(rId);
          }
        }
      }

      if (fullyBookedIds.length > 0) {
        query._id = { $nin: fullyBookedIds };
      }
    }

    // Resolve user's GPS coordinates (Browser GPS coords or resolved locality e.g. Nehru Nagar)
    let activeUserLat = parseFloat(lat || userLat);
    let activeUserLng = parseFloat(lng || userLng);
    let userLocationName = '';

    if (isNaN(activeUserLat) || isNaN(activeUserLng)) {
      const resolved = resolveBhopalCoordinates(locationText || search || '');
      if (resolved && (locationText || search)) {
        activeUserLat = resolved.lat;
        activeUserLng = resolved.lng;
        userLocationName = resolved.name;
      }
    }

    let sortOptions = { isPromoted: -1, rating: -1, ratingCount: -1 };
    if (sortBy === 'rating') {
      sortOptions = { isPromoted: -1, rating: -1, ratingCount: -1 };
    } else if (sortBy === 'cost_low') {
      sortOptions = { isPromoted: -1, avgCostForTwo: 1, rating: -1 };
    } else if (sortBy === 'cost_high') {
      sortOptions = { isPromoted: -1, avgCostForTwo: -1, rating: -1 };
    } else if (sortBy === 'discount') {
      sortOptions = { isPromoted: -1, discountPercent: -1, rating: -1 };
    } else if (sortBy === 'recommended') {
      sortOptions = { isPromoted: -1, rating: -1, discountPercent: -1 };
    }

    // High performance projection & 1-photo slice keeps list payloads fast & lightweight
    const restaurants = await Restaurant.find(query)
      .select('name tagline description tier city address location cuisine photos logo seatingCapacity avgCostForTwo rating ratingCount discountPercent isPromoted isPureVeg modesSupported tablePricing isOnboarded')
      .slice('photos', 1)
      .sort(sortOptions)
      .lean();

    // Approach B: Mathematical Haversine Distance Calculation (Ultra-fast In-Memory Computation)
    let processedRestaurants = restaurants.map((r) => {
      let rLat = r.location?.lat;
      let rLng = r.location?.lng;

      // If restaurant doesn't have exact coordinates in DB, resolve from its address/area in Bhopal
      if (!rLat || !rLng || (rLat === 23.2599 && rLng === 77.4126 && r.address)) {
        const resolved = resolveBhopalCoordinates(r.address);
        rLat = resolved.lat;
        rLng = resolved.lng;
      }

      let distance = null;
      let driveMinutes = null;
      if (!isNaN(activeUserLat) && !isNaN(activeUserLng)) {
        distance = calculateHaversineDistanceKm(activeUserLat, activeUserLng, rLat, rLng);
        driveMinutes = estimateDriveMinutes(distance);
      }

      const optimizedPhotos = (r.photos || []).map((photo, idx) =>
        typeof photo === 'string' && photo.startsWith('data:')
          ? `${apiOrigin}/api/customer/restaurants/${r._id}/photo/${idx}`
          : photo
      );
      const optimizedLogo = typeof r.logo === 'string' && r.logo.startsWith('data:')
        ? `${apiOrigin}/api/customer/restaurants/${r._id}/logo`
        : r.logo;

      return {
        ...r,
        photos: optimizedPhotos,
        logo: optimizedLogo,
        location: {
          lat: rLat,
          lng: rLng,
          area: r.location?.area || r.address || 'Bhopal',
        },
        distance,
        distanceText: distance !== null ? `${distance} km away` : null,
        driveMinutes,
        driveTimeText: driveMinutes !== null ? `${driveMinutes} mins drive` : null,
      };
    });

    // Distance filtering if requested (e.g. maxDistance = 5 or 10 km)
    if (maxDistance && !isNaN(parseFloat(maxDistance))) {
      const maxKm = parseFloat(maxDistance);
      processedRestaurants = processedRestaurants.filter(
        (r) => r.distance === null || r.distance <= maxKm
      );
    }

    // Sort by distance if nearest or nearest_rating requested
    if (sortBy === 'distance' || sortBy === 'nearest' || sortBy === 'nearest_rating') {
      processedRestaurants.sort((a, b) => {
        if (a.isPromoted && !b.isPromoted) return -1;
        if (!a.isPromoted && b.isPromoted) return 1;
        if (a.distance !== null && b.distance !== null) {
          return a.distance - b.distance;
        }
        return (b.rating || 0) - (a.rating || 0);
      });
    }

    const responsePayload = {
      success: true,
      count: processedRestaurants.length,
      userLocation: {
        lat: !isNaN(activeUserLat) ? activeUserLat : null,
        lng: !isNaN(activeUserLng) ? activeUserLng : null,
        name: userLocationName,
      },
      restaurants: processedRestaurants,
    };
    cacheService.set(cacheKey, responsePayload, 120);
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(responsePayload);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check Single Restaurant Slot Availability
// @route   GET /api/customer/restaurants/:id/check-availability
export const checkRestaurantAvailability = async (req, res) => {
  try {
    const { date, time } = req.query;
    if (!date || !time) {
      return res.status(400).json({ message: 'Date and time parameters are required' });
    }

    const availability = await checkSlotAvailability(req.params.id, date, time);
    res.json({ success: true, ...availability });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Serve Cached Restaurant Photo / Logo / Menu Image (Replaces Heavy Inline Base64)
// @route   GET /api/customer/restaurants/:id/photo/:index
export const getRestaurantPhoto = async (req, res) => {
  try {
    const idx = Math.max(0, parseInt(req.params.index, 10) || 0);
    const restaurant = await Restaurant.findById(req.params.id).select('photos').lean();
    if (!restaurant) return res.status(404).end();
    const photo = restaurant.photos?.[idx] || restaurant.photos?.[0];
    return sendImageSource(
      req,
      res,
      photo,
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800'
    );
  } catch {
    return res.status(404).end();
  }
};

export const getRestaurantLogo = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).select('logo').lean();
    if (!restaurant) return res.status(404).end();
    return sendImageSource(
      req,
      res,
      restaurant.logo,
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=300'
    );
  } catch {
    return res.status(404).end();
  }
};

export const getMenuItemImage = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id).select('image').lean();
    if (!item) return res.status(404).end();
    return sendImageSource(
      req,
      res,
      item.image,
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400'
    );
  } catch {
    return res.status(404).end();
  }
};

// @desc    Get Single Restaurant Details + Menu + Reviews (Cached & Fast)
// @route   GET /api/customer/restaurants/:id
export const getRestaurantById = async (req, res) => {
  try {
    const apiOrigin = getPublicApiOrigin(req);
    const cacheKey = `restaurant:${apiOrigin}:${req.params.id}`;
    const cached = cacheService.get(cacheKey);
    if (cached) {
      res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
      return res.json(cached);
    }

    const restaurant = await Restaurant.findById(req.params.id).lean();
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const [rawMenuItems, reviews] = await Promise.all([
      MenuItem.find({ restaurantId: restaurant._id }).lean(),
      Review.find({ restaurantId: restaurant._id }).populate('userId', 'name avatar').sort({ createdAt: -1 }).lean()
    ]);

    // Auto-promote any pending midnight price/detail changes without hydrating all items
    const now = new Date();
    const dueIds = rawMenuItems
      .filter((item) => item.hasPendingChanges && item.pendingChangeEffectiveAt && now >= new Date(item.pendingChangeEffectiveAt))
      .map((item) => item._id);

    if (dueIds.length > 0) {
      const dueDocs = await MenuItem.find({ _id: { $in: dueIds } });
      for (const doc of dueDocs) {
        if (doc.pendingPricing) doc.pricing = doc.pendingPricing;
        if (doc.pendingName) doc.name = doc.pendingName;
        if (doc.pendingDescription) doc.description = doc.pendingDescription;
        if (doc.pendingCategory) doc.category = doc.pendingCategory;
        if (doc.pendingIsVeg !== undefined) doc.isVeg = doc.pendingIsVeg;
        doc.hasPendingChanges = false;
        doc.pendingPricing = undefined;
        doc.pendingName = undefined;
        doc.pendingDescription = undefined;
        doc.pendingCategory = undefined;
        doc.pendingIsVeg = undefined;
        doc.pendingChangeEffectiveAt = undefined;
        await doc.save();
        const idx = rawMenuItems.findIndex((i) => i._id.toString() === doc._id.toString());
        if (idx !== -1) rawMenuItems[idx] = doc.toObject();
      }
    }

    const optimizedRestaurant = {
      ...restaurant,
      photos: (restaurant.photos || []).map((photo, idx) =>
        typeof photo === 'string' && photo.startsWith('data:')
          ? `${apiOrigin}/api/customer/restaurants/${restaurant._id}/photo/${idx}`
          : photo
      ),
      logo: typeof restaurant.logo === 'string' && restaurant.logo.startsWith('data:')
        ? `${apiOrigin}/api/customer/restaurants/${restaurant._id}/logo`
        : restaurant.logo,
    };

    const menuItems = rawMenuItems.map((item) => ({
      ...item,
      image: typeof item.image === 'string' && item.image.startsWith('data:')
        ? `${apiOrigin}/api/customer/menu-items/${item._id}/image`
        : item.image,
    }));

    const payload = {
      success: true,
      restaurant: optimizedRestaurant,
      menuItems,
      reviews,
    };
    cacheService.set(cacheKey, payload, 120);
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json(payload);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const calculateServerPlatformFee = (baseWithGst, tier = 'premium') => {
  const amount = Number(baseWithGst) || 0;
  if (amount <= 0) return 0;

  if (tier === 'canteen') {
    if (amount <= 50) return 0;
    if (amount <= 200) {
      const fee = Math.floor(amount * 0.01);
      return Math.max(0, fee);
    }
    if (amount <= 500) return 5;
    return Math.floor(amount * 0.015);
  } else {
    // Casual / Premium / Luxury
    if (amount <= 100) return 0;
    if (amount <= 500) return 15;
    if (amount <= 1000) return 20;
    return Math.floor(amount * 0.02);
  }
};

// @desc    Create Table Reservation & Food Prebook
// @route   POST /api/customer/bookings
export const createBooking = async (req, res) => {
  try {
    const { restaurantId, mode, bookingDate, timeSlot, guestCount, durationMinutes, tablePrice, specialRequests, items, prepTargetTime } = req.body;

    if (!restaurantId || !mode || !bookingDate || !timeSlot) {
      return res.status(400).json({ message: 'Restaurant, mode, date, and time slot are required' });
    }

    const restaurantObj = await Restaurant.findById(restaurantId).lean();
    if (!restaurantObj) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    const restTier = restaurantObj.tier || 'premium';

    // Verify availability unless it is canteen preorder
    if (mode !== 'canteen_preorder') {
      const availability = await checkSlotAvailability(restaurantId, bookingDate, timeSlot);
      if (!availability.isAvailable) {
        return res.status(400).json({
          message: `Table is not available at ${timeSlot}`,
          isFullyBooked: true,
          requestedTime: timeSlot,
          requestedDate: bookingDate,
          nearestSlots: availability.nearestSlots
        });
      }
    }

    const bookingId = 'BMO-B-' + Math.floor(100000 + Math.random() * 900000);
    let foodOrder = null;

    const computedTablePrice = (mode === 'table_only' || mode === 'table_and_food') ? (tablePrice !== undefined ? tablePrice : 100) : 0;

    if (items && items.length > 0) {
      // Batch-validate that all ordered items are currently in stock
      const itemIds = items.map((i) => i._id || i.menuItemId).filter(Boolean);
      const dbItems = itemIds.length > 0
        ? await MenuItem.find({ _id: { $in: itemIds } }).select('name isAvailable').lean()
        : [];
      const outOfStockItem = dbItems.find((dbItem) => dbItem.isAvailable === false);
      if (outOfStockItem) {
        return res.status(400).json({
          message: `Dish "${outOfStockItem.name}" is currently OUT OF STOCK. Please remove it from your selection to proceed.`,
        });
      }

      const orderId = 'BMO-O-' + Math.floor(100000 + Math.random() * 900000);
      const subtotal = items.reduce((sum, item) => {
        const itemPrice = item.portion === 'half' ? item.pricing.half : item.portion === 'full' ? item.pricing.full : item.pricing.default;
        return sum + itemPrice * item.quantity;
      }, 0);

      const baseAmount = subtotal + computedTablePrice;
      const tax = Math.round(baseAmount * 0.05); // GST 5%
      const baseWithGst = baseAmount + tax;
      const platformFee = calculateServerPlatformFee(baseWithGst, restTier);
      const totalAmount = baseWithGst + platformFee;

      const orderItems = items.map((i) => ({
        menuItemId: i._id,
        name: i.name,
        portion: i.portion || 'default',
        price: i.portion === 'half' ? i.pricing.half : i.portion === 'full' ? i.pricing.full : i.pricing.default,
        quantity: i.quantity,
        customNote: i.customNote || '',
      }));

      foodOrder = await FoodOrder.create({
        orderId,
        userId: req.user._id,
        restaurantId,
        items: orderItems,
        subtotal,
        tax,
        platformFee,
        totalAmount,
        paymentStatus: 'pending',
        prepTargetTime: prepTargetTime || timeSlot,
      });
    }

    // Automatic Table Allocation Algorithm based on diner's seating preference
    let assignedTableNumber = 'No table reservation';
    const seatingPreference = req.body.seatingPreference || 'Any Available Table';

    if (mode !== 'canteen_preorder') {
      const seatingPref = seatingPreference.toLowerCase();
      const breakdown = restaurantObj.seatingBreakdown || {
        corner: 3,
        window: 3,
        booth: 2,
        center: 4,
        terrace: 3,
      };

      // Generate actual candidate tables based on restaurant's seatingBreakdown
      let candidateTables = [];
      if (seatingPref.includes('corner')) {
        for (let i = 1; i <= (breakdown.corner || 3); i++) {
          candidateTables.push(`Table T-C${String(i).padStart(2, '0')} (Corner)`);
        }
      } else if (seatingPref.includes('window')) {
        for (let i = 1; i <= (breakdown.window || 3); i++) {
          candidateTables.push(`Table T-W${String(i).padStart(2, '0')} (Window)`);
        }
      } else if (seatingPref.includes('booth') || seatingPref.includes('quiet') || seatingPref.includes('romantic')) {
        for (let i = 1; i <= (breakdown.booth || 2); i++) {
          candidateTables.push(`Table T-B${String(i).padStart(2, '0')} (Booth)`);
        }
      } else if (seatingPref.includes('balcony') || seatingPref.includes('terrace')) {
        for (let i = 1; i <= (breakdown.terrace || 3); i++) {
          candidateTables.push(`Table T-T${String(i).padStart(2, '0')} (Terrace)`);
        }
      } else {
        // Center Dining Hall / Any Available Table
        for (let i = 1; i <= (breakdown.center || 4); i++) {
          candidateTables.push(`Table T-M${String(i).padStart(2, '0')} (Center Hall)`);
        }
      }

      // Query already booked tables for this restaurant on this date and time slot
      const existingBookings = await TableBooking.find({
        restaurantId,
        bookingDate,
        timeSlot,
        status: { $nin: ['cancelled', 'completed'] },
      }).select('tableNumber');

      const bookedSet = new Set(existingBookings.map((b) => (b.tableNumber || '').toLowerCase()));

      // Find first available candidate table
      let chosenTable = candidateTables.find((t) => !bookedSet.has(t.toLowerCase()));

      // Fallback: iterate through all categories if preferred ones are all occupied
      if (!chosenTable) {
        const allCandidates = [];
        for (let i = 1; i <= (breakdown.corner || 3); i++) allCandidates.push(`Table T-C${String(i).padStart(2, '0')} (Corner)`);
        for (let i = 1; i <= (breakdown.window || 3); i++) allCandidates.push(`Table T-W${String(i).padStart(2, '0')} (Window)`);
        for (let i = 1; i <= (breakdown.booth || 2); i++) allCandidates.push(`Table T-B${String(i).padStart(2, '0')} (Booth)`);
        for (let i = 1; i <= (breakdown.center || 4); i++) allCandidates.push(`Table T-M${String(i).padStart(2, '0')} (Center Hall)`);
        for (let i = 1; i <= (breakdown.terrace || 3); i++) allCandidates.push(`Table T-T${String(i).padStart(2, '0')} (Terrace)`);

        chosenTable = allCandidates.find((t) => !bookedSet.has(t.toLowerCase()));
      }

      assignedTableNumber = chosenTable || `Table T-${Math.floor(Math.random() * (restaurantObj.seatingCapacity?.totalTables || 15)) + 1}`;
    }

    const booking = await TableBooking.create({
      bookingId,
      userId: req.user._id,
      customerPhone: req.user.phone || '',
      customerName: req.user.name || 'Valued Guest',
      seatingPreference,
      restaurantId,
      mode,
      bookingDate,
      timeSlot,
      guestCount: guestCount || 2,
      durationMinutes: durationMinutes || 60,
      tablePrice: tablePrice !== undefined ? tablePrice : 100,
      tableNumber: assignedTableNumber,
      specialRequests: specialRequests || '',
      foodOrderId: foodOrder ? foodOrder._id : null,
      status: 'confirmed',
    });

    const populatedBooking = await TableBooking.findById(booking._id).populate('restaurantId', 'name tier address photos city tagline licenses fssaiLicenseNumber gstin');
    let populatedFoodOrder = null;
    if (foodOrder) {
      populatedFoodOrder = await FoodOrder.findById(foodOrder._id).populate('restaurantId', 'name tier address photos city tagline licenses fssaiLicenseNumber gstin');
    }

    cacheService.invalidateRestaurantCache();

    res.json({
      success: true,
      message: 'Booking request created successfully!',
      booking: populatedBooking,
      foodOrder: populatedFoodOrder || foodOrder,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add Food Items to Existing Active Table Booking (Allowed up to 2 min before table time ends)
// @route   POST /api/customer/bookings/:id/add-food
export const addFoodToBooking = async (req, res) => {
  try {
    const { items } = req.body;
    const booking = await TableBooking.findById(req.params.id).populate('restaurantId');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Please select at least one food item' });
    }

    // Check if within 2 minutes of table ending time
    // Parse bookingDate and timeSlot
    const match = (booking.timeSlot || '').match(/(\d+):(\d+)\s*(AM|PM)?/i);
    let hours = 19, mins = 30;
    if (match) {
      hours = parseInt(match[1]);
      mins = parseInt(match[2]);
      const ampm = match[3];
      if (ampm) {
        if (ampm.toUpperCase() === 'PM' && hours < 12) hours += 12;
        if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
      }
    }

    const [yr, mo, dy] = (booking.bookingDate || new Date().toISOString().split('T')[0]).split('-').map(Number);
    const startDate = new Date(yr, mo - 1, dy, hours, mins, 0);
    const durationMins = booking.durationMinutes || 60;
    const endDate = new Date(startDate.getTime() + durationMins * 60 * 1000);
    const cutoffTime = new Date(endDate.getTime() - 2 * 60 * 1000); // 2 mins cutoff

    const now = new Date();

    // Check if cutoff has passed for today's booking
    const isToday = now.toISOString().split('T')[0] === booking.bookingDate;
    if (isToday && now > cutoffTime) {
      return res.status(400).json({
        message: 'Food order window closed! You can only add food items until 2 minutes before your reserved table time ends.',
        isClosed: true
      });
    }

    // Validate stock availability for add-on food items
    for (const item of items) {
      const dbItem = await MenuItem.findById(item._id || item.menuItemId);
      if (dbItem && dbItem.isAvailable === false) {
        return res.status(400).json({
          message: `Dish "${dbItem.name}" is currently OUT OF STOCK. Please remove it from your selection to proceed.`,
        });
      }
    }

    const orderId = 'BMO-ADD-' + Math.floor(100000 + Math.random() * 900000);
    const subtotal = items.reduce((sum, item) => {
      const itemPrice = item.portion === 'half' ? item.pricing.half : item.portion === 'full' ? item.pricing.full : item.pricing.default;
      return sum + itemPrice * item.quantity;
    }, 0);

    const restTier = booking.restaurantId?.tier || 'premium';
    const tax = Math.round(subtotal * 0.05); // GST 5%
    const baseWithGst = subtotal + tax;
    const platformFee = calculateServerPlatformFee(baseWithGst, restTier);
    const totalAmount = baseWithGst + platformFee;

    const orderItems = items.map((i) => ({
      menuItemId: i._id,
      name: i.name,
      portion: i.portion || 'default',
      price: i.portion === 'half' ? i.pricing.half : i.portion === 'full' ? i.pricing.full : i.pricing.default,
      quantity: i.quantity,
      customNote: i.customNote || '',
    }));

    const addonOrder = await FoodOrder.create({
      orderId,
      userId: req.user._id,
      restaurantId: booking.restaurantId._id || booking.restaurantId,
      items: orderItems,
      subtotal,
      tax,
      platformFee,
      totalAmount,
      paymentStatus: 'pending',
      prepTargetTime: booking.timeSlot,
    });

    if (!booking.addonFoodOrders) {
      booking.addonFoodOrders = [];
    }
    booking.addonFoodOrders.push(addonOrder._id);
    await booking.save();

    const populatedAddonOrder = await FoodOrder.findById(addonOrder._id).populate('restaurantId');
    const updatedBooking = await TableBooking.findById(booking._id)
      .populate('restaurantId')
      .populate('foodOrderId')
      .populate('addonFoodOrders');

    res.json({
      success: true,
      message: 'Add-on food order added to reserved table successfully!',
      booking: updatedBooking,
      foodOrder: populatedAddonOrder,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Customer's Bookings and Order History
// @route   GET /api/customer/my-history
export const getMyHistory = async (req, res) => {
  try {
    const bookings = await TableBooking.find({ userId: req.user._id })
      .populate('restaurantId', 'name tier address photos city tagline licenses fssaiLicenseNumber gstin')
      .populate('foodOrderId')
      .sort({ createdAt: -1 });

    const orders = await FoodOrder.find({ userId: req.user._id })
      .populate('restaurantId', 'name tier address photos city tagline licenses fssaiLicenseNumber gstin')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit Review & Rating for Restaurant
// @route   POST /api/customer/reviews
export const addReview = async (req, res) => {
  try {
    const { restaurantId, rating, comment } = req.body;
    if (!restaurantId || !rating || !comment) {
      return res.status(400).json({ message: 'Restaurant ID, rating, and comment are required' });
    }

    const review = await Review.create({
      userId: req.user._id,
      restaurantId,
      rating,
      comment,
    });

    // Update restaurant rating average
    const reviews = await Review.find({ restaurantId });
    const avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
    await Restaurant.findByIdAndUpdate(restaurantId, {
      rating: parseFloat(avgRating),
      ratingCount: reviews.length,
    });

    cacheService.invalidateRestaurantCache();

    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
