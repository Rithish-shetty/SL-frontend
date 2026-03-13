import { StyleSheet, Platform } from 'react-native';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#0A0A0B', // Consistent deep black
    // paddingHorizontal: horizontelScaling(20),
  },
  header: {
    width : horizontelScaling(350),
    left: verticelScaling(-20),
    marginBottom: verticelScaling(30)
  },
  
  // --- Input Section ---
  textInput: {
    backgroundColor: '#161618',
    borderRadius: verticelScaling(18),
    padding: horizontelScaling(18),
    fontSize: fontScaling(16),
    fontFamily: getFontFamily("SourGummy", "400"),
    height: verticelScaling(180),
    borderWidth: 1.5,
    borderColor: '#2D2D30',
    color: '#FFFFFF',
    textAlignVertical: 'top', 
    marginTop: verticelScaling(25)
  },

  // --- Primary Action (Upload/Create) ---
  uploadBtn: {
    backgroundColor: '#10A37F', // Your signature teal/green
    padding: verticelScaling(16),
    borderRadius: verticelScaling(14),
    marginTop: verticelScaling(15),
    // Button Glow
    shadowColor: '#10A37F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  uploadText: {
    color: '#FFFFFF',
    fontSize: fontScaling(18),
    textAlign: 'center',
    fontFamily: getFontFamily("SourGummy", "600"),
  },

  // --- Flashcard UI ---
  cardContainer: {
    marginTop: verticelScaling(35),
    marginBottom: verticelScaling(35),

  },
  counter: {
    textAlign: 'right',
    fontSize: fontScaling(13),
    color: '#8E8E93',
    marginBottom: verticelScaling(12),
    fontFamily: getFontFamily("SourGummy", "500"),
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#1C1C1E',
    padding: horizontelScaling(25),
    borderRadius: verticelScaling(24),
    minHeight: verticelScaling(220),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#343541',
    // Card Depth
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
      },
      android: { elevation: 10 },
    }),
  },
  question: {
    fontSize: fontScaling(20),
    fontFamily: getFontFamily("SourGummy", "600"),
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: fontScaling(28),
  },
  answer: {
    fontSize: fontScaling(18),
    color: '#10A37F', // Teal color for the answer to make it "pop"
    marginTop: verticelScaling(20),
    paddingTop: verticelScaling(20),
    borderTopWidth: 1,
    borderTopColor: '#2D2D30',
    textAlign: 'center',
    fontFamily: getFontFamily("SourGummy", "500"),
  },

  // --- Interaction Buttons ---
  revealBtn: {
    backgroundColor: 'rgba(16, 163, 127, 0.15)', // Glassmorphic translucent green
    padding: verticelScaling(16),
    borderRadius: verticelScaling(14),
    marginTop: verticelScaling(20),
    borderWidth: 1,
    borderColor: '#10A37F',
  },
  btnText: {
    color: '#10A37F',
    fontSize: fontScaling(16),
    textAlign: 'center',
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  
  navBtns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticelScaling(20),
    gap: horizontelScaling(12),
  },
  navBtn: {
    backgroundColor: '#2D2D30',
    padding: verticelScaling(16),
    borderRadius: verticelScaling(14),
    flex: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A3A3C',
  },
  disabled: {
    backgroundColor: '#161618',
    borderColor: '#262629',
    opacity: 0.5,
  },
  scrollView: {
    paddingHorizontal: horizontelScaling(20), 
  }
});