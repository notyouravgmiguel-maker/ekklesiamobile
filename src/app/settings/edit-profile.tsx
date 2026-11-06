import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Camera, Check, Lock } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { useAuthStore } from '../../store/useAuthStore';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function EditProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, updateProfile } = useAuthStore();

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);
  const [dob, setDob] = useState(user.dateOfBirth);
  const [anniversary, setAnniversary] = useState(user.weddingAnniversary || '');
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = () => {
    updateProfile({
      fullName,
      email,
      phone,
      address,
      dateOfBirth: dob,
      weddingAnniversary: anniversary,
    });
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      router.canGoBack() ? router.back() : router.push('/(tabs)');
    }, 900);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.push('/(tabs)')}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Edit Profile</Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtnTop, { backgroundColor: colors.burgundy }]}
        >
          <Check size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {savedToast && (
        <View style={[styles.toastBanner, { backgroundColor: '#E8F5E9' }]}>
          <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>
            ✓ Profile changes saved to local memory!
          </Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          <TouchableOpacity
            style={[styles.cameraBadge, { backgroundColor: colors.burgundy }]}
            onPress={() => {
              // Cycle sample photo
              updateProfile({
                avatarUrl: user.avatarUrl.includes('photo-1534528741775')
                  ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80'
                  : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
              });
            }}
          >
            <Camera size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Read-Only Member Identity Numbers */}
        <View style={[styles.readOnlyCard, { backgroundColor: colors.cardSecondary }]}>
          <View style={styles.readOnlyCol}>
            <View style={styles.roHeader}>
              <Lock size={12} color={colors.textTertiary} />
              <Text style={[styles.roLabel, { color: colors.textTertiary }]}>MEMBER CODE</Text>
            </View>
            <Text style={[styles.roValue, { color: colors.burgundy }]}>{user.memberCode}</Text>
          </View>

          <View style={styles.roDivider} />

          <View style={styles.readOnlyCol}>
            <View style={styles.roHeader}>
              <Lock size={12} color={colors.textTertiary} />
              <Text style={[styles.roLabel, { color: colors.textTertiary }]}>ENVELOPE NO.</Text>
            </View>
            <Text style={[styles.roValue, { color: colors.textPrimary }]}>{user.envelopeNumber}</Text>
          </View>
        </View>

        {/* Editable Fields */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Full Name</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Phone Number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Residential Address</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Date of Birth</Text>
          <TextInput
            value={dob}
            onChangeText={setDob}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Wedding Anniversary</Text>
          <TextInput
            value={anniversary}
            onChangeText={setAnniversary}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.borderSubdued, color: colors.textPrimary }]}
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.burgundy }]}
          onPress={handleSave}
        >
          <Text style={styles.saveBtnText}>Save Profile Updates</Text>
        </TouchableOpacity>

        <BrandFooter style={{ marginTop: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  saveBtnTop: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  toastBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },
  avatarSection: {
    alignSelf: 'center',
    position: 'relative',
    marginVertical: 10,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EAE5DD',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  readOnlyCard: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  readOnlyCol: {
    flex: 1,
    alignItems: 'center',
  },
  roHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  roLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  roValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  roDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#DCD6CE',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 22,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

