# HalalMatch - Where Faith Meets Family 💚

The most advanced Islamic marriage platform, surpassing Muzmatch with cutting-edge features for serious Muslims seeking halal marriages.

## 🌟 Why HalalMatch is Better Than Muzmatch

### ✨ Advanced Features
- **🎯 AI-Powered Compatibility Scoring** (5 Islamic factors with detailed breakdown)
- **💬 23+ Islamic Icebreaker Questions** (Thoughtful conversation starters)
- **👨‍👩‍👧 Complete Family Guardian Portal** (Full oversight and meeting coordination)
- **✅ Triple Verification System** (ID, Selfie, and Video options)
- **🔍 Advanced Search Filters** (7+ comprehensive filters)
- **🛡️ Smart Real-Time Moderation** (Automatic contact info blocking)
- **📊 Transparent Compatibility Analysis** (See exactly why you match)

### Core Functionality

- **Halal-First Design**: Every feature is designed with Islamic values in mind
- **Family Involvement**: Dedicated parent portal for guardians to participate in the matchmaking process
- **In-App Communication**: All messaging happens within the app to prevent misuse
- **Content Moderation**: Automatic blocking of phone numbers, emails, and social media handles
- **Photo Privacy**: Profile photos are blurred until mutual interest is established
- **Verification System**: Multi-level verification (ID, Selfie, Video) for trust and safety

### User Features

- **Profile Creation**: Comprehensive Islamic profile including sect, prayer habits, education, and occupation
- **Smart Discovery**: Swipe-style matching with AI compatibility scoring
- **Advanced Filters**: 7+ filters including age, location, sect, prayer habits, education, and marital status
- **Compatibility Analysis**: Real-time scoring based on 5 Islamic factors (Prayer: 30pts, Sect: 25pts, Location: 25pts, Age: 10pts, Education: 10pts)
- **Match Management**: Track pending requests and mutual matches with detailed insights
- **Secure Messaging**: Real-time chat with built-in moderation and Islamic icebreakers
- **Meeting Scheduler**: Coordinate halal meetings between families with approval workflow
- **Verification Badge**: Multiple verification options (ID, Selfie, Video) for trust

### Parent Portal

- **Family Dashboard**: Monitor linked children's profiles and matches
- **Match Approval**: Review and approve/reject match requests
- **Parent-to-Parent Chat**: Connect with other families directly
- **Meeting Coordination**: Schedule and manage family meetings

### Safety & Moderation

- **Automatic Content Filtering**: Blocks contact information sharing
- **Report System**: Users can report inappropriate behavior
- **Moderation Logs**: Comprehensive audit trail for safety
- **Family Verification**: Optional document verification for added trust

## 🏗️ Tech Stack

### Frontend
- **Framework**: React Native with Expo SDK 54
- **Navigation**: Expo Router (file-based routing)
- **Styling**: StyleSheet API with custom design system
- **Icons**: Lucide React Native
- **State Management**: React Context API
- **Real-time**: Supabase Realtime subscriptions

### Backend
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth (email/password)
- **Storage**: Cloudinary (for photo uploads)
- **Real-time**: Supabase Realtime channels

## 📦 Database Schema

### Core Tables

1. **profiles** - Extended user information beyond auth
2. **family_links** - Connections between parents and children
3. **user_preferences** - Detailed matching preferences
4. **matches** - Match proposals and mutual matches
5. **chats** - All conversation messages
6. **meetings** - Family meeting proposals
7. **reports** - User reports and flagged content
8. **moderation_logs** - Audit trail for moderation actions
9. **verification_requests** - Identity and family verification
10. **subscriptions** - Premium membership tracking

All tables have Row Level Security (RLS) enabled to protect user data.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI
- Supabase account

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up environment variables in `.env`:
```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start the development server:
```bash
npm run dev
```

5. Run on your device:
- iOS: Press `i` in terminal or scan QR with Camera app
- Android: Press `a` in terminal or scan QR with Expo Go app
- Web: Press `w` in terminal

## 📱 App Structure

```
app/
├── (tabs)/              # Main tab navigation
│   ├── index.tsx        # Discover/Match screen
│   ├── matches.tsx      # Matches list
│   ├── chats.tsx        # Conversations list
│   └── profile.tsx      # User profile
├── auth/                # Authentication screens
│   ├── login.tsx
│   └── register.tsx
├── chat/
│   └── [id].tsx         # Individual chat screen
├── family/              # Parent portal
│   └── dashboard.tsx    # Family dashboard
└── _layout.tsx          # Root layout with auth provider
```

## 🔒 Security Features

### Content Moderation
- Automatic detection and blocking of:
  - Phone numbers
  - Email addresses
  - Social media handles
  - External links
  - Inappropriate content

### Row Level Security (RLS)
- Users can only view their own data and approved matches
- Parents can view linked children's data
- Admins have elevated access through policies
- All database operations are secured

### Authentication
- JWT-based authentication via Supabase
- Secure password storage
- Session management with auto-refresh
- Role-based access control (user, parent, admin)

## 🎨 Design System

### Colors
- **Primary**: Emerald Green (#059669) - Represents growth and peace
- **Secondary**: Light Green shades
- **Neutral**: Slate grays for text and backgrounds
- **Accent**: Gold for premium features
- **Error**: Red for warnings and rejections

### Typography
- System fonts for optimal performance
- Clear hierarchy with 3 weight variations
- Line spacing: 150% for body, 120% for headings

### Components
- Rounded corners (12-24px)
- Subtle shadows for depth
- Card-based layout
- Consistent 8px spacing system

## 🔄 Real-time Features

- **Live Chat**: Messages appear instantly using Supabase Realtime
- **Match Notifications**: Real-time updates when someone shows interest
- **Meeting Updates**: Instant notifications for meeting proposals

## 📊 Data Privacy

- Profile photos blurred until mutual match
- No contact information sharing allowed
- All chats monitored for safety
- Optional family verification
- Data encrypted in transit and at rest

## 🛠️ Development

### Type Checking
```bash
npm run typecheck
```

### Building
```bash
npm run build:web
```

## ✅ Implemented Premium Features

- ✅ AI compatibility scoring with 5 Islamic factors
- ✅ Advanced search filters (7+ criteria)
- ✅ Video/Selfie/ID verification system
- ✅ Islamic icebreaker questions (23+)
- ✅ Family Guardian Portal with full dashboard
- ✅ Smart content moderation
- ✅ Premium subscription tiers

## 🔮 Future Enhancements (Phase 2)

- [ ] Video calling for chaperoned meetings
- [ ] Quranic quote of the day
- [ ] Islamic event reminders (Ramadan, Eid)
- [ ] In-app scholar Q&A
- [ ] Push notifications
- [ ] Multi-language support (Arabic, Urdu, etc.)
- [ ] AI-powered match suggestions
- [ ] Marriage counseling resources
- [ ] Pre-marriage courses

## 📝 Core Principles

1. **Family First**: Always involve families in the process
2. **Safety First**: Prevent misuse through moderation
3. **Privacy Focused**: Protect user information
4. **Islamic Values**: Maintain halal standards throughout
5. **Trust & Verification**: Build confidence through verification

## 🙏 Islamic Guidelines Followed

- No inappropriate content or imagery
- Family involvement encouraged
- Modesty in communication
- Verification system for trust
- Meeting coordination with family approval
- No casual dating features
- Focus on marriage (nikah) intention

## 📄 License

Private - All Rights Reserved

## 👥 Support

For support and questions, contact the development team.

---

**HalalMatch** - Where Faith Meets Family 💚
