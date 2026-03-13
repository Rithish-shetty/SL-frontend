import { Dimensions } from 'react-native';
import DeviceInfo from 'react-native-device-info';

const { width , height } = Dimensions.get('window');

const isSmall = width <= 350 && !DeviceInfo.hasNotch();

const guidLineBaseWidth = () => {
    if(isSmall) {
        return 330;
    }
    return 350;
};

export const horizontelScaling = (size) => (width / guidLineBaseWidth()) * size;

const guidLineBaseHeight = () => {
    if(isSmall) {
        return 550;
    }
    else if(width > 410)
    {
        return 620;
    }
    return 680;
};

export const verticelScaling = (size) => (height / guidLineBaseHeight()) * size;

const guidLineBaseFont = () => {
    if(width > 410) {
        return 430;
    }
    return 400;
};

export const fontScaling = (size) => Math.round((width / guidLineBaseFont()) * size);