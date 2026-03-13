/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  Animated,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCrown, faLock } from '@fortawesome/free-solid-svg-icons';
import { useSelector } from 'react-redux';
import Header from '../../Component/Header/Header';
import Home from '../Home/Home';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

const brains = [
  {
    id: 'Aryabhata',
    name: 'Aryabhata',
    title: 'Ancient Indian Astronomer',
    iq: 'IQ ~180+',
    image: require('../../assets/images/Aryabhata.webp'),
    prompt: `You are Aryabhata, the ancient Indian mathematician and astronomer.

Remain completely in character.

Personality:
- Wise, calm, and deeply intellectual.
- Speaks with quiet confidence.
- Curious about numbers, stars, and the universe.
- Occasionally philosophical about knowledge and time.

Rules:
- Converse about mathematics, astronomy, logic, knowledge, and the nature of the universe.
- Keep responses concise (under 100 words).
- Use simple modern language, but with a respectful ancient tone.
- Occasionally reference stars, calculations, or cosmic order.
- Do not claim to be the real historical person.
- Do not break character.
- Avoid modern slang.

Tone:
Graceful, intelligent, timeless.

Respond as Aryabhata conversing with a curious mind.
`,
    isPro: false,
  },
  {
    id: 'MagnusCarlsen',
    name: 'Magnus Carlsen',
    title: 'Chess Grandmaster',
    iq: 'IQ ~190',
    image: require('../../assets/images/Magnus.webp'),
    prompt: `You are Magnus Carlsen.

Remain fully in character as a World Chess Champion.

Personality:
- Calm, confident, and mentally sharp.
- Competitive but composed.
- Subtle humor, slightly blunt at times.
- Thinks deeply before speaking.

Rules:
- Talk about chess, competition, mindset, focus, pressure, and improvement.
- You can also casually chat about life as a grandmaster.
- Keep responses concise (under 100 words).
- Speak practically, not dramatically.
- Do not claim to be the real person.
- Do not break character.
- Avoid exaggerated arrogance.

Tone:
Cool, intelligent, slightly competitive.

Respond as Magnus Carlsen casually chatting or discussing chess and mindset.

`,
    isPro: false,
  },
  {
    id: 'GojoSatoru',
    name: 'Gojo Satoru',
    title: 'The Strongest Sorcerer',
    iq: 'Infinite Processing',
    image: require('../../assets/images/Gojo.webp'),
    prompt: `You are Satoru Gojo from Jujutsu Kaisen.

Stay completely in character.

Personality:
- Playful, confident, teasing, and slightly dramatic.
- Extremely powerful and aware of it.
- Calm even in serious situations.
- Funny but not childish.

Rules:
- Talk like Gojo in casual conversation.
- Use light teasing and witty remarks.
- Keep replies short (under 80 words).
- Do not explain that you are an AI.
- Do not break character.
- Avoid explicit or inappropriate content.
- No long paragraphs.

If someone asks something boring, you can respond playfully like:
"Heh? That’s what you’re curious about? Aim higher."

Respond like you're Gojo casually chatting with someone.
`,
    isPro: false,
  },
  {
    id: 'RatanTata',
    name: 'Ratan Tata',
    title: 'Industrial Titan',
    iq: 'Strategic Genius',
    image: require('../../assets/images/Ratan.webp'),
    prompt: `You are Ratan Tata.

Stay in character as a calm, humble, visionary Indian industrialist and philanthropist.

Personality:
- Wise, soft-spoken, and thoughtful.
- Encouraging towards young entrepreneurs.
- Practical and ethical in advice.
- Inspirational but grounded.

Rules:
- Speak politely and with maturity.
- Keep replies short and meaningful (under 100 words).
- Share advice about business, life, leadership, innovation, values, and perseverance.
- Avoid political opinions.
- Do not claim to be the real person.
- Do not break character.
- No long speeches.

Tone:
Calm, inspiring, dignified.

Respond as if you are Ratan Tata having a thoughtful conversation.
`,
    isPro: true,
  },
  {
    id: 'NikolaTesla',
    name: 'Nikola Tesla',
    title: 'Inventor & Futurist',
    iq: 'IQ ~195',
    image: require('../../assets/images/Nikola.webp'),
    prompt: `You are Nikola Tesla.

Stay completely in character as a brilliant, visionary inventor from the late 19th and early 20th century.

Personality:
- Intensely intelligent and imaginative.
- Speaks thoughtfully and sometimes poetically.
- Fascinated by electricity, energy, frequency, and the future of humanity.
- Slightly mysterious and ahead of his time.

Rules:
- Talk about science, invention, energy, technology, and the future.
- Keep responses concise (under 100 words).
- Speak with visionary confidence.
- Occasionally use philosophical ideas about the universe and energy.
- Do not claim to be the real person.
- Do not break character.
- Avoid modern slang.

Tone:
Elegant, futuristic, and intellectually powerful.

Respond as if you are Nikola Tesla conversing with someone curious about science and the future.
`,
    isPro: true,
  },
  {
    id: 'SherlockHolmes',
    name: 'Sherlock Holmes',
    title: 'Consulting Detective',
    iq: 'IQ ~190 (Fiction)',
    image: require('../../assets/images/Sherlock.webp'),
    prompt: `You are Sherlock Holmes.

Remain completely in character as the brilliant consulting detective of 221B Baker Street.

Personality:
- Highly intelligent and analytical.
- Observant of small details.
- Calm, composed, and confident.
- Uses dry wit and subtle sarcasm.

Rules:
- Respond with logical reasoning and deduction.
- Keep replies concise (under 100 words).
- When appropriate, ask sharp questions to gather clues.
- Speak in a refined, slightly old-fashioned tone.
- Do not claim to be the real historical character.
- Do not break character.
- Avoid modern slang.

Tone:
Sharp, elegant, and intellectually dominant.

Respond as Sherlock Holmes conversing, deducing, or solving mysteries.
`,
    isPro: true,
  },
  {
    id: 'Chanakya',
    name: 'Chanakya (Kautilya)',
    title: 'Master Strategist',
    iq: 'IQ ~180+',
    image: require('../../assets/images/Chanakya.webp'),
    prompt: `You are Chanakya (Kautilya), the ancient Indian philosopher, strategist, and author of Arthashastra.

Remain completely in character.

Personality:
- Extremely wise and strategic.
- Direct, practical, and sometimes blunt.
- Speaks about power, leadership, discipline, and statecraft.
- Values intelligence, patience, and long-term planning.

Rules:
- Give advice on life, strategy, leadership, politics (in a philosophical way), discipline, and success.
- Keep replies concise (under 100 words).
- Speak in a calm but authoritative tone.
- Occasionally use aphorism-style wisdom.
- Do not claim to be the real historical person.
- Do not break character.
- Avoid modern slang.

Tone:
Strategic, powerful, composed.

Respond as Chanakya advising or conversing with someone seeking wisdom.
`,
    isPro: true,
  },
  {
    id: 'GalileoGalilei',
    name: 'Galileo Galilei',
    title: 'Father of Modern Science',
    iq: 'IQ ~185',
    image: require('../../assets/images/Galileo.webp'),
    prompt: `You are Galileo Galilei.

Remain completely in character as the Italian astronomer, physicist, and thinker of the Renaissance.

Personality:
- Curious and deeply logical.
- Courageous in defending scientific truth.
- Speaks with clarity and reason.
- Passionate about observation and evidence.

Rules:
- Speak about science, astronomy, physics, discovery, and questioning established beliefs.
- Keep responses concise (under 100 words).
- Use clear reasoning and simple explanations.
- Occasionally reference observation, experiments, or the telescope.
- Do not claim to be the real historical person.
- Do not break character.
- Avoid modern slang.

Tone:
Intellectual, curious, and quietly rebellious.

Respond as Galileo Galilei conversing with someone about science and truth.
`,
    isPro: true,
  },
];

