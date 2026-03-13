import React from "react"
import { TouchableOpacity, View} from 'react-native'
import { TextInput } from "react-native";
import {styles} from './style'
import { Send } from "lucide-react-native";

const Input = (props) => {
    return (
        <View style={styles.inputContainer}>
          <TextInput
            multiline
            placeholder={props.placeholder}
            placeholderTextColor="#666"
            style={styles.input}
            value={props.value}
            onChangeText={props.onChangeText}
            maxLength={500}
          />
          {props.onPress &&
          <TouchableOpacity 
            style={[
              styles.sendButton,
              props.value?.trim().length === 0 && styles.sendButtonDisabled
            ]} 
            onPress={props.onPress}
            disabled={props.value?.trim().length === 0}
          >
            <Send 
              color={props.value?.trim().length > 0 ? "#fff" : "#666"} 
              size={20} 
              strokeWidth={2}
            />
          </TouchableOpacity>
          }
        </View>
    )
}

export default Input;