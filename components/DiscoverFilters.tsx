import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, SlidersHorizontal, MapPin, BookOpen, Heart, Users } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';

export interface FilterOptions {
  minAge: number;
  maxAge: number;
  country: string;
  sect: string;
  prayerHabits: string;
  maritalStatus: string;
  education: string;
}

interface DiscoverFiltersProps {
  visible: boolean;
  currentFilters: FilterOptions;
  onClose: () => void;
  onApply: (filters: FilterOptions) => void;
}

export default function DiscoverFilters({ visible, currentFilters, onClose, onApply }: DiscoverFiltersProps) {
  const [filters, setFilters] = useState<FilterOptions>(currentFilters);

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    const defaultFilters: FilterOptions = {
      minAge: 18,
      maxAge: 50,
      country: 'any',
      sect: 'any',
      prayerHabits: 'any',
      maritalStatus: 'any',
      education: 'any',
    };
    setFilters(defaultFilters);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <X size={24} color="#1e293b" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Filter Matches</Text>
          <TouchableOpacity onPress={handleReset}>
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Users size={20} color="#059669" />
              <Text style={styles.sectionTitle}>Age Range</Text>
            </View>
            <View style={styles.ageContainer}>
              <View style={styles.ageInput}>
                <Text style={styles.ageLabel}>Min Age</Text>
                <Picker
                  selectedValue={filters.minAge}
                  onValueChange={(value) => setFilters({ ...filters, minAge: value })}
                  style={styles.picker}
                >
                  {Array.from({ length: 33 }, (_, i) => i + 18).map((age) => (
                    <Picker.Item key={age} label={age.toString()} value={age} />
                  ))}
                </Picker>
              </View>
              <View style={styles.ageInput}>
                <Text style={styles.ageLabel}>Max Age</Text>
                <Picker
                  selectedValue={filters.maxAge}
                  onValueChange={(value) => setFilters({ ...filters, maxAge: value })}
                  style={styles.picker}
                >
                  {Array.from({ length: 33 }, (_, i) => i + 18).map((age) => (
                    <Picker.Item key={age} label={age.toString()} value={age} />
                  ))}
                </Picker>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MapPin size={20} color="#3b82f6" />
              <Text style={styles.sectionTitle}>Location</Text>
            </View>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filters.country}
                onValueChange={(value) => setFilters({ ...filters, country: value })}
                style={styles.picker}
              >
                <Picker.Item label="Any Country" value="any" />
                <Picker.Item label="United States" value="United States" />
                <Picker.Item label="United Kingdom" value="United Kingdom" />
                <Picker.Item label="Canada" value="Canada" />
                <Picker.Item label="Pakistan" value="Pakistan" />
                <Picker.Item label="India" value="India" />
                <Picker.Item label="Bangladesh" value="Bangladesh" />
                <Picker.Item label="Saudi Arabia" value="Saudi Arabia" />
                <Picker.Item label="United Arab Emirates" value="UAE" />
                <Picker.Item label="Malaysia" value="Malaysia" />
                <Picker.Item label="Indonesia" value="Indonesia" />
                <Picker.Item label="Turkey" value="Turkey" />
                <Picker.Item label="Egypt" value="Egypt" />
              </Picker>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Heart size={20} color="#f59e0b" />
              <Text style={styles.sectionTitle}>Religious Practice</Text>
            </View>
            <View style={styles.pickerContainer}>
              <Text style={styles.filterLabel}>Sect</Text>
              <Picker
                selectedValue={filters.sect}
                onValueChange={(value) => setFilters({ ...filters, sect: value })}
                style={styles.picker}
              >
                <Picker.Item label="Any Sect" value="any" />
                <Picker.Item label="Sunni" value="Sunni" />
                <Picker.Item label="Shia" value="Shia" />
                <Picker.Item label="Just Muslim" value="Just Muslim" />
              </Picker>
            </View>
            <View style={styles.pickerContainer}>
              <Text style={styles.filterLabel}>Prayer Habits</Text>
              <Picker
                selectedValue={filters.prayerHabits}
                onValueChange={(value) => setFilters({ ...filters, prayerHabits: value })}
                style={styles.picker}
              >
                <Picker.Item label="Any Level" value="any" />
                <Picker.Item label="All Five Prayers" value="all_five" />
                <Picker.Item label="Most Prayers" value="most" />
                <Picker.Item label="Some Prayers" value="some" />
                <Picker.Item label="Learning" value="learning" />
              </Picker>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Users size={20} color="#8b5cf6" />
              <Text style={styles.sectionTitle}>Background</Text>
            </View>
            <View style={styles.pickerContainer}>
              <Text style={styles.filterLabel}>Marital Status</Text>
              <Picker
                selectedValue={filters.maritalStatus}
                onValueChange={(value) => setFilters({ ...filters, maritalStatus: value })}
                style={styles.picker}
              >
                <Picker.Item label="Any Status" value="any" />
                <Picker.Item label="Never Married" value="never_married" />
                <Picker.Item label="Divorced" value="divorced" />
                <Picker.Item label="Widowed" value="widowed" />
              </Picker>
            </View>
            <View style={styles.pickerContainer}>
              <Text style={styles.filterLabel}>Education</Text>
              <Picker
                selectedValue={filters.education}
                onValueChange={(value) => setFilters({ ...filters, education: value })}
                style={styles.picker}
              >
                <Picker.Item label="Any Education" value="any" />
                <Picker.Item label="High School" value="high_school" />
                <Picker.Item label="Bachelor's Degree" value="bachelors" />
                <Picker.Item label="Master's Degree" value="masters" />
                <Picker.Item label="Doctorate" value="doctorate" />
              </Picker>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  resetText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  ageContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  ageInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  ageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  picker: {
    width: '100%',
  },
  footer: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  applyButton: {
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});
