import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppDivider, AppIcon, AppText } from '@/components/ui';
import { openPolicyPage, type PolicyKey } from '@/features/auth/utils/policies';
import { colors, radius, spacing } from '@/theme';

export interface SupportMenuModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectPolicy?: (policy: PolicyKey) => void;
}

export function SupportMenuModal({
  visible,
  onClose,
  onSelectPolicy,
}: SupportMenuModalProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      opacity.setValue(0);
      scale.setValue(0.95);
    }
  }, [visible, opacity, scale]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !visible) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const handlePolicyPress = (policy: PolicyKey) => {
    onClose();
    if (onSelectPolicy) {
      onSelectPolicy(policy);
      return;
    }
    void openPolicyPage(policy);
  };

  return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose]);

  const handlePolicyPress = (policy: PolicyKey) => {
    onClose();
    if (onSelectPolicy) {
      onSelectPolicy(policy);
      return;
    }
    void openPolicyPage(policy);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Animated.View
          style={[
            styles.menuCard,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View style={styles.sectionHeader}>
              <AppIcon name="headset-outline" size={18} color="textPrimary" />
              <AppText variant="label" color="textPrimary" style={styles.sectionTitle}>
                Support &amp; Contact
              </AppText>
            </View>

            <Pressable
              accessibilityRole="link"
              onPress={() => Linking.openURL('mailto:tejaspur@sabardairy.coop')}
              style={styles.infoRow}
            >
              <AppIcon name="mail-outline" size={16} color="textSecondary" />
              <AppText variant="caption" color="textSecondary">
                tejaspur@sabardairy.coop
              </AppText>
            </Pressable>

            <Pressable
              accessibilityRole="link"
              onPress={() => Linking.openURL('tel:+912772226051')}
              style={styles.infoRow}
            >
              <AppIcon name="call-outline" size={16} color="textSecondary" />
              <AppText variant="caption" color="textSecondary">
                (02772) 226051 to 61 (Ext. 170 to 178)
              </AppText>
            </Pressable>

            <AppDivider verticalSpacing={spacing.sm} />

            <Pressable
              accessibilityRole="button"
              onPress={() => handlePolicyPress('privacy')}
              style={styles.menuItem}
            >
              <AppIcon name="shield-checkmark-outline" size={17} color="textPrimary" />
              <AppText variant="label" color="textPrimary">
                Privacy Policy
              </AppText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => handlePolicyPress('terms')}
              style={styles.menuItem}
            >
              <AppIcon name="document-text-outline" size={17} color="textPrimary" />
              <AppText variant="label" color="textPrimary">
                Terms &amp; Conditions
              </AppText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => handlePolicyPress('refund')}
              style={styles.menuItem}
            >
              <AppIcon name="refresh-outline" size={17} color="textPrimary" />
              <AppText variant="label" color="textPrimary">
                Refund Policy
              </AppText>
            </Pressable>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 140,
    paddingHorizontal: spacing.lg,
  },
  menuCard: {
    width: 290,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs + 2,
  },
  sectionTitle: {
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs + 2,
    paddingLeft: spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 40,
    paddingVertical: spacing.xs,
  },
});
