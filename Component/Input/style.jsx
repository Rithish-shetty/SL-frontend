import { StyleSheet } from 'react-native'
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

export const styles = StyleSheet.create({
    inputContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: verticelScaling(12),
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: horizontelScaling(16),
    paddingVertical: verticelScaling(12),
    borderWidth: 1,
    borderColor: '#2a2a2a',
    minHeight: verticelScaling(52),
    maxHeight: verticelScaling(120),
    width: "100%"
  },
  input: {
    flex: 1,
    fontSize: fontScaling(15),
    color: '#fff',
    maxHeight: verticelScaling(96),
    paddingTop: verticelScaling(0),
    paddingBottom: verticelScaling(0),
    fontFamily: getFontFamily("SourGummy", 'normal')
  },
  sendButton: {
    width: horizontelScaling(36),
    height: verticelScaling(36),
    borderRadius: verticelScaling(18),
    backgroundColor: '#10a37f',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: horizontelScaling(12),
  },
  sendButtonDisabled: {
    backgroundColor: '#1a1a1a',
  },
  charCount: {
    fontSize: fontScaling(11),
    color: '#666',
    textAlign: 'right',
    marginTop: verticelScaling(6),
    marginRight: horizontelScaling(4),
    fontFamily: getFontFamily("SourGummy", 'normal')
  },
})