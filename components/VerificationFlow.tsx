import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Camera, CheckCircle, Upload, FileText, Video } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

interface VerificationFlowProps {
  onClose: () => void;
}

export default function VerificationFlow({ onClose }: VerificationFlowProps) {
  const { profile, refreshProfile } = useAuth();
  const [step, setStep] = useState<'select' | 'document' | 'selfie' | 'video' | 'complete'>('select');
  const [selectedType, setSelectedType] = useState<string>('');

  const handleSubmitVerification = async (type: string) => {
    if (!profile) return;

    try {
      const { error } = await supabase.from('verification_requests').insert({
        user_id: profile.id,
        verification_type: type,
        status: 'pending',
      });

      if (error) throw error;

      setStep('complete');
    } catch (error) {
      console.error('Error submitting verification:', error);
      Alert.alert('Error', 'Failed to submit verification request');
    }
  };

  const renderSelectStep = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Verify Your Profile</Text>
      <Text style={styles.subtitle}>
        Verified profiles get 3x more matches and build trust in the community
      </Text>

      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => {
            setSelectedType('document');
            setStep('document');
          }}
        >
          <View style={styles.optionIcon}>
            <FileText size={32} color="#059669" />
          </View>
          <Text style={styles.optionTitle}>ID Verification</Text>
          <Text style={styles.optionDescription}>
            Upload a government-issued ID
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Most Popular</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => {
            setSelectedType('selfie');
            setStep('selfie');
          }}
        >
          <View style={styles.optionIcon}>
            <Camera size={32} color="#3b82f6" />
          </View>
          <Text style={styles.optionTitle}>Selfie Verification</Text>
          <Text style={styles.optionDescription}>
            Take a selfie with specific pose
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => {
            setSelectedType('video');
            setStep('video');
          }}
        >
          <View style={styles.optionIcon}>
            <Video size={32} color="#f59e0b" />
          </View>
          <Text style={styles.optionTitle}>Video Verification</Text>
          <Text style={styles.optionDescription}>
            Record a short verification video
          </Text>
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>Premium</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.benefitsContainer}>
        <Text style={styles.benefitsTitle}>Verification Benefits:</Text>
        <View style={styles.benefitItem}>
          <CheckCircle size={18} color="#059669" />
          <Text style={styles.benefitText}>3x more profile views</Text>
        </View>
        <View style={styles.benefitItem}>
          <CheckCircle size={18} color="#059669" />
          <Text style={styles.benefitText}>Priority in search results</Text>
        </View>
        <View style={styles.benefitItem}>
          <CheckCircle size={18} color="#059669" />
          <Text style={styles.benefitText}>Verified badge on profile</Text>
        </View>
        <View style={styles.benefitItem}>
          <CheckCircle size={18} color="#059669" />
          <Text style={styles.benefitText}>Build trust with matches</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
        <Text style={styles.cancelButtonText}>Maybe Later</Text>
      </TouchableOpacity>
    </View>
  );

  const renderDocumentStep = () => (
    <View style={styles.container}>
      <Text style={styles.title}>ID Verification</Text>
      <Text style={styles.subtitle}>
        Upload a clear photo of your government-issued ID
      </Text>

      <View style={styles.guidelinesContainer}>
        <Text style={styles.guidelinesTitle}>Requirements:</Text>
        <Text style={styles.guidelineText}>• Valid government-issued ID</Text>
        <Text style={styles.guidelineText}>• Clear and readable text</Text>
        <Text style={styles.guidelineText}>• All corners visible</Text>
        <Text style={styles.guidelineText}>• Good lighting</Text>
      </View>

      <TouchableOpacity
        style={styles.uploadButton}
        onPress={() => handleSubmitVerification('document')}
      >
        <Upload size={24} color="#ffffff" />
        <Text style={styles.uploadButtonText}>Upload Document</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => setStep('select')}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSelfieStep = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Selfie Verification</Text>
      <Text style={styles.subtitle}>
        Take a selfie holding a paper with today's date
      </Text>

      <View style={styles.guidelinesContainer}>
        <Text style={styles.guidelinesTitle}>Instructions:</Text>
        <Text style={styles.guidelineText}>• Write today's date on paper</Text>
        <Text style={styles.guidelineText}>• Hold paper next to your face</Text>
        <Text style={styles.guidelineText}>• Ensure good lighting</Text>
        <Text style={styles.guidelineText}>• Look at the camera</Text>
      </View>

      <TouchableOpacity
        style={styles.uploadButton}
        onPress={() => handleSubmitVerification('selfie')}
      >
        <Camera size={24} color="#ffffff" />
        <Text style={styles.uploadButtonText}>Take Selfie</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => setStep('select')}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );

  const renderVideoStep = () => (
    <View style={styles.container}>
      <Text style={styles.title}>Video Verification</Text>
      <Text style={styles.subtitle}>
        Record a 10-second video saying the verification code
      </Text>

      <View style={styles.codeContainer}>
        <Text style={styles.codeLabel}>Say this code:</Text>
        <Text style={styles.code}>HM-{Math.floor(100000 + Math.random() * 900000)}</Text>
      </View>

      <View style={styles.guidelinesContainer}>
        <Text style={styles.guidelinesTitle}>Instructions:</Text>
        <Text style={styles.guidelineText}>• Speak clearly</Text>
        <Text style={styles.guidelineText}>• Show your full face</Text>
        <Text style={styles.guidelineText}>• Good lighting required</Text>
        <Text style={styles.guidelineText}>• Keep video under 10 seconds</Text>
      </View>

      <TouchableOpacity
        style={styles.uploadButton}
        onPress={() => handleSubmitVerification('video')}
      >
        <Video size={24} color="#ffffff" />
        <Text style={styles.uploadButtonText}>Record Video</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.backButton} onPress={() => setStep('select')}>
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCompleteStep = () => (
    <View style={styles.container}>
      <View style={styles.successIcon}>
        <CheckCircle size={64} color="#059669" />
      </View>
      <Text style={styles.title}>Verification Submitted!</Text>
      <Text style={styles.subtitle}>
        Your verification request has been submitted. Our team will review it within 24-48 hours.
      </Text>

      <View style={styles.nextStepsContainer}>
        <Text style={styles.nextStepsTitle}>What happens next?</Text>
        <Text style={styles.nextStepText}>1. Our team reviews your submission</Text>
        <Text style={styles.nextStepText}>2. You'll receive a notification</Text>
        <Text style={styles.nextStepText}>3. Verified badge appears on your profile</Text>
      </View>

      <TouchableOpacity style={styles.doneButton} onPress={onClose}>
        <Text style={styles.doneButtonText}>Done</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      {step === 'select' && renderSelectStep()}
      {step === 'document' && renderDocumentStep()}
      {step === 'selfie' && renderSelfieStep()}
      {step === 'video' && renderVideoStep()}
      {step === 'complete' && renderCompleteStep()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 16,
    marginBottom: 24,
  },
  optionCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  optionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 6,
  },
  optionDescription: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#059669',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  premiumBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#f59e0b',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  benefitsContainer: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    color: '#1e293b',
  },
  guidelinesContainer: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  guidelinesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  guidelineText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 6,
    lineHeight: 20,
  },
  codeContainer: {
    backgroundColor: '#f0fdf4',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  codeLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
  },
  code: {
    fontSize: 32,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 2,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  backButton: {
    padding: 16,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  cancelButton: {
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  successIcon: {
    alignItems: 'center',
    marginBottom: 24,
  },
  nextStepsContainer: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  nextStepsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  nextStepText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 8,
    lineHeight: 20,
  },
  doneButton: {
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});
