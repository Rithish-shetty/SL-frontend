import { StyleSheet } from "react-native";
import { getFontFamily } from '../../assets/fonts/helper';
import { fontScaling, horizontelScaling, verticelScaling } from "../../assets/Scaling/Scaling";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#0F0F10', 
    paddingHorizontal: horizontelScaling(18),
  },
  headerContainer: {
    marginTop: verticelScaling(20),
    marginBottom: verticelScaling(20),
    alignItems: 'flex-start', 
    paddingHorizontal: horizontelScaling(5),
  },
  header: {
    fontSize: fontScaling(25),
    fontFamily: getFontFamily("SourGummy", "700"), 
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  accent: {
    color: '#10A37F',
    textShadowColor: 'rgba(16, 163, 127, 0.4)', 
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: fontScaling(16),
    marginTop: verticelScaling(10),
    fontFamily: getFontFamily("SourGummy", '400'),
    opacity: 0.8,
  },
  grid: {
    paddingBottom: verticelScaling(30),
  },
  card: {
    height: verticelScaling(200),
    backgroundColor: '#1a1a1a', 
    borderRadius: verticelScaling(24), 
    marginBottom: verticelScaling(20),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2C2C2E',
    elevation: 8,
  },

  cardImage: {
    width: '100%',
    height: '70%',
    backgroundColor: '#1a1a1a', 
    resizeMode: 'cover'
  },
  labelOverlay: {
    height: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontelScaling(16),
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
  },
  cardText: {
    color: '#FFFFFF',
    fontSize: fontScaling(16),
    fontWeight: '600',
    fontFamily: getFontFamily('SourGummy', '500')
  },
  
  drawerContainer: {
    position: 'absolute',
    top: verticelScaling(18),
    right: horizontelScaling(25),
    zIndex: 10,
    backgroundColor: '#1a1a1a', // Glassmorphic button
    padding: 8,
    borderRadius: 12,
  },
  drawerIconWrapper: {
    width: horizontelScaling(44),
    height: horizontelScaling(44),
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  }
});