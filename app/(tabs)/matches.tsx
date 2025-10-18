import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check, X, Clock, Users as UsersIcon } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Match, Profile } from '@/types/database';

interface MatchWithProfile extends Match {
  profile?: Profile;
}

export default function MatchesScreen() {
  const { profile } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [pendingMatches, setPendingMatches] = useState<MatchWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'mutual' | 'pending'>('mutual');

  useEffect(() => {
    if (profile) {
      loadMatches();
    }
  }, [profile]);

  const loadMatches = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      const { data: matchData, error } = await supabase
        .from('matches')
        .select('*')
        .or(`user_id.eq.${profile.id},target_user_id.eq.${profile.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mutual = matchData?.filter(m => m.status === 'accepted') || [];
      const pending = matchData?.filter(m =>
        m.status === 'pending' && m.target_user_id === profile.id
      ) || [];

      const mutualWithProfiles = await Promise.all(
        mutual.map(async (match) => {
          const otherUserId = match.user_id === profile.id ? match.target_user_id : match.user_id;
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', otherUserId)
            .maybeSingle();
          return { ...match, profile: profileData };
        })
      );

      const pendingWithProfiles = await Promise.all(
        pending.map(async (match) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', match.user_id)
            .maybeSingle();
          return { ...match, profile: profileData };
        })
      );

      setMatches(mutualWithProfiles);
      setPendingMatches(pendingWithProfiles);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptMatch = async (matchId: string) => {
    try {
      await supabase
        .from('matches')
        .update({ status: 'accepted' })
        .eq('id', matchId);

      loadMatches();
    } catch (error) {
      console.error('Error accepting match:', error);
    }
  };

  const handleRejectMatch = async (matchId: string) => {
    try {
      await supabase
        .from('matches')
        .update({ status: 'rejected' })
        .eq('id', matchId);

      loadMatches();
    } catch (error) {
      console.error('Error rejecting match:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#059669" />
      </SafeAreaView>
    );
  }

  const displayMatches = selectedTab === 'mutual' ? matches : pendingMatches;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matches</Text>
        <Text style={styles.headerSubtitle}>
          {matches.length} mutual • {pendingMatches.length} pending
        </Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'mutual' && styles.tabActive]}
          onPress={() => setSelectedTab('mutual')}
        >
          <Text style={[styles.tabText, selectedTab === 'mutual' && styles.tabTextActive]}>
            Mutual ({matches.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'pending' && styles.tabActive]}
          onPress={() => setSelectedTab('pending')}
        >
          <Text style={[styles.tabText, selectedTab === 'pending' && styles.tabTextActive]}>
            Pending ({pendingMatches.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {displayMatches.length === 0 ? (
          <View style={styles.emptyContainer}>
            <UsersIcon size={64} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>
              {selectedTab === 'mutual' ? 'No mutual matches yet' : 'No pending requests'}
            </Text>
            <Text style={styles.emptyText}>
              {selectedTab === 'mutual'
                ? 'Start discovering profiles to find your match'
                : 'Check back later for new interest'}
            </Text>
          </View>
        ) : (
          displayMatches.map((match) => {
            const matchProfile = match.profile;
            if (!matchProfile) return null;

            const age = matchProfile.date_of_birth
              ? new Date().getFullYear() - new Date(matchProfile.date_of_birth).getFullYear()
              : 0;

            return (
              <View key={match.id} style={styles.matchCard}>
                <View style={styles.matchHeader}>
                  <View style={styles.matchImageContainer}>
                    {matchProfile.is_photo_revealed || match.status === 'accepted' ? (
                      <Image
                        source={{ uri: matchProfile.profile_photo_url || 'https://via.placeholder.com/80' }}
                        style={styles.matchImage}
                      />
                    ) : (
                      <View style={[styles.matchImage, styles.blurredMatchImage]}>
                        <Text style={styles.blurredInitial}>
                          {matchProfile.full_name.charAt(0)}
                        </Text>
                      </View>
                    )}
                    {matchProfile.verification_status === 'verified' && (
                      <View style={styles.verifiedDot} />
                    )}
                  </View>

                  <View style={styles.matchInfo}>
                    <Text style={styles.matchName}>{matchProfile.full_name}, {age}</Text>
                    <Text style={styles.matchLocation}>
                      {matchProfile.city}, {matchProfile.country}
                    </Text>
                    <Text style={styles.matchDetails}>
                      {matchProfile.sect} • {matchProfile.prayer_habits.replace('_', ' ')}
                    </Text>
                  </View>
                </View>

                {selectedTab === 'pending' ? (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.rejectButton}
                      onPress={() => handleRejectMatch(match.id)}
                    >
                      <X size={20} color="#ef4444" />
                      <Text style={styles.rejectButtonText}>Decline</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.acceptButton}
                      onPress={() => handleAcceptMatch(match.id)}
                    >
                      <Check size={20} color="#ffffff" />
                      <Text style={styles.acceptButtonText}>Accept</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.chatButton}
                    onPress={() => router.push(`/chat/${match.id}`)}
                  >
                    <Text style={styles.chatButtonText}>Start Chat</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#059669',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#059669',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#059669',
  },
  content: {
    flex: 1,
  },
  matchCard: {
    backgroundColor: '#ffffff',
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  matchHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  matchImageContainer: {
    position: 'relative',
  },
  matchImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
  },
  blurredMatchImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurredInitial: {
    fontSize: 32,
    fontWeight: '700',
    color: '#94a3b8',
  },
  verifiedDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#059669',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  matchInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  matchName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  matchLocation: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2,
  },
  matchDetails: {
    fontSize: 13,
    color: '#94a3b8',
    textTransform: 'capitalize',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fee2e2',
    gap: 6,
  },
  rejectButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ef4444',
  },
  acceptButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#059669',
    gap: 6,
  },
  acceptButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  chatButton: {
    backgroundColor: '#f1f5f9',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  chatButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#059669',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 48,
    marginTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
  },
});
