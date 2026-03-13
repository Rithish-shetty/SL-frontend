import {StyleSheet} from 'react-native';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: 'black',
  },
  header: {
    padding: verticelScaling(20),
    borderBottomWidth: 1,
    borderBottomColor: '#444654',
  },
  title: {
    fontSize: fontScaling(20),
    fontFamily : getFontFamily("SourGummy", "600"),
    color: '#ECECF1',
  },
  content: {
    flex: 1,
    padding: verticelScaling(20),
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: verticelScaling(16),
    backgroundColor: '#1a1a1a',
    borderRadius: verticelScaling(8),
    marginBottom: verticelScaling(12),
  },
  goalContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: horizontelScaling(20),
    height: verticelScaling(20),
    borderRadius: verticelScaling(4),
    borderWidth: horizontelScaling(2),
    borderColor: '#8E8EA0',
    marginRight: horizontelScaling(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#647773',
    borderColor: '#10A37F',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: fontScaling(12),
    fontFamily: getFontFamily("SourGummy", "600")
  },
  goalText: {
    flex: 1,
    fontSize: fontScaling(15),
    fontFamily: getFontFamily("SourGummy" , "normal"),
    color: '#ECECF1',
  },
  goalTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#8E8EA0',
  },
  deleteButton: {
    marginLeft: horizontelScaling(12),
    width: horizontelScaling(28),
    height: verticelScaling(28),
    borderRadius: verticelScaling(14),
    backgroundColor: '#565869',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ECECF1',
    fontSize: fontScaling(20),
    fontFamily: getFontFamily("SourGummy", 'normal')
  },
  inputContainer: {
    // flexDirection: 'row',
    padding: verticelScaling(16),
    // borderTopWidth: 1,
    // borderTopColor: '#444654',
    // backgroundColor: '#343541',
  },
  input: {
    flex: 1,
    backgroundColor: 'black',
    borderRadius: verticelScaling(8),
    padding: verticelScaling(12),
    fontSize: fontScaling(15),
    color: '#ECECF1',
    marginRight: horizontelScaling(8),
    fontFamily: getFontFamily("SourGummy", "normal")
  },
  addButton: {
    backgroundColor: '#10A37F',
    paddingHorizontal: horizontelScaling(20),
    paddingVertical: verticelScaling(12),
    borderRadius: verticelScaling(8),
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: fontScaling(15),
    fontFamily: getFontFamily("SourGummy", "600")
  },
});