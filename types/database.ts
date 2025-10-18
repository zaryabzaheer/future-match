export type UserRole = 'user' | 'parent' | 'admin';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type MatchStatus = 'pending' | 'accepted' | 'rejected' | 'expired';
export type MeetingStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';
export type Gender = 'male' | 'female';
export type MaritalStatus = 'never_married' | 'divorced' | 'widowed';
export type PrayerHabits = 'all_five' | 'most' | 'some' | 'learning';

export interface Profile {
  id: string;
  full_name: string;
  gender: Gender;
  date_of_birth: string;
  marital_status: MaritalStatus;
  sect: string;
  prayer_habits: PrayerHabits;
  education?: string;
  occupation?: string;
  country: string;
  city: string;
  bio?: string;
  profile_photo_url?: string;
  is_photo_revealed: boolean;
  preferences: Record<string, any>;
  verification_status: VerificationStatus;
  verification_documents: any[];
  is_premium: boolean;
  role: UserRole;
  is_active: boolean;
  last_active_at: string;
  created_at: string;
  updated_at: string;
}

export interface FamilyLink {
  id: string;
  parent_id: string;
  child_id: string;
  relationship: 'father' | 'mother' | 'guardian' | 'brother' | 'sister';
  is_approved: boolean;
  created_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  min_age: number;
  max_age: number;
  preferred_countries: string[];
  preferred_cities: string[];
  preferred_sects: string[];
  preferred_marital_status: string[];
  preferred_education_level: string[];
  prayer_importance: string;
  family_involvement_required: boolean;
  max_distance_km?: number;
  updated_at: string;
}

export interface Match {
  id: string;
  user_id: string;
  target_user_id: string;
  status: MatchStatus;
  match_type: 'user_initiated' | 'family_initiated';
  message?: string;
  family_approved: boolean;
  compatibility_score: number;
  created_at: string;
  updated_at: string;
  expires_at: string;
}

export interface Chat {
  id: string;
  match_id: string;
  sender_id: string;
  receiver_id: string;
  message_text: string;
  is_moderated: boolean;
  moderation_flags: any[];
  is_family_visible: boolean;
  is_read: boolean;
  created_at: string;
}

export interface Meeting {
  id: string;
  match_id: string;
  proposed_by: string;
  proposed_to: string;
  meeting_type: 'in_person' | 'video_call';
  proposed_date: string;
  proposed_time: string;
  venue_details: Record<string, any>;
  status: MeetingStatus;
  user_family_approved: boolean;
  target_family_approved: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_user_id?: string;
  reported_chat_id?: string;
  reason: string;
  category: 'inappropriate_content' | 'harassment' | 'fake_profile' | 'spam' | 'other';
  status: ReportStatus;
  admin_notes?: string;
  created_at: string;
  resolved_at?: string;
}

export interface VerificationRequest {
  id: string;
  user_id: string;
  verification_type: 'email' | 'phone' | 'document' | 'selfie' | 'family';
  documents: any[];
  status: VerificationStatus;
  reviewer_id?: string;
  reviewer_notes?: string;
  created_at: string;
  reviewed_at?: string;
}
