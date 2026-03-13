import {StyleSheet} from 'react-native';
import { fontScaling , verticelScaling, horizontelScaling } from '../../assets/Scaling/Scaling'
import { getFontFamily } from '../../assets/fonts/helper';

export const styles = 
StyleSheet.create({
  container: { 
    flex: 1, 
    // overflow: 'visible', // ← add this
    // backgroundColor: 'black' 
  },
  
  chatArea: { flex: 1, paddingHorizontal: 15 },
  
  bubble: { 
    padding: verticelScaling(10), 
    borderRadius: verticelScaling(18), 
    marginVertical: verticelScaling(5), 
    maxWidth: '85%' 
  },

  userBubble: { 
    alignSelf: 'flex-end', 
    backgroundColor: '#3d3d3d', 
  },
  botBubble: { 
    alignSelf: 'flex-start', 
    backgroundColor: 'transparent',
    fontFamily: getFontFamily('SourGummy', 'normal'),

  },
  msgText: { 
    color: '#ececec', 
    fontSize: fontScaling(16), 
    lineHeight: verticelScaling(22), 
    fontFamily: getFontFamily('SourGummy', 'normal'),
  },

  inputContainer: { 
    flexDirection: 'row', 
    padding: verticelScaling(25), 
    alignItems: 'flex-end',
    // backgroundColor: 'black'
  },
  input: { 
    flex: 1, 
    // backgroundColor: '#2f2f2f',
    color: '#fff', 
    borderRadius: verticelScaling(24), 
    paddingHorizontal: horizontelScaling(18), 
    paddingTop: verticelScaling(10),
    paddingBottom: verticelScaling(10),
    fontSize: fontScaling(18),
    maxHeight: verticelScaling(100),
    borderWidth: verticelScaling(1),
    borderColor: '#424242',
    fontFamily: getFontFamily('SourGummy', 'normal'),

  },
  sendBtn: { 
    backgroundColor: '#1ab62c', 
    width: horizontelScaling(40), 
    height: verticelScaling(35), 
    borderRadius: verticelScaling(20), 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginLeft: horizontelScaling(10) 
  },
  sendIcon: { color: '#000', fontSize: fontScaling(22), fontFamily: getFontFamily('SourGummy', '800') },
  headingContainer : {
    padding: verticelScaling(15),
    alignItems : 'center',
  },
  heading : {
    fontSize: fontScaling(23), 
    fontFamily: getFontFamily('SourGummy', '600'),
    color : 'white', 
  },
  imp : {
    justifyContent: 'center',
    backgroundColor: 'rgba(117, 20, 20, 0.2)',
    height: verticelScaling(20),
    alignItems: 'center',
  },
  impText: {
    color: '#aca4a4',
    fontFamily: getFontFamily("SourGummy", "200"),
    fontSize: fontScaling(14),
  }
});