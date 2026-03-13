import { StyleSheet } from "react-native";
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';



 export const styles = StyleSheet.create({
 drawer: {
    width: '100%', 
    // backgroundColor: '#202123',
    height: '100%',
    padding: verticelScaling(18),
    borderColor: '#2D2D2E',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: fontScaling(20),
    fontFamily: getFontFamily("SourGummy", "600"),
    marginBottom: verticelScaling(30),
    color: '#e6dada',
    letterSpacing: 0.5,
    width: '100%',
  },
  text: {
    fontSize: fontScaling(17),
    color: '#E0E0E0',
    fontFamily: getFontFamily("SourGummy", "600"),
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#202123',
    paddingVertical: verticelScaling(5),
    paddingHorizontal: horizontelScaling(5),
    marginBottom: verticelScaling(20),
    width: horizontelScaling(80),
    height: verticelScaling(70),
    justifyContent: 'center',
    borderRadius: verticelScaling(50)
  },
  back:{
    backgroundColor: '#333333',
    height: 35,
    width: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    marginBottom: 20,
    marginTop: -30,
  }
})