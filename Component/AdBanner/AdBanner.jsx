/* eslint-disable no-alert */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

export default function AdBanner({ visible, onClose, onWatchAd, onGoAdFree, title, text, btnText }) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Dark overlay */}
      <View style={styles.overlay}>
        {/* Card */}
        <LinearGradient
          colors={['#1a1a2e', '#203a43', '#2c5364']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.card}
        >
          {/* Close Button top right */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>

          {/* Icon */}
          <Text style={styles.icon}>🎯</Text>

          {/* Title & subtitle */}
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>
            Watch an ad to continue or go Pro!
          </Text>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Buttons */}
          <TouchableOpacity
            style={styles.adButton}
            onPress={onWatchAd || (() => alert('Playing Ad...'))}
            activeOpacity={0.85}
          >
            <Text style={styles.adButtonText}>▶  Watch Ad to {btnText}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.proButton}
            onPress={onGoAdFree || (() => alert('Navigate to Payment'))}
            activeOpacity={0.85}
          >
            <Text style={styles.proButtonText}>✦  Go Ad Free</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
    marginTop: 8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#8A8AA0',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginBottom: 20,
  },
  adButton: {
    width: '100%',
    backgroundColor: 'rgba(245,166,35,0.15)',
    borderWidth: 1,
    borderColor: '#F5A623',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  adButtonText: {
    color: '#F5A623',
    fontSize: 14,
    fontWeight: '700',
  },
  proButton: {
    width: '100%',
    backgroundColor: '#7B4FFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  proButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});