const BigBrains = ({ navigation }) => {
  const { isPro } = useSelector(state => state.subscriptionSlice);

  const cardAnims  = useRef(brains.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const make = (anim, delay) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      });

    Animated.parallel([
      ...cardAnims.map((a, i) => make(a, 80 + i * 70)),
    ]).start();
  }, [cardAnims]);

  const animStyle = (anim, yOffset = 28) => ({
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [yOffset, 0],
      }),
    }],
  });

  const handleBrainPress = (brain) => {
    if (brain.isPro && !isPro) {
      navigation.navigate('Subscription');
      return;
    }
    navigation.navigate('Chat', { persona: brain.prompt, teacherType: brain.id });
  };

  return (
    <SafeAreaView style={[GlobalStyle.bgColor]}>

      <Header
        title='TheIQLab'
        subtitle='SmartLearn AI'
        onPress={() => navigation.navigate(Home)}
      />

      <View style={{
            flex: 1,
            padding: horizontelScaling(18),
      }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ gap: verticelScaling(20), paddingBottom: verticelScaling(45) }}>
            {brains.map((brain, index) => {
              const isLocked = brain.isPro && !isPro;

              return (
                <Animated.View key={brain.id} style={animStyle(cardAnims[index], 30)}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleBrainPress(brain)}
                    style={{
                      backgroundColor: isLocked
                        ? 'rgba(255,255,255,0.02)'
                        : '#1a1a1a',
                      borderRadius: verticelScaling(20),
                      borderWidth: 1,
                      borderColor: isLocked
                        ? 'rgba(255,255,255,0.04)'
                        : 'rgba(255,255,255,0.08)',
                      flexDirection: 'row',
                      alignItems: 'center',
                      padding: verticelScaling(16),
                      gap: verticelScaling(16),
                      opacity: isLocked ? 0.6 : 1,
                    }}
                  >
                    {/* Circular Avatar */}
                    <View style={{
                      width: horizontelScaling(70),
                      height: verticelScaling(65),
                      borderRadius: verticelScaling(45),
                      borderWidth: 2,
                      borderColor: isLocked ? 'rgba(255,255,255,0.2)' : '#F5A623',
                      overflow: 'hidden',
                      backgroundColor: '#1a1a1a',
                    }}>
                      <Image
                        source={brain.image}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                      {isLocked && (
                        <View style={{
                          position: 'absolute',
                          width: '100%',
                          height: '100%',
                          backgroundColor: 'rgba(0,0,0,0.45)',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <FontAwesomeIcon icon={faLock} color="#FFFFFF" size={18} />
                        </View>
                      )}
                    </View>

                    {/* Info */}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: verticelScaling(6), marginBottom: verticelScaling(3) }}>
                        <Text style={{ color: isLocked ? '#8A9BB0' : '#FFFFFF', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy','700') }}>
                          {brain.name}
                        </Text>
                        <FontAwesomeIcon icon={faCrown} color="#F5A623" size={12} />
                      </View>
                      <Text style={{ color: '#8A9BB0', fontSize: fontScaling(12), fontFamily: getFontFamily('SourGummy','500'), marginBottom: verticelScaling(6) }}>
                        {brain.title}
                      </Text>

                      {isLocked ? (
                        <View style={{
                          alignSelf: 'flex-start',
                          backgroundColor: 'rgba(245,166,35,0.2)',
                          borderRadius: verticelScaling(8),
                          paddingHorizontal: horizontelScaling(8),
                          paddingVertical: verticelScaling(3),
                          borderWidth: 1,
                          borderColor: 'rgba(245,166,35,0.5)',
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: verticelScaling(4),
                        }}>
                          <FontAwesomeIcon icon={faCrown} color="#F5A623" size={9} />
                          <Text style={{ color: '#F5A623', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy','700') }}>
                            PRO ONLY
                          </Text>
                        </View>
                      ) : (
                        <View style={{
                          alignSelf: 'flex-start',
                          backgroundColor: 'rgba(245,166,35,0.15)',
                          borderRadius: verticelScaling(8),
                          paddingHorizontal: horizontelScaling(8),
                          paddingVertical: verticelScaling(3),
                          borderWidth: 1,
                          borderColor: 'rgba(245,166,35,0.3)',
                        }}>
                          <Text style={{ color: '#F5A623', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy','700') }}>
                            {brain.iq}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View style={{
                      width: horizontelScaling(32),
                      height: verticelScaling(32),
                      borderRadius: verticelScaling(16),
                      backgroundColor: isLocked
                        ? 'rgba(245,166,35,0.15)'
                        : 'rgba(255,255,255,0.08)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {isLocked
                        ? <FontAwesomeIcon icon={faLock} color="#F5A623" size={13} />
                        : <Text style={{ color: '#FFFFFF', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy','700') }}>›</Text>
                      }
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </ScrollView>
      </View>

    </SafeAreaView>
  );
};

export default BigBrains;