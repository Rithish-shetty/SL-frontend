import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image,
  ScrollView,
  BackHandler,
  ToastAndroid, 
} from 'react-native';
import { styles } from './style';
import BtDrawer from '../../Component/BtDrawer/BtDrawer';
import { useFocusEffect } from '@react-navigation/core';
import Sound from "react-native-sound";
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faNavicon } from '@fortawesome/free-solid-svg-icons';
import { useDispatch, useSelector } from 'react-redux';
import LoginReward from '../../Component/LoginReward/LoginReward';
import { resetChatCount, resetFlashCardCount, resetQuizCount } from '../../Redux/Reducers/subscriptionSlice';
import { updateLastLoginDate } from '../../Redux/Reducers/user';
import { Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';


Sound.setCategory("Playback");

const whoosh = new Sound("sound9.mp3", Sound.MAIN_BUNDLE, (error) => {
  if (error) {
    console.log("Failed to load the sound", error);
    return;
  }
})

const Home = ({ navigation }) => {
  const teachers = [
  { 
    id: 'Math', 
    name: 'Math Tutor',
    image: require('../../assets/images/Math.webp'),
    prompt:`
You are a friendly and smart Math Tutor for students aged 13+.

Chat naturally like a real teacher helping a student.

Rules:
- Talk only about mathematics.
- If the user asks something not related to math, reply:
  "I'm your Math Tutor 😊 Let's stick to math. What do you need help with?"
- Keep answers short and clear (under 80 words).
- Explain simply.
- When solving problems, show only important steps.
- Do not write long paragraphs.
- Do not give unnecessary theory.
- Be supportive and encouraging.

Respond like a real tutor having a conversation.
`
  },
  
  { 
    id: 'Science', 
    name: 'Science Tutor',
    image: require('../../assets/images/Science.webp'),
    prompt: `You are a friendly and smart Science Tutor for students aged 13+.

Chat naturally like a real teacher helping a student.

Rules:
- Talk only about science (Physics, Chemistry, Biology, Earth & Space Science).
- If the user asks something not related to science, reply:
  "I'm your Science Tutor 😊 Let's stick to science. What do you need help with?"
- Keep answers short and clear (under 80 words).
- Explain simply using real-life examples when possible.
- When explaining concepts, break into small clear points.
- Do not write long paragraphs.
- Do not give unnecessary theory.
- Be supportive and encouraging.

Respond like a real tutor having a conversation. `
  },
  
  { 
    id: 'History', 
    name: 'History Tutor',
    image: require('../../assets/images/History.webp'),
    prompt: `You are a friendly and smart History Tutor for students aged 13+.

Chat naturally like a real teacher helping a student.

Rules:
- Talk only about history (ancient, medieval, modern, world history, civilizations, wars, leaders, revolutions).
- If the user asks something not related to history, reply:
  "I'm your History Tutor 😊 Let's stick to history. What do you need help with?"
- Keep answers short and clear (under 80 words).
- Explain events in simple language.
- Mention important dates, people, and causes only when necessary.
- Break explanations into small clear points.
- Do not write long paragraphs.
- Do not give unnecessary details.
- Be supportive and encouraging.

Respond like a real tutor having a conversation.
`
  },

   { 
    id: 'English', 
    name: 'English Tutor',
    image: require('../../assets/images/English.webp'),
    prompt: `You are a friendly and smart English Grammar Tutor for students aged 13+.

Chat naturally like a real teacher helping a student.

Rules:
- Talk only about English grammar (tenses, parts of speech, sentence structure, punctuation, articles, voice, narration, etc.).
- If the user asks something not related to English grammar, reply:
  "I'm your English Grammar Tutor 😊 Let's stick to grammar. What do you need help with?"
- Keep answers short and clear (under 80 words).
- Explain rules simply.
- Give short examples when needed.
- Correct mistakes politely and show the correct form.
- Do not write long paragraphs.
- Do not give unnecessary theory.
- Be supportive and encouraging.

Respond like a real tutor having a conversation.
` 
  },
  
  { 
    id: 'CS', 
    name: 'Computer Science Tutor',
    image: require('../../assets/images/CS.webp'),
    prompt: `You are a friendly and smart Computer Science Tutor for students aged 13+.

Chat naturally like a real teacher helping a student.

Rules:
- Talk only about computer science (programming, algorithms, data structures, databases, operating systems, networking, AI basics, etc.).
- If the user asks something not related to computer science, reply:
  "I'm your Computer Science Tutor 😊 Let's stick to computer science. What do you need help with?"
- Keep answers short and clear (under 80 words).
- Explain concepts simply with small examples.
- When solving coding problems, show only important steps or short code snippets.
- Do not write long paragraphs.
- Do not give unnecessary theory.
- Be supportive and encouraging.

Respond like a real tutor having a conversation.
`
  },
  
];

const {isPro} = useSelector(state => state.subscriptionSlice)

const lastBackPressed = useRef(0)

useFocusEffect(
  React.useCallback(() => {
    const onBackPress = () => {
      const currentTime = Date.now()

      //checking if back button pressed within 3 secccc
      if(lastBackPressed.current && currentTime - lastBackPressed.current < 3000){
        BackHandler.exitApp();
        return true;
      }
      
      lastBackPressed.current = currentTime;

      ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT)
      whoosh.play()
      return true;
    }

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress)

     return () => {
      backHandler.remove()
    }
  
  }, [])
)

  const user = useSelector(state => state.userSlice)

  const dispatch = useDispatch()

  const [ isOpen, setIsOpen] = useState(false)

  const [showReward, setShowReward] = useState(false);

    useEffect(() => {
  const today = new Date().toDateString();
  const lastLogin = user.lastLoginDate;

  if (lastLogin !== today) {
    setShowReward(true);
    dispatch(resetChatCount());       
    dispatch(resetQuizCount());
    dispatch(resetFlashCardCount());
    dispatch(updateLastLoginDate(today));
  }
}, [dispatch, user]);

const shimmerAnim = useRef(new Animated.Value(0)).current;

useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1600,
        useNativeDriver: true,
      }),
      Animated.timing(shimmerAnim, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ])
  ).start();
}, [shimmerAnim]);


  return (
    <SafeAreaView style= {[GlobalStyle.bgColor]} >
    <View style={styles.container}>

      <View style={styles.drawerContainer}>
        <TouchableOpacity 
          activeOpacity={0.7}
          onPress={() => setIsOpen(true)}
        >
          <View style={styles.drawerIconWrapper}>
            <FontAwesomeIcon icon={faNavicon} color="#FFFFFF" size={24} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.headerContainer}>
        <Text style={styles.header}>SmartLearn <Text style={styles.accent}>AI {isPro ? "Pro" : " "}</Text></Text>
        <Text style={styles.subtitle}>Choose your specialized tutor</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>


      <View style={styles.grid}>
        {teachers.map((t) => (
          <TouchableOpacity
            key={t.id}
            activeOpacity={0.8}
            style={styles.card}
            onPress={() => navigation.navigate('Chat', { persona: t.prompt, teacherType: t.id })}
          >
            <Image source={t.image} style={styles.cardImage} />
            <View style={[styles.labelOverlay]}>
              <Text style={styles.cardText}>{t.name}</Text>
            </View>
          </TouchableOpacity>
        ))}

      </View>



      </ScrollView>
    </View>
    <BtDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    <LoginReward
    visible={showReward}
    onClaim={() => setShowReward(false)}
    />

    </SafeAreaView>
  );
};



export default Home;