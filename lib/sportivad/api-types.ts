/** Raw partner row from sportivad-backend GET /admin/partners* */

export type BackendPartnerStatus =
  | "draft"
  | "profile_completed"
  | "kyc_completed"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "suspended";

export type BackendPartner = {
  id: string;
  firebaseUid: string;
  phoneNumber: string;
  legalBusinessName?: string | null;
  brandDisplayName?: string | null;
  ownerFullName?: string | null;
  businessEmail?: string | null;
  contactPhone?: string | null;
  businessCity?: string | null;
  gstin?: string | null;
  panNumber?: string | null;
  panDocumentUrl?: string | null;
  identityProofUrl?: string | null;
  businessRegistrationProofUrl?: string | null;
  termsAccepted: boolean;
  agreementVersion?: string | null;
  termsAcceptedAt?: string | null;
  status: BackendPartnerStatus;
  rejectionReason?: string | null;
  suspensionReason?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BackendPartnerListCounts = {
  all: number;
  pendingReview: number;
  approved: number;
  rejected: number;
  suspended: number;
};

export type BackendPartnerListPayload = {
  partners: BackendPartner[];
  total: number;
  counts: BackendPartnerListCounts;
};

export type SportivadApiError = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
};

export type SportivadDataEnvelope<T> = {
  data: T;
};

