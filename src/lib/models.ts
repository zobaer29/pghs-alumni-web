export interface Profile {
  id?: string;
  userId?: string;
  fullName?: string;
  batchYear?: number;
  rollNumber?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  coverPhotoUrl?: string | null;
  occupation?: string | null;
  organization?: string | null;
  city?: string | null;
  country?: string | null;
  skills?: string[];
  linkedinUrl?: string | null;
  facebookUrl?: string | null;
  isMentor?: boolean;
  verifiedAlumni?: boolean;
  hidePhone?: boolean;
  hideEmail?: boolean;
  phone?: string | null;
}
export interface User {
  id: string;
  userId?: string;
  email?: string;
  emailVerified?: boolean;
  role?: string;
  status?: string;
  profile?: Profile | null;
  createdAt?: string;
}
export interface AuthResponse {
  message?: string;
  error?: string;
  user?: User;
}
export interface Post {
  id: string;
  authorId: string;
  content: string;
  imageUrl?: string | null;
  status: string;
  author?: User;
  createdAt: string;
  reviewNote?: string | null;
}
export interface GuestMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
}
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
