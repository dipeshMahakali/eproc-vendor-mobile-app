import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppIcon, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

import type { WizardStepNumber } from '../schemas/vendor-profile.schema';

export interface StepMeta {
  step: WizardStepNumber;
  label: string;
}

const ALL_STEPS: StepMeta[] = [
  { step: 1, label: 'Organization' },
  { step: 2, label: 'Key Person' },
  { step: 3, label: 'Banking' },
  { step: 4, label: 'Documents' },
  { step: 5, label: 'Payment' },
];

export interface WizardStepperProps {
  currentStep: WizardStepNumber;
  hidePaymentStep: boolean;
  errorSteps?: Set<WizardStepNumber>;
  onSelectStep: (step: WizardStepNumber) => void;
}

export function WizardStepper({
  currentStep,
  hidePaymentStep,
  errorSteps,
  onSelectStep,
}: WizardStepperProps) {
  const steps = hidePaymentStep ? ALL_STEPS.slice(0, 4) : ALL_STEPS;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {steps.map((item, idx) => {
        const isActive = item.step === currentStep;
        const isCompleted = item.step < currentStep;
        const hasError = errorSteps?.has(item.step);

        return (
          <React.Fragment key={item.step}>
            <Pressable
              onPress={() => onSelectStep(item.step)}
              style={styles.stepItem}
            >
              <View
                style={[
                  styles.circle,
                  isActive && styles.circleActive,
                  isCompleted && !hasError && styles.circleCompleted,
                  hasError && styles.circleError,
                ]}
              >
                {isCompleted && !hasError ? (
                  <AppIcon name="checkmark" size={14} color="textInverse" />
                ) : (
                  <AppText
                    variant="caption"
                    color={
                      isActive || hasError ? 'textInverse' : 'textSecondary'
                    }
                    style={styles.circleText}
                  >
                    {item.step}
                  </AppText>
                )}
              </View>
              <AppText
                variant="caption"
                color={
                  hasError
                    ? 'error'
                    : isActive
                      ? 'primary'
                      : isCompleted
                        ? 'textPrimary'
                        : 'textMuted'
                }
                style={[styles.stepLabel, isActive && styles.stepLabelActive]}
                numberOfLines={1}
              >
                {item.label}
              </AppText>
            </Pressable>

            {idx < steps.length - 1 ? (
              <View
                style={[
                  styles.connector,
                  isCompleted && styles.connectorCompleted,
                ]}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  stepItem: {
    alignItems: 'center',
    minWidth: 68,
    gap: spacing.xs,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  circleCompleted: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  circleError: {
    borderColor: colors.error,
    backgroundColor: colors.error,
  },
  circleText: {
    fontWeight: '700',
  },
  stepLabel: {
    fontSize: 11,
  },
  stepLabelActive: {
    fontWeight: '700',
  },
  connector: {
    width: 20,
    height: 2,
    backgroundColor: colors.borderSubtle,
    marginBottom: spacing.md,
  },
  connectorCompleted: {
    backgroundColor: colors.success,
  },
});
