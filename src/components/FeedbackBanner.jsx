import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function FeedbackBanner({ feedback, onDismiss }) {
  if (!feedback || !feedback.message) {
    return null;
  }

  const isError = feedback.type === 'error';
  const isInfo = feedback.type === 'info';

  return (
    <View
      style={[
        styles.banner,
        isError ? styles.errorBanner : isInfo ? styles.infoBanner : styles.successBanner,
      ]}
      accessibilityRole="alert"
    >
      <Text
        style={[
          styles.message,
          isError ? styles.errorText : isInfo ? styles.infoText : styles.successText,
        ]}
      >
        {feedback.message}
      </Text>
      <Pressable
        onPress={onDismiss}
        style={({ pressed }) => [styles.dismissButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Dismiss message"
      >
        <Text
          style={[
            styles.dismissText,
            isError ? styles.errorText : isInfo ? styles.infoText : styles.successText,
          ]}
        >
          Close
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 10,
  },
  successBanner: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  infoBanner: {
    backgroundColor: '#E0F2FE',
    borderColor: '#7DD3FC',
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  successText: {
    color: '#166534',
  },
  errorText: {
    color: '#991B1B',
  },
  infoText: {
    color: '#075985',
  },
  dismissButton: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  pressed: {
    opacity: 0.6,
  },
});

export default FeedbackBanner;
