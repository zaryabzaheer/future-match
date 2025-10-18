import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Users, Calendar, MessageSquare, UserPlus } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Profile, FamilyLink } from '@/types/database';

interface LinkedChild extends FamilyLink {
  child_profile?: Profile;
}

export default function FamilyDashboard() {
  const { profile } = useAuth();
  const router = useRouter();
  const [linkedChildren, setLinkedChildren] = useState<LinkedChild[]>([]);
  const [pendingRequests, setPendingRequests] = useState<number>(0);
  const [upcomingMeetings, setUpcomingMeetings] = useState<number>(0);

  useEffect(() => {
    if (profile?.role === 'parent') {
      loadFamilyData();
    }
  }, [profile]);

  const loadFamilyData = async () => {
    if (!profile) return;

    try {
      const { data: links } = await supabase
        .from('family_links')
        .select('*')
        .eq('parent_id', profile.id)
        .eq('is_approved', true);

      if (links) {
        const linksWithProfiles = await Promise.all(
          links.map(async (link) => {
            const { data: childProfile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', link.child_id)
              .maybeSingle();
            return { ...link, child_profile: childProfile };
          })
        );
        setLinkedChildren(linksWithProfiles);
      }

      const { count: meetingsCount } = await supabase
        .from('meetings')
        .select('*', { count: 'exact', head: true })
        .or(`proposed_by.eq.${profile.id},proposed_to.eq.${profile.id}`)
        .eq('status', 'pending');

      setUpcomingMeetings(meetingsCount || 0);

      const childIds = links?.map(l => l.child_id) || [];
      if (childIds.length > 0) {
        const { count: requestsCount } = await supabase
          .from('matches')
          .select('*', { count: 'exact', head: true })
          .in('target_user_id', childIds)
          .eq('status', 'pending');

        setPendingRequests(requestsCount || 0);
      }
    } catch (error) {
      console.error('Error loading family data:', error);
    }
  };

  if (profile?.role !== 'parent') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Parent access only</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Family Portal</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Users size={28} color="#059669" />
            <Text style={styles.statValue}>{linkedChildren.length}</Text>
            <Text style={styles.statLabel}>Children</Text>
          </View>

          <View style={styles.statCard}>
            <MessageSquare size={28} color="#3b82f6" />
            <Text style={styles.statValue}>{pendingRequests}</Text>
            <Text style={styles.statLabel}>Requests</Text>
          </View>

          <View style={styles.statCard}>
            <Calendar size={28} color="#f59e0b" />
            <Text style={styles.statValue}>{upcomingMeetings}</Text>
            <Text style={styles.statLabel}>Meetings</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Linked Children</Text>
            <TouchableOpacity style={styles.addButton}>
              <UserPlus size={20} color="#059669" />
            </TouchableOpacity>
          </View>

          {linkedChildren.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No linked children yet</Text>
            </View>
          ) : (
            linkedChildren.map((link) => {
              const child = link.child_profile;
              if (!child) return null;

              return (
                <TouchableOpacity
                  key={link.id}
                  style={styles.childCard}
                  onPress={() => router.push(`/family/child/${child.id}`)}
                >
                  <View style={styles.childImageContainer}>
                    {child.profile_photo_url ? (
                      <Image source={{ uri: child.profile_photo_url }} style={styles.childImage} />
                    ) : (
                      <View style={[styles.childImage, styles.childImagePlaceholder]}>
                        <Text style={styles.childImageText}>{child.full_name.charAt(0)}</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.childInfo}>
                    <Text style={styles.childName}>{child.full_name}</Text>
                    <Text style={styles.childRelation}>{link.relationship}</Text>
                    <Text style={styles.childDetails}>
                      {child.city} • {child.sect}
                    </Text>
                  </View>

                  <View style={styles.childStats}>
                    <View style={styles.childStat}>
                      <Text style={styles.childStatValue}>5</Text>
                      <Text style={styles.childStatLabel}>Matches</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <TouchableOpacity style={styles.actionCard}>
            <View style={styles.actionIcon}>
              <MessageSquare size={24} color="#059669" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Review Match Requests</Text>
              <Text style={styles.actionSubtitle}>{pendingRequests} pending requests</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={styles.actionIcon}>
              <Calendar size={24} color="#059669" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Schedule Meeting</Text>
              <Text style={styles.actionSubtitle}>Arrange family meetings</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={styles.actionIcon}>
              <Users size={24} color="#059669" />
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Connect with Parents</Text>
              <Text style={styles.actionSubtitle}>Chat with other families</Text>
            </View>
          </TouchableOpacity>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  headerRight: {
    width: 32,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
    fontWeight: '600',
  },
  section: {
    padding: 16,
    paddingTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  childCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  childImageContainer: {
    marginRight: 12,
  },
  childImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f1f5f9',
  },
  childImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  childImageText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#94a3b8',
  },
  childInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  childName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 2,
  },
  childRelation: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 2,
  },
  childDetails: {
    fontSize: 13,
    color: '#94a3b8',
  },
  childStats: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  childStat: {
    alignItems: 'center',
  },
  childStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  childStatLabel: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  actionCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#94a3b8',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#ef4444',
    fontWeight: '600',
  },
});
