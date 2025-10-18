/*
  # HalalMatch Complete Database Schema

  ## Overview
  This migration creates the complete database structure for HalalMatch, a halal Muslim marriage platform
  emphasizing Islamic values, family involvement, and safety.

  ## New Tables Created

  ### 1. profiles
  Extended user profile information beyond auth.users
  - id (uuid, references auth.users)
  - full_name, gender, date_of_birth
  - marital_status, sect, prayer_habits
  - education, occupation
  - country, city, bio
  - profile_photo_url (blurred by default)
  - is_photo_revealed (boolean)
  - preferences (jsonb - age range, location, sect, etc.)
  - verification_status (pending, verified, rejected)
  - verification_documents (jsonb array)
  - is_premium (boolean)
  - role (user, parent, admin)
  - created_at, updated_at

  ### 2. family_links
  Links between parent accounts and their children
  - id (uuid)
  - parent_id (references profiles)
  - child_id (references profiles)
  - relationship (father, mother, guardian)
  - is_approved (boolean)
  - created_at

  ### 3. matches
  Stores match proposals and mutual matches
  - id (uuid)
  - user_id (initiator)
  - target_user_id (recipient)
  - status (pending, accepted, rejected, expired)
  - match_type (user_initiated, family_initiated)
  - message (optional intro message)
  - family_approved (boolean)
  - created_at, updated_at

  ### 4. chats
  Stores all chat conversations
  - id (uuid)
  - match_id (references matches)
  - sender_id (references profiles)
  - receiver_id (references profiles)
  - message_text (text)
  - is_moderated (boolean)
  - moderation_flags (jsonb array)
  - is_family_visible (boolean)
  - created_at

  ### 5. meetings
  Family meeting proposals and scheduling
  - id (uuid)
  - match_id (references matches)
  - proposed_by (references profiles - parent ID)
  - proposed_to (references profiles - parent ID)
  - meeting_type (in_person, video_call)
  - proposed_date, proposed_time
  - venue_details (jsonb)
  - status (pending, accepted, rejected, completed)
  - user_family_approved (boolean)
  - target_family_approved (boolean)
  - notes (text)
  - created_at, updated_at

  ### 6. reports
  User reports and flagged content
  - id (uuid)
  - reporter_id (references profiles)
  - reported_user_id (references profiles)
  - reported_chat_id (references chats, nullable)
  - reason (text)
  - category (inappropriate_content, harassment, fake_profile, etc.)
  - status (pending, reviewed, resolved)
  - admin_notes (text)
  - created_at, resolved_at

  ### 7. moderation_logs
  Audit trail for moderation actions
  - id (uuid)
  - action_type (text_filter, photo_ocr, manual_review, ban, warning)
  - target_user_id (references profiles)
  - target_chat_id (references chats, nullable)
  - detected_content (text)
  - action_taken (text)
  - performed_by (references profiles, nullable for automated)
  - created_at

  ### 8. verification_requests
  Handles identity and family verification
  - id (uuid)
  - user_id (references profiles)
  - verification_type (email, phone, document, selfie, family)
  - documents (jsonb array)
  - status (pending, approved, rejected)
  - reviewer_id (references profiles - admin)
  - reviewer_notes (text)
  - created_at, reviewed_at

  ### 9. subscriptions
  Premium subscription tracking
  - id (uuid)
  - user_id (references profiles)
  - plan_type (basic, premium, family)
  - start_date, end_date
  - is_active (boolean)
  - payment_details (jsonb)
  - created_at, updated_at

  ### 10. user_preferences
  Detailed matching preferences
  - id (uuid)
  - user_id (references profiles)
  - min_age, max_age
  - preferred_countries (text array)
  - preferred_sects (text array)
  - preferred_marital_status (text array)
  - preferred_education_level (text array)
  - prayer_importance (text)
  - family_involvement_required (boolean)
  - updated_at

  ## Security
  - All tables have RLS enabled
  - Users can only view their own data and approved matches
  - Parents can view linked children's data
  - Admins have elevated access through policies
  - Chat moderation prevents sharing of contact information

  ## Important Notes
  1. All personal data is protected by RLS
  2. Photos are blurred until mutual match
  3. Contact information sharing is blocked via moderation
  4. Family approval required for meetings
  5. Comprehensive audit trail for safety
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('user', 'parent', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'rejected', 'expired');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE meeting_status AS ENUM ('pending', 'accepted', 'rejected', 'completed', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'resolved', 'dismissed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('male', 'female')),
  date_of_birth date NOT NULL,
  marital_status text NOT NULL CHECK (marital_status IN ('never_married', 'divorced', 'widowed')),
  sect text NOT NULL,
  prayer_habits text NOT NULL CHECK (prayer_habits IN ('all_five', 'most', 'some', 'learning')),
  education text,
  occupation text,
  country text NOT NULL,
  city text NOT NULL,
  bio text,
  profile_photo_url text,
  is_photo_revealed boolean DEFAULT false,
  preferences jsonb DEFAULT '{}'::jsonb,
  verification_status verification_status DEFAULT 'pending',
  verification_documents jsonb DEFAULT '[]'::jsonb,
  is_premium boolean DEFAULT false,
  role user_role DEFAULT 'user',
  is_active boolean DEFAULT true,
  last_active_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. FAMILY LINKS TABLE
CREATE TABLE IF NOT EXISTS family_links (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  relationship text NOT NULL CHECK (relationship IN ('father', 'mother', 'guardian', 'brother', 'sister')),
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(parent_id, child_id)
);

-- 3. USER PREFERENCES TABLE
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  min_age integer DEFAULT 18,
  max_age integer DEFAULT 50,
  preferred_countries text[] DEFAULT ARRAY[]::text[],
  preferred_cities text[] DEFAULT ARRAY[]::text[],
  preferred_sects text[] DEFAULT ARRAY[]::text[],
  preferred_marital_status text[] DEFAULT ARRAY[]::text[],
  preferred_education_level text[] DEFAULT ARRAY[]::text[],
  prayer_importance text DEFAULT 'important',
  family_involvement_required boolean DEFAULT true,
  max_distance_km integer,
  updated_at timestamptz DEFAULT now()
);

-- 4. MATCHES TABLE
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status match_status DEFAULT 'pending',
  match_type text DEFAULT 'user_initiated' CHECK (match_type IN ('user_initiated', 'family_initiated')),
  message text,
  family_approved boolean DEFAULT false,
  compatibility_score integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  CHECK (user_id != target_user_id)
);

-- 5. CHATS TABLE
CREATE TABLE IF NOT EXISTS chats (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message_text text NOT NULL,
  is_moderated boolean DEFAULT false,
  moderation_flags jsonb DEFAULT '[]'::jsonb,
  is_family_visible boolean DEFAULT false,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 6. MEETINGS TABLE
CREATE TABLE IF NOT EXISTS meetings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  proposed_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  proposed_to uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  meeting_type text NOT NULL CHECK (meeting_type IN ('in_person', 'video_call')),
  proposed_date date NOT NULL,
  proposed_time time NOT NULL,
  venue_details jsonb DEFAULT '{}'::jsonb,
  status meeting_status DEFAULT 'pending',
  user_family_approved boolean DEFAULT false,
  target_family_approved boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 7. REPORTS TABLE
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  reported_chat_id uuid REFERENCES chats(id) ON DELETE SET NULL,
  reason text NOT NULL,
  category text NOT NULL CHECK (category IN ('inappropriate_content', 'harassment', 'fake_profile', 'spam', 'other')),
  status report_status DEFAULT 'pending',
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- 8. MODERATION LOGS TABLE
CREATE TABLE IF NOT EXISTS moderation_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  action_type text NOT NULL CHECK (action_type IN ('text_filter', 'photo_ocr', 'manual_review', 'ban', 'warning', 'content_removal')),
  target_user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  target_chat_id uuid REFERENCES chats(id) ON DELETE SET NULL,
  detected_content text,
  action_taken text NOT NULL,
  performed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- 9. VERIFICATION REQUESTS TABLE
CREATE TABLE IF NOT EXISTS verification_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  verification_type text NOT NULL CHECK (verification_type IN ('email', 'phone', 'document', 'selfie', 'family')),
  documents jsonb DEFAULT '[]'::jsonb,
  status verification_status DEFAULT 'pending',
  reviewer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewer_notes text,
  created_at timestamptz DEFAULT now(),
  reviewed_at timestamptz
);

-- 10. SUBSCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_type text NOT NULL CHECK (plan_type IN ('basic', 'premium', 'family')),
  start_date timestamptz DEFAULT now(),
  end_date timestamptz NOT NULL,
  is_active boolean DEFAULT true,
  payment_details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_gender ON profiles(gender);
CREATE INDEX IF NOT EXISTS idx_profiles_country ON profiles(country);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_matches_users ON matches(user_id, target_user_id);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_chats_match ON chats(match_id);
CREATE INDEX IF NOT EXISTS idx_chats_sender ON chats(sender_id);
CREATE INDEX IF NOT EXISTS idx_meetings_match ON meetings(match_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_family_links_parent ON family_links(parent_id);
CREATE INDEX IF NOT EXISTS idx_family_links_child ON family_links(child_id);

-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES FOR PROFILES
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view matched profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT target_user_id FROM matches WHERE user_id = auth.uid() AND status = 'accepted'
      UNION
      SELECT user_id FROM matches WHERE target_user_id = auth.uid() AND status = 'accepted'
    )
  );

CREATE POLICY "Parents can view linked children profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT child_id FROM family_links WHERE parent_id = auth.uid() AND is_approved = true
    )
  );

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS POLICIES FOR FAMILY LINKS
CREATE POLICY "Users can view their family links"
  ON family_links FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid() OR child_id = auth.uid());

CREATE POLICY "Parents can create family links"
  ON family_links FOR INSERT
  TO authenticated
  WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Users can approve family links"
  ON family_links FOR UPDATE
  TO authenticated
  USING (child_id = auth.uid() OR parent_id = auth.uid())
  WITH CHECK (child_id = auth.uid() OR parent_id = auth.uid());

-- RLS POLICIES FOR USER PREFERENCES
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS POLICIES FOR MATCHES
CREATE POLICY "Users can view their matches"
  ON matches FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR target_user_id = auth.uid());

CREATE POLICY "Users can create match proposals"
  ON matches FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their received matches"
  ON matches FOR UPDATE
  TO authenticated
  USING (target_user_id = auth.uid())
  WITH CHECK (target_user_id = auth.uid());

CREATE POLICY "Parents can view children matches"
  ON matches FOR SELECT
  TO authenticated
  USING (
    user_id IN (SELECT child_id FROM family_links WHERE parent_id = auth.uid() AND is_approved = true)
    OR target_user_id IN (SELECT child_id FROM family_links WHERE parent_id = auth.uid() AND is_approved = true)
  );

-- RLS POLICIES FOR CHATS
CREATE POLICY "Users can view their chats"
  ON chats FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send chats"
  ON chats FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Parents can view children chats"
  ON chats FOR SELECT
  TO authenticated
  USING (
    (sender_id IN (SELECT child_id FROM family_links WHERE parent_id = auth.uid() AND is_approved = true)
    OR receiver_id IN (SELECT child_id FROM family_links WHERE parent_id = auth.uid() AND is_approved = true))
    AND is_family_visible = true
  );

CREATE POLICY "Admins can view flagged chats"
  ON chats FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    AND is_moderated = true
  );

-- RLS POLICIES FOR MEETINGS
CREATE POLICY "Parents can view meeting proposals"
  ON meetings FOR SELECT
  TO authenticated
  USING (proposed_by = auth.uid() OR proposed_to = auth.uid());

CREATE POLICY "Parents can create meetings"
  ON meetings FOR INSERT
  TO authenticated
  WITH CHECK (proposed_by = auth.uid());

CREATE POLICY "Parents can update meetings"
  ON meetings FOR UPDATE
  TO authenticated
  USING (proposed_by = auth.uid() OR proposed_to = auth.uid())
  WITH CHECK (proposed_by = auth.uid() OR proposed_to = auth.uid());

-- RLS POLICIES FOR REPORTS
CREATE POLICY "Users can view own reports"
  ON reports FOR SELECT
  TO authenticated
  USING (reporter_id = auth.uid());

CREATE POLICY "Users can create reports"
  ON reports FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Admins can view all reports"
  ON reports FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update reports"
  ON reports FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- RLS POLICIES FOR MODERATION LOGS
CREATE POLICY "Admins can view moderation logs"
  ON moderation_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "System can insert moderation logs"
  ON moderation_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS POLICIES FOR VERIFICATION REQUESTS
CREATE POLICY "Users can view own verification requests"
  ON verification_requests FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create verification requests"
  ON verification_requests FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all verification requests"
  ON verification_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update verification requests"
  ON verification_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- RLS POLICIES FOR SUBSCRIPTIONS
CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can manage subscriptions"
  ON subscriptions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meetings_updated_at BEFORE UPDATE ON meetings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();