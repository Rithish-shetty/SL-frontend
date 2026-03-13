/* eslint-disable react-native/no-inline-styles */
import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import {styles} from './style';
import BackButton from '../Backabutton/BackButton'
import BtDrawer from '../BtDrawer/BtDrawer'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faNavicon } from '@fortawesome/free-solid-svg-icons';
import { useSelector } from 'react-redux';

const Header = ({ title, subtitle, onPress }) => {

  const [ isOpen, setIsOpen] = useState()

  const { isPro } = useSelector(state => state.subscriptionSlice);

  return (
    <>
    <View style={{
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)', 
  }} />
    <View style={styles.headerMainContainer}>
      {/* Left: Back Button */}
      <View style={styles.sideElementLeft}>
            <BackButton onPress={onPress} />
      </View>

      {/* Center: Title & Subtitle */}
      <View style={styles.centerContainer}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle && <Text style={[styles.headerSubtitle , {color : isPro?"#10A37F":"#FFFFFF"}]}>{subtitle} {isPro && "pro"} </Text>}
      </View>

      {/* Right: Drawer Button */}
      <TouchableOpacity 
          style={styles.sideElementRight} 
          activeOpacity={0.7}
          onPress={() => setIsOpen(true)}
        >
          <View style={styles.drawerIconWrapper}>
            <FontAwesomeIcon icon={faNavicon} color="#FFFFFF" size={24} />
          </View>
        </TouchableOpacity>
    </View>
    <BtDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
};

export default Header;