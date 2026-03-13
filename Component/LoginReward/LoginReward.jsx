import { faCheck, faCopy, faGift, faMessage } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

export default function LoginReward({ visible, onClaim }) {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Card entrance animation
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();

      // Continuous bounce on the reward icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: -10,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      scaleAnim.setValue(0.7);
      opacityAnim.setValue(0);
      bounceAnim.setValue(0);
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClaim}>
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.cardWrapper,
            { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <LinearGradient
            colors={['#1a1a2e', '#16213e', '#0f3460']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            {/* Glow circle behind icon */}
            <View style={styles.glowCircle} />

            {/* Bouncing icon */}
            <Animated.View
              style={[styles.icon, { transform: [{ translateY: bounceAnim }] }]}
            >
              <FontAwesomeIcon icon={faGift} size={40} color='white'/>
            </Animated.View>

            {/* Title */}
            <Text style={styles.title}>Daily Reward!</Text>
            <Text style={styles.subtitle}>Welcome back 👋</Text>

            {/* Reward Row */}
            <View style={styles.rewardRow}>
              <View style={styles.rewardItem}>
                {/* <Text style={styles.rewardIcon}><FontAwesomeIcon icon={faMessage} size={30} color='white' /></Text> */}
                <Text style={styles.rewardValue}>5</Text>
                <Text style={styles.rewardLabel}>Chats</Text>
              </View>
              <View style={styles.rewardItem}>
                {/* <Text style={styles.rewardIcon}><FontAwesomeIcon icon={faCheck} size={30} color='white'  /></Text> */}
                <Text style={styles.rewardValue}>2</Text>
                <Text style={styles.rewardLabel}>Quizzes</Text>
              </View>
              <View style={styles.rewardItem}>
                {/* <Text style={styles.rewardIcon}><FontAwesomeIcon icon={faCopy} size={30} color='white' /></Text> */}
                <Text style={styles.rewardValue}>2</Text>
                <Text style={styles.rewardLabel}>FlashCards</Text>
              </View>
            </View>

            {/* Claim Button */}
            <TouchableOpacity
              style={styles.claimBtn}
              onPress={onClaim}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#F5A623', '#e8920f']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.claimGradient}
              >
                <Text style={styles.claimText}>Claim Reward ✨</Text>
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.note}>Resets every day at midnight</Text>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  cardWrapper: {
    width: '100%',
  },
  card: {
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  glowCircle: {
    position: 'absolute',
    top: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(245,166,35,0.12)',
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  subtitle: {
    color: '#8A8AA0',
    fontSize: 14,
    marginBottom: 24,
  },
  rewardRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 16,
    paddingHorizontal: 12,
    width: '100%',
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  rewardItem: {
    alignItems: 'center',
    flex: 1,
  },
  rewardIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  rewardValue: {
    color: '#F5A623',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 26,
  },
  rewardLabel: {
    color: '#8A8AA0',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  rewardDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  claimBtn: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#F5A623',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  claimGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  claimText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  note: {
    color: '#4A4A60',
    fontSize: 11,
    fontWeight: '500',
  },
});