export type BackendSuperAdmin = {
  id: string;
  email: string;
  fullName: string;
  status: string;
  loginTime?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BackendAdminLoginPayload = {
  token: string;
  admin: BackendSuperAdmin;
};

export type BackendListingKind = "venue" | "event" | "adventure";

export type BackendListingStatus =
  | "draft"
  | "under_review"
  | "published"
  | "hidden"
  | "rejected"
  | "archived";

export type BackendListingSummary = {
  id: string;
  kind: BackendListingKind;
  status: BackendListingStatus;
  title: string;
  locationLabel: string;
  city?: string | null;
  shortDetail?: string | null;
  sports: string[];
  coverImageUrl?: string | null;
  priceLabel?: string | null;
  priceFrom?: number | null;
  priceUnit?: string | null;
  priceDisplay?: string | null;
  currency: string;
  ratingAvg?: number | null;
  ratingCount: number;
  kycRequired: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
};

export type BackendAdminListingItem = BackendListingSummary & {
  partnerId: string;
  partnerBrandName?: string | null;
  partnerLegalName?: string | null;
};

export type BackendListingListCounts = {
  all: number;
  underReview: number;
  published: number;
  drafts: number;
  rejected: number;
  hidden: number;
  archived: number;
  byKind: Record<string, number>;
};

export type BackendListingListPayload = {
  listings: BackendAdminListingItem[];
  total: number;
  counts: BackendListingListCounts;
};

export type BackendListingFacility = {
  id?: string;
  name: string;
  sport: string;
  surface?: string;
  priceFrom?: number;
  slotDurationMinutes?: number;
  features?: string[];
  isActive?: boolean;
};

export type BackendListingAddon = {
  id?: string;
  title: string;
  imageUrl?: string;
  priceFrom?: number;
  isActive?: boolean;
};

/** Full listing row from GET /admin/listings/{id} */
export type BackendBookingStatus =
  | "pending_payment"
  | "upcoming"
  | "checked_in"
  | "completed"
  | "cancelled"
  | "no_show";

export type BackendPaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type BackendAdminBookingItem = {
  id: string;
  bookingId: string;
  userId: string;
  partnerId: string;
  venueId: string;
  facilityId?: string | null;
  listingId?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  courtName: string;
  venueTitle: string;
  venueAddress: string;
  startAt: string;
  endAt: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: BackendPaymentStatus;
  status: BackendBookingStatus;
  createdAt: string;
  partnerDisplayName?: string | null;
  listingKind?: string | null;
  listingCity?: string | null;
};

export type BackendBookingListCounts = {
  all: number;
  upcoming: number;
  checkedIn: number;
  completed: number;
  cancelled: number;
};

export type BackendBookingListPayload = {
  bookings: BackendAdminBookingItem[];
  total: number;
  counts: BackendBookingListCounts;
};

export type BackendBookingAddonLine = {
  id?: string;
  title: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type BackendAmountBreakdown = {
  subtotal: number;
  addonsTotal?: number;
  serviceFee: number;
  tax: number;
  discount: number;
  total: number;
  addons?: BackendBookingAddonLine[];
};

/** Full booking from GET /admin/bookings/{id} */
export type BackendBooking = BackendAdminBookingItem & {
  participantCount: number;
  sport: string;
  durationHours: number;
  amountBreakdown: BackendAmountBreakdown;
  addons?: BackendBookingAddonLine[];
  gateCode: string;
  paidOnline: boolean;
  paymentLabel?: string;
  coverImageUrl?: string | null;
  notes?: string | null;
  cancellationReason?: string | null;
  cancelledBy?: string | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  checkedInAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  updatedAt: string;
};

export type BackendUser = {
  id: string;
  firebaseUid: string;
  phoneNumber: string;
  fullName?: string | null;
  email?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  city?: string | null;
  interests: string[];
  avatarUrl?: string | null;
  profileCompleted: boolean;
  accountStatus?: "active" | "suspended";
  suspensionReason?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BackendAdminCustomerItem = BackendUser & {
  bookingCount: number;
  totalSpent: number;
  lastBookingAt?: string | null;
};

export type BackendCustomerListCounts = {
  all: number;
  active: number;
  inactive: number;
  suspended: number;
  withBookings: number;
  newThisMonth: number;
};

export type BackendCustomerListPayload = {
  customers: BackendAdminCustomerItem[];
  total: number;
  counts: BackendCustomerListCounts;
};

export type BackendAdminCustomerBookingRow = {
  id: string;
  bookingId: string;
  venueTitle: string;
  partnerId: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: BackendPaymentStatus;
  status: BackendBookingStatus;
  startAt: string;
};

export type BackendCustomerDetail = {
  customer: BackendAdminCustomerItem;
  bookings: BackendAdminCustomerBookingRow[];
  completedBookings: number;
  cancelledBookings: number;
};

export type BackendCoplayerMatchStatus = "open" | "full" | "cancelled" | "completed";

export type BackendCoplayerHost = {
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
  verified: boolean;
};

export type BackendAdminCoplayerMatch = {
  id: string;
  hostUserId: string;
  sport: string;
  venueName: string;
  venueAddress?: string | null;
  venueId?: string | null;
  startAt: string;
  durationMinutes?: number | null;
  maxPlayers: number;
  joinedCount: number;
  skillRequired: string;
  costPerPlayer: number;
  currency: string;
  about?: string | null;
  description?: string | null;
  rules?: string[];
  coverImageUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: BackendCoplayerMatchStatus;
  hiddenAt?: string | null;
  hiddenReason?: string | null;
  hiddenAdminNote?: string | null;
  cancellationReason?: string | null;
  cancelledBy?: "host" | "admin" | null;
  createdAt: string;
  updatedAt: string;
  host: BackendCoplayerHost;
  city: string;
  reportCount: number;
};

export type BackendCoplayerListCounts = {
  all: number;
  open: number;
  full: number;
  upcoming: number;
  completed: number;
  cancelled: number;
  reported: number;
  participants: number;
};

export type BackendCoplayerListPayload = {
  matches: BackendAdminCoplayerMatch[];
  total: number;
  counts: BackendCoplayerListCounts;
};

export type BackendCoplayerParticipant = {
  userId?: string | null;
  fullName: string;
  avatarUrl?: string | null;
  skill?: string;
  isHost: boolean;
  joinedAt: string;
  phone: string;
  email?: string | null;
  profileCompleted: boolean;
};

export type BackendCoplayerMatchDetail = BackendAdminCoplayerMatch & {
  hostMatchesCreated: number;
  participants: BackendCoplayerParticipant[];
};

export type BackendListing = {
  id: string;
  partnerId: string;
  kind: BackendListingKind;
  status: BackendListingStatus;
  title: string;
  slug?: string | null;
  description?: string | null;
  shortDetail?: string | null;
  locationLabel: string;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  coverImageUrl?: string | null;
  galleryImageUrls?: string[];
  sports?: string[];
  amenities?: string[];
  currency: string;
  priceFrom?: number | null;
  priceUnit?: string | null;
  priceLabel?: string | null;
  priceDisplay?: string | null;
  kycRequired: boolean;
  statusNote?: string | null;
  rejectionReason?: string | null;
  submittedAt?: string | null;
  publishedAt?: string | null;
  hiddenAt?: string | null;
  venueType?: string | null;
  courtCount?: number | null;
  openingTime?: string | null;
  closingTime?: string | null;
  minBookingHours?: number | null;
  slotDurationMinutes?: number | null;
  maxGuests?: number | null;
  rules?: string | null;
  facilities?: BackendListingFacility[];
  addons?: BackendListingAddon[];
  difficulty?: string | null;
  durationLabel?: string | null;
  maxParticipants?: number | null;
  minParticipants?: number | null;
  ratingAvg?: number | null;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
};