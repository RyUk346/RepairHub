export type UserRole = 'CUSTOMER' | 'PROVIDER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'BLOCKED';
export type ServiceStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE';
export type RequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED';
export type UrgencyLevel = 'LOW' | 'NORMAL' | 'HIGH' | 'EMERGENCY';

export type ApiMeta = { page: number; limit: number; total: number; totalPages: number };

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  meta?: ApiMeta;
  data: T;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
  providerProfile?: ProviderProfile | null;
};

export type ProviderProfile = {
  id: string;
  userId: string;
  bio?: string | null;
  experienceYears: number;
  hourlyRate: string;
  serviceArea?: string | null;
  avgRating: string;
  totalJobs: number;
  isVerified: boolean;
  user?: Pick<User, 'id' | 'name' | 'email' | 'phone' | 'avatarUrl'>;
  services?: Service[];
  reviews?: Review[];
  _count?: { services: number; reviews: number };
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  imageUrl?: string | null;
  _count?: { services: number };
};

export type Service = {
  id: string;
  title: string;
  description: string;
  basePrice: string;
  durationMinutes: number;
  imageUrl?: string | null;
  status: ServiceStatus;
  categoryId: string;
  providerId: string;
  createdAt: string;
  category?: Pick<Category, 'id' | 'name' | 'slug' | 'icon'>;
  provider?: ProviderProfile;
  reviews?: Review[];
  _count?: { reviews: number };
};

export type Booking = {
  id: string;
  customerId: string;
  serviceId: string;
  providerId: string;
  scheduledAt: string;
  address: string;
  notes?: string | null;
  urgency: UrgencyLevel;
  status: RequestStatus;
  totalPrice: string;
  completedAt?: string | null;
  createdAt: string;
  customer?: Pick<User, 'id' | 'name' | 'email' | 'phone' | 'avatarUrl'>;
  service?: Pick<Service, 'id' | 'title' | 'basePrice' | 'durationMinutes' | 'imageUrl'> & {
    category?: Pick<Category, 'id' | 'name' | 'slug'>;
  };
  provider?: ProviderProfile;
  review?: { id: string; rating: number; comment?: string | null } | null;
};

export type Review = {
  id: string;
  bookingId: string;
  customerId: string;
  providerId: string;
  serviceId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  customer?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  service?: Pick<Service, 'id' | 'title' | 'imageUrl'>;
};

export type BookedSlots = {
  providerId: string;
  from: string;
  to: string;
  /** ISO timestamps the provider is already committed to. */
  slots: string[];
};

export type AuthPayload = { user: User; accessToken: string; refreshToken: string };
