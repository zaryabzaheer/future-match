import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MapPin, Briefcase, BookOpen, LogOut, Shield, Users, Settings, Heart, Crown, Star } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import VerificationFlow from '@/components/VerificationFlow';

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [showVerification, setShowVerification] = useState(false);

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  const age = profile.date_of_birth
    ? new Date().getFullYear() - new Date(profile.date_of_birth).getFullYear()
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.profileImageContainer}>
            {profile.profile_photo_url ? (
              <Image source={{ uri: profile.profile_photo_url }} style={styles.profileImage} />
            ) : (
              <View style={[styles.profileImage, styles.profileImagePlaceholder]}>
                <Text style={styles.profileImageText}>{profile.full_name.charAt(0)}</Text>
              </View>
            )}
            {profile.verification_status === 'verified' && (
              <View style={styles.verifiedBadge}>
                <Shield size={16} color="#ffffff" />
              </View>
            )}
          </View>

          <Text style={styles.name}>{profile.full_name}, {age}</Text>

          <View style={styles.locationRow}>
            <MapPin size={16} color="#64748b" />
            <Text style={styles.location}>{profile.city}, {profile.country}</Text>
          </View>

          {profile.is_premium && (
            <View style={styles.premiumBadge}>
              <Crown size={14} color="#f59e0b" />
              <Text style={styles.premiumText}>Premium Member</Text>
            </View>
          )}

          {profile.verification_status === 'pending' && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>Verification Pending</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <View style={styles.infoCard}>
            {profile.occupation && (
              <View style={styles.infoRow}>
                <Briefcase size={18} color="#64748b" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Occupation</Text>
                  <Text style={styles.infoValue}>{profile.occupation}</Text>
                </View>
              </View>
            )}

            {profile.education && (
              <View style={styles.infoRow}>
                <BookOpen size={18} color="#64748b" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Education</Text>
                  <Text style={styles.infoValue}>{profile.education}</Text>
                </View>
              </View>
            )}

            <View style={styles.detailsGrid}>
              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>Sect</Text>
                <Text style={styles.detailValue}>{profile.sect}</Text>
              </View>
              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>Prayer</Text>
                <Text style={styles.detailValue}>
                  {profile.prayer_habits.replace('_', ' ')}
                </Text>
              </View>
              <View style={styles.detailCard}>
                <Text style={styles.detailLabel}>Status</Text>
                <Text style={styles.detailValue}>
                  {profile.marital_status.replace('_', ' ')}
                </Text>
              </View>
            </View>

            {profile.bio && (
              <View style={styles.bioContainer}>
                <Text style={styles.bioLabel}>Bio</Text>
                <Text style={styles.bioText}>{profile.bio}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity style={styles.menuItem}>
              <Settings size={20} color="#475569" />
              <Text style={styles.menuItemText}>Edit Profile</Text>
            </TouchableOpacity>

            {profile.role === 'parent' && (
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/family/dashboard')}
              >
                <Users size={20} color="#475569" />
                <Text style={styles.menuItemText}>Family Portal</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => setShowVerification(true)}
            >
              <Shield size={20} color="#475569" />
              <View style={styles.menuItemContent}>
                <Text style={styles.menuItemText}>Verification</Text>
                {profile.verification_status === 'pending' && (
                  <View style={styles.statusDot} />
                )}
              </View>
            </TouchableOpacity>

            {!profile.is_premium && (
              <TouchableOpacity style={[styles.menuItem, styles.premiumMenuItem]}>
                <Crown size={20} color="#f59e0b" />
                <View style={styles.menuItemContent}>
                  <Text style={[styles.menuItemText, styles.premiumMenuText]}>Upgrade to Premium</Text>
                  <Star size={14} color="#f59e0b" />
                </View>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.menuItem} onPress={handleSignOut}>
              <LogOut size={20} color="#ef4444" />
              <Text style={[styles.menuItemText, styles.menuItemTextDanger]}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>HalalMatch v1.0</Text>
          <Text style={styles.footerSubtext}>Where Faith Meets Family</Text>
        </View>
      </ScrollView>

      <Modal
        visible={showVerification}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowVerification(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <VerificationFlow onClose={() => setShowVerification(false)} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f1f5f9',
  },
  profileImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#94a3b8',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  location: {
    fontSize: 16,
    color: '#64748b',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 20,
  },
  premiumText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f59e0b',
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 20,
  },
  pendingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400e',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '600',
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  detailCard: {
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
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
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
  menuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuItemText: {
    fontSize: 16,
    color: '#475569',
    fontWeight: '600',
    marginLeft: 12,
  },
  menuItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: 12,
  },
  menuItemTextDanger: {
    color: '#ef4444',
  },
  premiumMenuItem: {
    backgroundColor: '#fefce8',
  },
  premiumMenuText: {
    color: '#f59e0b',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#f59e0b',
  },
  footer: {
    alignItems: 'center',
    padding: 32,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 13,
    color: '#cbd5e1',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
});
