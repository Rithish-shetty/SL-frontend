import { StyleSheet } from "react-native";
import { fontScaling, horizontelScaling, verticelScaling } from "../../assets/Scaling/Scaling";
import { getFontFamily } from "../../assets/fonts/helper";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    padding: verticelScaling(20),
    paddingTop: verticelScaling(40),
  },
  loadingText: {
    color: '#fff',
    fontSize: fontScaling(18),
    marginTop: verticelScaling(20),
    fontFamily: getFontFamily("SourGummy", "600"),
  },

  // Header
  header: {
    alignItems: 'center',
    marginBottom: verticelScaling(30),
  },
  title: {
    fontSize: fontScaling(36),
    fontFamily: getFontFamily("SourGummy", "600"),
    color: '#fff',
    marginBottom: verticelScaling(10),
    textShadowColor: '#00D4FF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: fontScaling(18),
    color: '#888',
    fontFamily: getFontFamily("SourGummy", "400"),
  },

  // Topics Grid
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topicCard: {
    width: '48%',
    marginBottom: verticelScaling(15),
    borderRadius: verticelScaling(15),
    overflow: 'hidden',
    position: 'relative',
  },
  topicGradient: {
    padding: verticelScaling(25),
    alignItems: 'center',
    backgroundColor: '#10A37F',
  },
  topicEmoji: {
    fontSize: fontScaling(50),
    marginBottom: verticelScaling(10),
  },
  topicName: {
    fontSize: fontScaling(16),
    fontFamily: getFontFamily("SourGummy", "600"),
    color: '#fff',
    textAlign: 'center',
  },
  topicBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderRadius: verticelScaling(15),
  },

  // Question Screen
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticelScaling(20),
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: verticelScaling(15),
    borderRadius: verticelScaling(10),
  },
  progressText: {
    color: '#00D4FF',
    fontSize: fontScaling(16),
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  scoreHeaderText: {
    color: '#FFD700',
    fontSize: fontScaling(16),
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  questionCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: verticelScaling(25),
    borderRadius: verticelScaling(15),
    borderWidth: horizontelScaling(2),
    borderColor: 'rgba(0,212,255,0.3)',
    marginBottom: verticelScaling(25),
  },
  questionText: {
    color: '#fff',
    fontSize: fontScaling(20),
    fontFamily: getFontFamily("SourGummy", "600"),
    lineHeight: verticelScaling(30),
  },

  // Options
  optionsContainer: {
    gap: verticelScaling(12),
  },
  optionButton: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: verticelScaling(12),
    padding: verticelScaling(18),
    borderWidth: horizontelScaling(2),
    borderColor: 'rgba(255,255,255,0.1)',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionLetter: {
    width: horizontelScaling(35),
    height: verticelScaling(35),
    borderRadius: verticelScaling(17.5),
    backgroundColor: 'rgba(0,212,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontelScaling(15),
  },
  optionLetterText: {
    color: '#00D4FF',
    fontSize: fontScaling(16),
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  optionText: {
    color: '#fff',
    fontSize: fontScaling(16),
    fontFamily: getFontFamily("SourGummy", "600"),
    flex: 1,
  },
  correctOption: {
    backgroundColor: 'rgba(76, 217, 100, 0.2)',
    borderColor: '#4CD964',
  },
  wrongOption: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    borderColor: '#FF3B30',
  },
  checkMark: {
    color: '#4CD964',
    fontSize: fontScaling(24),
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  crossMark: {
    color: '#FF3B30',
    fontSize: fontScaling(24),
    fontFamily: getFontFamily("SourGummy", "600"),
  },

  // Result Screen
  resultCard: {
    alignItems: 'center',
    paddingVertical: verticelScaling(40),
  },
  resultTitle: {
    fontSize: fontScaling(32),
    fontFamily: getFontFamily("SourGummy", "600"),
    color: '#fff',
    marginBottom: verticelScaling(30),
  },
  scoreCircle: {
    width: horizontelScaling(180),
    height: verticelScaling(180),
    borderRadius: verticelScaling(90),
    backgroundColor: 'rgba(0,212,255,0.1)',
    borderWidth: verticelScaling(8),
    borderColor: '#00D4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticelScaling(20),
  },
  scoreText: {
    fontSize: fontScaling(60),
    fontFamily: getFontFamily("SourGummy", "600"),
    color: '#00D4FF',
  },
  scoreTotal: {
    fontSize: fontScaling(24),
    color: '#888',
  },
  percentageText: {
    fontSize: fontScaling(24),
    color: '#fff',
    fontFamily: getFontFamily("SourGummy", "600"),
    marginBottom: verticelScaling(30),
  },
  xpCard: {
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderWidth: verticelScaling(2),
    borderColor: '#FFD700',
    borderRadius: verticelScaling(15),
    padding: verticelScaling(20),
    alignItems: 'center',
    marginBottom: verticelScaling(30),
    minWidth: horizontelScaling(300),
  },
  xpLabel: {
    color: '#888',
    fontSize: fontScaling(14),
    marginBottom: verticelScaling(5),
  },
  xpValue: {
    color: '#FFD700',
    fontSize: fontScaling(32),
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  primaryButton: {
    backgroundColor: '#00D4FF',
    paddingVertical: verticelScaling(15),
    paddingHorizontal: horizontelScaling(40),
    borderRadius: verticelScaling(12),
    marginBottom: verticelScaling(15),
    width: '100%',
  },
  buttonText: {
    color: '#000',
    fontSize: fontScaling(18),
    fontFamily: getFontFamily("SourGummy", "600"),
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#00D4FF',
    paddingVertical: verticelScaling(15),
    paddingHorizontal: horizontelScaling(40),
    borderRadius: verticelScaling(12),
    width: '100%',
  },
  secondaryButtonText: {
    color: '#00D4FF',
    fontSize: fontScaling(18),
    fontFamily: getFontFamily("SourGummy", "600"),
    textAlign: 'center',
  },
});