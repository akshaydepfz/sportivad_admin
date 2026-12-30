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
  firebaseUid: string;
  email: string;
  fullName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type BackendAdminLoginPayload = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  admin: BackendSuperAdmin;
};