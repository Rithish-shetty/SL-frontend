
import { StyleSheet } from 'react-native';
import {  horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';

export const style = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    // backgroundColor: '#000',
    justifyContent: 'center',
    height: verticelScaling(30),
    width: horizontelScaling(45)

  },
//   backButtonText: {
//     fontSize: fontScaling(16),
//     fontFamily: getFontFamily("SourGummy", "600"),
//     color: '#333',
//     letterSpacing: 0.5,
//   },
});