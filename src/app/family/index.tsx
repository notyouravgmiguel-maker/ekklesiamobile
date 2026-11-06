import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Users,
  Plus,
  ShieldCheck,
  QrCode,
  Baby,
  X,
  Check,
} from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { mockFamilyMembers } from '../../mock/cellGroups';
import { FamilyMember } from '../../types';
import { BrandFooter } from '../../components/common/BrandFooter';

export default function FamilyScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [members, setMembers] = useState<FamilyMember[]>(mockFamilyMembers);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<'Child' | 'Spouse' | 'Parent'>('Child');
  const [addedToast, setAddedToast] = useState(false);

  const handleAddMember = () => {
    if (!name.trim()) return;
    const isChild = relation === 'Child';
    const newFam: FamilyMember = {
      id: `fam-${Date.now()}`,
      fullName: name.trim(),
      relationship: relation,
      ageGroup: isChild ? 'Child' : 'Adult',
      avatarUrl: isChild
        ? 'https://images.unsplash.com/photo-1543332164-6e82f355badc?w=400&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
      checkInSecurityCode: isChild ? `CH-${Math.floor(1000 + Math.random() * 9000)}` : undefined,
    };

    setMembers([...members, newFam]);
    setName('');
    setAddedToast(true);
    setTimeout(() => {
      setAddedToast(false);
      setModalVisible(false);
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
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Family Management</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={[styles.backBtn, { backgroundColor: colors.burgundy }]}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Child Safety Tag Information Card */}
        <View style={[styles.safetyCard, { backgroundColor: '#E8F5E9', borderColor: '#C8E6C9' }]}>
          <ShieldCheck size={20} color="#2E7D32" />
          <View style={{ flex: 1 }}>
            <Text style={styles.safetyTitle}>Ekklesia Kids Guardian Protection</Text>
            <Text style={styles.safetySub}>
              Each child has a distinct daily security tag code. Children are strictly released only to matched guardian tags.
            </Text>
          </View>
        </View>

        {/* Family Members List */}
        <View style={styles.listSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Family Circle ({members.length + 1})
          </Text>

          {/* Self Card */}
          <View style={[styles.memberCard, { backgroundColor: colors.card, borderColor: colors.burgundy }]}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80' }}
              style={styles.avatar}
            />
            <View style={styles.info}>
              <Text style={[styles.name, { color: colors.textPrimary }]}>Grace Adeyemi</Text>
              <Text style={[styles.role, { color: colors.burgundy }]}>Primary Account Holder</Text>
              <Text style={[styles.memberId, { color: colors.textSecondary }]}>EKK-20418</Text>
            </View>
          </View>

          {/* Dependent / Family Members */}
          {members.map((m) => (
            <View
              key={m.id}
              style={[styles.memberCard, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
            >
              <Image source={{ uri: m.avatarUrl }} style={styles.avatar} />
              <View style={styles.info}>
                <Text style={[styles.name, { color: colors.textPrimary }]}>{m.fullName}</Text>
                <Text style={[styles.relationText, { color: colors.textSecondary }]}>
                  {m.relationship} • {m.ageGroup}
                </Text>

                {m.checkInSecurityCode && (
                  <View style={[styles.secCodeBox, { backgroundColor: colors.goldLight }]}>
                    <Text style={[styles.secCodeText, { color: colors.goldDark }]}>
                      Child Security Tag: {m.checkInSecurityCode}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.card, borderColor: colors.borderSubdued }]}
          onPress={() => setModalVisible(true)}
        >
          <Plus size={18} color={colors.burgundy} />
          <Text style={[styles.addBtnText, { color: colors.burgundy }]}>Add Family Member</Text>
        </TouchableOpacity>

        <BrandFooter style={{ marginTop: 12 }} />
      </ScrollView>

      {/* Add Member Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Add Family Member</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full Name (e.g. Joy Adeyemi)"
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.input,
                { color: colors.textPrimary, borderColor: colors.borderSubdued, backgroundColor: colors.background },
              ]}
            />

            <View style={styles.relationRow}>
              {(['Child', 'Spouse', 'Parent'] as const).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.relationPill,
                    {
                      backgroundColor: relation === r ? colors.burgundy : colors.card,
                      borderColor: relation === r ? colors.burgundy : colors.borderSubdued,
                    },
                  ]}
                  onPress={() => setRelation(r)}
                >
                  <Text
                    style={[
                      styles.relationPillText,
                      { color: relation === r ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.burgundy }]}
              onPress={handleAddMember}
            >
              {addedToast ? (
                <Text style={styles.submitBtnText}>✓ Added to Family!</Text>
              ) : (
                <Text style={styles.submitBtnText}>Save Family Member</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 18,
  },
  safetyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  safetyTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2E7D32',
    letterSpacing: 0.2,
  },
  safetySub: {
    fontSize: 12,
    color: '#33691E',
    marginTop: 2,
    lineHeight: 16,
  },
  listSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EAE5DD',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  role: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  memberId: {
    fontSize: 11,
    marginTop: 2,
  },
  relationText: {
    fontSize: 12,
    marginTop: 2,
  },
  secCodeBox: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  secCodeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  input: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  relationRow: {
    flexDirection: 'row',
    gap: 10,
  },
  relationPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  relationPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitBtn: {
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 6,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

