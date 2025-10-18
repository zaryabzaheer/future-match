import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, ActivityIndicator, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, X, MapPin, Briefcase, BookOpen, Eye, Star, Sparkles, Info, SlidersHorizontal } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types/database';
import DiscoverFilters, { FilterOptions } from '@/components/DiscoverFilters';

const { width } = Dimensions.get('window');

interface CompatibilityScore {
  total: number;
  factors: {
    prayer: number;
    sect: number;
    location: number;
    education: number;
    age: number;
  };
}

export default function DiscoverScreen() {
  const { profile } = useAuth();
  const [potentialMatches, setPotentialMatches] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [compatibility, setCompatibility] = useState<CompatibilityScore | null>(null);
  const [showCompatibility, setShowCompatibility] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    minAge: 18,
    maxAge: 50,
    country: 'any',
    sect: 'any',
    prayerHabits: 'any',
    maritalStatus: 'any',
    education: 'any',
  });
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (profile) {
      loadPotentialMatches();
    }
  }, [profile, filters]);

  useEffect(() => {
    if (potentialMatches[currentIndex]) {
      calculateCompatibility(potentialMatches[currentIndex]);
    }
  }, [currentIndex, potentialMatches]);

  const calculateCompatibility = (targetProfile: Profile) => {
    if (!profile) return;

    const factors = {
      prayer: 0,
      sect: 0,
      location: 0,
      education: 0,
      age: 0,
    };

    if (profile.prayer_habits === targetProfile.prayer_habits) {
      factors.prayer = 30;
    } else if (profile.prayer_habits === 'all_five' || targetProfile.prayer_habits === 'all_five') {
      factors.prayer = 20;
    } else {
      factors.prayer = 10;
    }

    if (profile.sect === targetProfile.sect) {
      factors.sect = 25;
    } else {
      factors.sect = 10;
    }

    if (profile.country === targetProfile.country) {
      factors.location = 20;
      if (profile.city === targetProfile.city) {
        factors.location = 25;
      }
    } else {
      factors.location = 5;
    }

    if (profile.education && targetProfile.education) {
      factors.education = 10;
    }

    const myAge = new Date().getFullYear() - new Date(profile.date_of_birth).getFullYear();
    const theirAge = new Date().getFullYear() - new Date(targetProfile.date_of_birth).getFullYear();
    const ageDiff = Math.abs(myAge - theirAge);
    if (ageDiff <= 3) {
      factors.age = 10;
    } else if (ageDiff <= 6) {
      factors.age = 7;
    } else {
      factors.age = 3;
    }

    const total = Object.values(factors).reduce((sum, val) => sum + val, 0);
    setCompatibility({ total, factors });
  };

  const loadPotentialMatches = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      const oppositeGender = profile.gender === 'male' ? 'female' : 'male';

      let query = supabase
        .from('profiles')
        .select('*')
        .eq('gender', oppositeGender)
        .eq('is_active', true)
        .eq('verification_status', 'verified')
        .neq('id', profile.id);

      if (filters.country !== 'any') {
        query = query.eq('country', filters.country);
      }

      if (filters.sect !== 'any') {
        query = query.eq('sect', filters.sect);
      }

      if (filters.prayerHabits !== 'any') {
        query = query.eq('prayer_habits', filters.prayerHabits);
      }

      if (filters.maritalStatus !== 'any') {
        query = query.eq('marital_status', filters.maritalStatus);
      }

      const { data, error } = await query.limit(50);

      if (error) throw error;

      const existingMatchIds = await getExistingMatchIds();
      let filtered = data?.filter(p => !existingMatchIds.includes(p.id)) || [];

      filtered = filtered.filter(p => {
        const age = new Date().getFullYear() - new Date(p.date_of_birth).getFullYear();
        return age >= filters.minAge && age <= filters.maxAge;
      });

      if (filters.education !== 'any' && filters.education) {
        filtered = filtered.filter(p => p.education?.toLowerCase().includes(filters.education.toLowerCase()));
      }

      setPotentialMatches(filtered);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const getExistingMatchIds = async () => {
    if (!profile) return [];

    const { data } = await supabase
      .from('matches')
      .select('target_user_id, user_id')
      .or(`user_id.eq.${profile.id},target_user_id.eq.${profile.id}`);

    return data?.map(m => m.user_id === profile.id ? m.target_user_id : m.user_id) || [];
  };

  const handleInterest = async () => {
    const currentProfile = potentialMatches[currentIndex];
    if (!currentProfile || !profile || !compatibility) return;

    try {
      await supabase.from('matches').insert({
        user_id: profile.id,
        target_user_id: currentProfile.id,
        status: 'pending',
        match_type: 'user_initiated',
        compatibility_score: compatibility.total,
      });

      setCurrentIndex(prev => prev + 1);
      setShowCompatibility(false);
    } catch (error) {
      console.error('Error sending interest:', error);
    }
  };

  const handlePass = () => {
    setCurrentIndex(prev => prev + 1);
    setShowCompatibility(false);
  };

  const toggleCompatibility = () => {
    setShowCompatibility(!showCompatibility);
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return '#059669';
    if (score >= 60) return '#10b981';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getCompatibilityLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Low Match';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#059669" />
      </SafeAreaView>
    );
  }

  if (currentIndex >= potentialMatches.length) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No more profiles</Text>
          <Text style={styles.emptyText}>Check back later for new matches</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={loadPotentialMatches}>
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentProfile = potentialMatches[currentIndex];
  const age = currentProfile?.date_of_birth
    ? new Date().getFullYear() - new Date(currentProfile.date_of_birth).getFullYear()
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Discover</Text>
          <Text style={styles.headerSubtitle}>Find your halal match</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(true)}>
            <SlidersHorizontal size={18} color="#059669" />
          </TouchableOpacity>
          {compatibility && (
            <TouchableOpacity style={styles.compatibilityButton} onPress={toggleCompatibility}>
              <Sparkles size={18} color="#ffffff" />
              <Text style={styles.compatibilityButtonText}>{compatibility.total}%</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.imageContainer}>
            {currentProfile.is_photo_revealed ? (
              <Image
                source={{ uri: currentProfile.profile_photo_url || 'https://via.placeholder.com/400' }}
                style={styles.profileImage}
              />
            ) : (
              <View style={[styles.profileImage, styles.blurredImage]}>
                <Eye size={48} color="#94a3b8" />
                <Text style={styles.blurredText}>Photo Hidden</Text>
                <Text style={styles.blurredSubtext}>Will reveal after mutual interest</Text>
              </View>
            )}
            {currentProfile.verification_status === 'verified' && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Verified</Text>
              </View>
            )}
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.name}>{currentProfile.full_name}, {age}</Text>

            <View style={styles.infoRow}>
              <MapPin size={16} color="#64748b" />
              <Text style={styles.infoText}>{currentProfile.city}, {currentProfile.country}</Text>
            </View>

            {currentProfile.occupation && (
              <View style={styles.infoRow}>
                <Briefcase size={16} color="#64748b" />
                <Text style={styles.infoText}>{currentProfile.occupation}</Text>
              </View>
            )}

            {currentProfile.education && (
              <View style={styles.infoRow}>
                <BookOpen size={16} color="#64748b" />
                <Text style={styles.infoText}>{currentProfile.education}</Text>
              </View>
            )}

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Sect</Text>
                <Text style={styles.detailValue}>{currentProfile.sect}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Prayer</Text>
                <Text style={styles.detailValue}>
                  {currentProfile.prayer_habits.replace('_', ' ')}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Status</Text>
                <Text style={styles.detailValue}>
                  {currentProfile.marital_status.replace('_', ' ')}
                </Text>
              </View>
            </View>

            {currentProfile.bio && (
              <View style={styles.bioContainer}>
                <Text style={styles.bioLabel}>About</Text>
                <Text style={styles.bioText}>{currentProfile.bio}</Text>
              </View>
            )}

            {showCompatibility && compatibility && (
              <View style={styles.compatibilityCard}>
                <View style={styles.compatibilityHeader}>
                  <Sparkles size={20} color={getCompatibilityColor(compatibility.total)} />
                  <Text style={styles.compatibilityTitle}>Compatibility Analysis</Text>
                </View>
                <View style={styles.compatibilityScoreContainer}>
                  <Text style={[styles.compatibilityScore, { color: getCompatibilityColor(compatibility.total) }]}>
                    {compatibility.total}%
                  </Text>
                  <Text style={styles.compatibilityLabel}>
                    {getCompatibilityLabel(compatibility.total)}
                  </Text>
                </View>
                <View style={styles.factorsContainer}>
                  <View style={styles.factorRow}>
                    <Text style={styles.factorLabel}>Prayer Habits</Text>
                    <View style={styles.factorBar}>
                      <View style={[styles.factorFill, { width: `${(compatibility.factors.prayer / 30) * 100}%` }]} />
                    </View>
                    <Text style={styles.factorValue}>{compatibility.factors.prayer}/30</Text>
                  </View>
                  <View style={styles.factorRow}>
                    <Text style={styles.factorLabel}>Sect Match</Text>
                    <View style={styles.factorBar}>
                      <View style={[styles.factorFill, { width: `${(compatibility.factors.sect / 25) * 100}%` }]} />
                    </View>
                    <Text style={styles.factorValue}>{compatibility.factors.sect}/25</Text>
                  </View>
                  <View style={styles.factorRow}>
                    <Text style={styles.factorLabel}>Location</Text>
                    <View style={styles.factorBar}>
                      <View style={[styles.factorFill, { width: `${(compatibility.factors.location / 25) * 100}%` }]} />
                    </View>
                    <Text style={styles.factorValue}>{compatibility.factors.location}/25</Text>
                  </View>
                  <View style={styles.factorRow}>
                    <Text style={styles.factorLabel}>Age Range</Text>
                    <View style={styles.factorBar}>
                      <View style={[styles.factorFill, { width: `${(compatibility.factors.age / 10) * 100}%` }]} />
                    </View>
                    <Text style={styles.factorValue}>{compatibility.factors.age}/10</Text>
                  </View>
                  <View style={styles.factorRow}>
                    <Text style={styles.factorLabel}>Education</Text>
                    <View style={styles.factorBar}>
                      <View style={[styles.factorFill, { width: `${(compatibility.factors.education / 10) * 100}%` }]} />
                    </View>
                    <Text style={styles.factorValue}>{compatibility.factors.education}/10</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.passButton} onPress={handlePass}>
          <X size={32} color="#ef4444" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.interestButton} onPress={handleInterest}>
          <Heart size={32} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <DiscoverFilters
        visible={showFilters}
        currentFilters={filters}
        onClose={() => setShowFilters(false)}
        onApply={(newFilters) => {
          setFilters(newFilters);
          setCurrentIndex(0);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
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
  content: {
    flex: 1,
  },
  card: {
    margin: 16,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  imageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: '100%',
    height: width - 32,
    backgroundColor: '#f1f5f9',
  },
  blurredImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurredText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#475569',
    marginTop: 12,
  },
  blurredSubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  verifiedBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  verifiedText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  infoContainer: {
    padding: 20,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 15,
    color: '#64748b',
    marginLeft: 8,
  },
  detailsGrid: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  detailItem: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  bioContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
  },
  bioLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  bioText: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 24,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  passButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ef4444',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  interestButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
  refreshButton: {
    marginTop: 24,
    backgroundColor: '#059669',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  compatibilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  compatibilityButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  compatibilityCard: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  compatibilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  compatibilityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  compatibilityScoreContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },
  compatibilityScore: {
    fontSize: 48,
    fontWeight: '800',
    marginBottom: 4,
  },
  compatibilityLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  factorsContainer: {
    gap: 12,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  factorLabel: {
    fontSize: 13,
    color: '#64748b',
    width: 100,
    fontWeight: '600',
  },
  factorBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  factorFill: {
    height: '100%',
    backgroundColor: '#059669',
    borderRadius: 4,
  },
  factorValue: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '700',
    width: 40,
    textAlign: 'right',
  },
});
