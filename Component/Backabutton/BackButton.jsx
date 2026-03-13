import React from 'react';
import { style } from './style';
import { TouchableOpacity } from 'react-native';
import PropTypes from 'prop-types';
import {  Undo2Icon  } from 'lucide-react-native';

const BackButton = (props) => {
  return (
    <TouchableOpacity style={style.backButton} onPress={() => { props.onPress()
    }}>
      {/* <Text style={style.backButtonText}>Back</Text> */}
      <Undo2Icon color="#ffffff" size={24} strokeWidth={2.5} />
    </TouchableOpacity>
  );
};

BackButton.propTypes = {
  onPress: PropTypes.func.isRequired,
};

export default BackButton;