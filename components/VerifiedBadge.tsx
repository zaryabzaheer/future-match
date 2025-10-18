import { View, Text, StyleSheet } from 'react-native';
import { Shield } from 'lucide-react-native';

interface VerifiedBadgeProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export function VerifiedBadge({ size = 'medium', showText = true }: VerifiedBadgeProps) {
  const iconSize = size === 'small' ? 12 : size === 'medium' ? 16 : 20;
  const containerStyle = size === 'small' ? styles.containerSmall : size === 'medium' ? styles.containerMedium : styles.containerLarge;

  return (
    <View style={[styles.container, containerStyle]}>
      <Shield size={iconSize} color="#ffffff" />
      {showText && <Text style={styles.text}>Verified</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    borderRadius: 16,
    gap: 4,
  },
  containerSmall: {
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  containerMedium: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  containerLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  text: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
