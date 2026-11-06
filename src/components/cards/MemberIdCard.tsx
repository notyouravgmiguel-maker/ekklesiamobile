import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Cross, Church } from 'lucide-react-native';

interface MemberIdCardProps {
  name: string;
  memberCode: string;
  qrValue?: string;
  campusName?: string;
}

export const MemberIdCard: React.FC<MemberIdCardProps> = ({
  name,
  memberCode,
  qrValue = 'EKKLESIA-MEMBER-20418',
  campusName = 'Ekklesia Lagos',
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.leftColumn}>
        <View>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          <Text style={styles.memberCode}>Member {memberCode}</Text>
        </View>

        <View style={styles.churchBrandRow}>
          <Cross size={18} color="#E5B25D" strokeWidth={2.5} />
          <Text style={styles.churchBrandText}>Ekklesia</Text>
        </View>
      </View>

      <View style={styles.qrContainer}>
        <QRCode
          value={qrValue}
          size={84}
          color="#6A1324"
          backgroundColor="#FFFFFF"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#6A1324',
    borderRadius: 22,
    paddingHorizontal: 22,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#6A1324',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
  leftColumn: {
    flex: 1,
    justifyContent: 'space-between',
    height: 96,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  memberCode: {
    fontSize: 13,
    color: '#E8C59A',
    fontWeight: '500',
    marginTop: 4,
  },
  churchBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  churchBrandText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
});

