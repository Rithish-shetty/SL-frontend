import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
const Menu = () => (
 <View style={styles.menu}>
   <Text>Menu Item 1</Text>
   <Text>Menu Item 2</Text>
 </View>
);
const styles = StyleSheet.create({
 menu: { flex: 1, backgroundColor: '#fff', padding: 20 }
});
export default Menu;