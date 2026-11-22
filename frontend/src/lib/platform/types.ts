export interface PageResult<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PublicAuthor {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  creator_profile_id?: string | null;
  is_following?: boolean;
}

export interface CreatorProfile {
  id: string;
  user_id: string;
  slug: string;
  display_name: string;
  username: string;
  biography: string;
  avatar_url: string;
  cover_url: string;
  public_region: string;
  is_verified: boolean;
  follower_count: number;
  following_count: number;
  published_movie_count: number;
  published_story_count: number;
  is_following: boolean;
}

export interface MovieComment {
  id: string;
  movie_id: string;
  author: PublicAuthor;
  parent_id: string | null;
  content: string;
  reply_count: number;
  created_at: string;
  updated_at: string;
}

export interface MovieReview {
  id: string;
  movie_id: string;
  author: PublicAuthor;
  rating: number;
  review_text: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewPage extends PageResult<MovieReview> {
  average_rating: number;
  rating_count: number;
}

export interface NotificationItem {
  id: string;
  notification_type: string;
  actor: PublicAuthor | null;
  title: string;
  message: string;
  destination_path: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationPreferences {
  new_follower_enabled: boolean;
  comment_reply_enabled: boolean;
  creator_release_enabled: boolean;
  publication_updates_enabled: boolean;
  updated_at: string;
}

export interface DirectMessage {
  id: string;
  conversation_id: string;
  sender: PublicAuthor;
  content: string;
  created_at: string;
}

export interface DirectConversation {
  id: string;
  other_member: PublicAuthor;
  last_message: DirectMessage | null;
  created_at: string;
  updated_at: string;
}

export type DirectCallMode = "voice" | "video";
export type DirectCallStatus =
  "ringing" | "active" | "rejected" | "missed" | "ended";

export interface DirectCall {
  id: string;
  mode: DirectCallMode;
  status: DirectCallStatus;
  is_caller: boolean;
  other_member: PublicAuthor;
  ice_servers: RTCIceServer[];
  created_at: string;
  answered_at: string | null;
  ended_at: string | null;
}

export interface DirectCallSignal {
  id: string;
  sender_id: string;
  kind: "offer" | "answer" | "ice";
  payload: Record<string, unknown>;
  created_at: string;
}

export interface ReaderPresenceMember extends PublicAuthor {
  creator_profile_id: string;
  is_following: boolean;
  follows_you: boolean;
  can_message: boolean;
}

export interface ReaderPresenceSnapshot {
  story_id: string;
  chapter_id: string;
  active_count: number;
  readers: ReaderPresenceMember[];
  expires_in_seconds: number;
}

export interface BillingPlan {
  id: string;
  name: string;
  slug: string;
  price: string;
  currency: string;
  billing_interval: string;
  benefits: string[];
}

export interface CreditPackage {
  id: string;
  name: string;
  credit_amount: number;
  price: string;
  currency: string;
  purchase_limit: number | null;
  expiration_terms: string;
  refund_terms: string;
}

export interface PaymentTransaction {
  id: string;
  purpose: string;
  amount: string;
  currency: string;
  provider: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreditWallet {
  available_credits: number;
  reserved_credits: number;
  transactions: Array<{
    id: string;
    entry_type: string;
    amount: number;
    available_after: number;
    reserved_after: number;
    created_at: string;
  }>;
}
