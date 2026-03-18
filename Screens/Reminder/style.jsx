import { StyleSheet } from 'react-native';
import { fontScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

export default StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    padding: verticelScaling(24),
  },

  inputContainer: {
    backgroundColor: '#1E1E1E', // message input background
    borderRadius: 20,
    padding: verticelScaling(16),
    marginBottom: verticelScaling(16),
    minHeight: verticelScaling(120),
    borderWidth: 1,
  },

  input: {
    fontSize: fontScaling(17),
    fontFamily: getFontFamily("SourGummy", "400"),
    color: '#FFFFFF',
    textAlignVertical: 'top',
  },

  buttonWrapper: {
    marginBottom: verticelScaling(12),
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#10A37F', // ChatGPT green
    height: verticelScaling(48),
    color: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  statusText: {
    marginTop: verticelScaling(24),
    padding: verticelScaling(18),
    backgroundColor: '#1A1A1A', // assistant reply bubble
    borderRadius: 18,
    color: '#ccd6e0',
    fontSize: fontScaling(15),
    lineHeight: verticelScaling(22),
    borderWidth: 1,
    borderColor: '#2A2A2A',
    fontFamily: getFontFamily("SourGummy", "normal"),    
  },
  midContainer: {
    paddingVertical: verticelScaling(100),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative', // Allows child elements to stack
  },
  midPart: {
    fontSize: fontScaling(60), // Make it very big
    fontFamily: getFontFamily("SourGummy", "600"),
    color: 'rgba(236, 230, 243, 0.17)', // Very faint "watermark" look
    textTransform: 'uppercase',
    letterSpacing: -2,
    textAlign: 'center',
    position: 'absolute', // Makes it act like a background
  },
  midPartForeground: {
    fontSize: fontScaling(14),
    fontFamily: getFontFamily("SourGummy", "600"),
    color: '#1A73E8',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  btn:{
    color: 'white',
    fontSize: fontScaling(18),
    fontFamily: getFontFamily("SourGummy", "600"),
  }
});
