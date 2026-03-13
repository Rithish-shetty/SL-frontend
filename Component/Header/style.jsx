import { StyleSheet, Platform } from 'react-native';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

export const styles = StyleSheet.create({
  headerMainContainer: {
    width: '100%',
    height: verticelScaling(60),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', 
    paddingHorizontal: horizontelScaling(20),
  },

  sideElementLeft: {
    position: 'absolute',
    left: horizontelScaling(20),
    zIndex: 10,
  },
  sideElementRight: {
    position: 'absolute',
    right: horizontelScaling(25),
    zIndex: 10,
  },

  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: fontScaling(20),
    fontFamily: getFontFamily("SourGummy", '700'),
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: fontScaling(13),
    fontFamily: getFontFamily("SourGummy", '400'),
    textAlign: 'center',
    marginTop: verticelScaling(2),
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  drawerIconWrapper: {
    width: horizontelScaling(40),
    height: horizontelScaling(40),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    elevation: 5,
  },
});