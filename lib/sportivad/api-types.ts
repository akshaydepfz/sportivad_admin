/** Raw partner row from sportivad-backend GET /admin/partners* */

export type BackendPartnerStatus =
  | "draft"
  | "profile_completed"
  | "kyc_completed"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected";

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