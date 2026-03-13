import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import Header from '../../Component/Header/Header';

const TERMS = [
  {
    id: '01',
    title: 'Using SmartLearn AI',
    content:
      "Welcome! By using SmartLearn AI, you're agreeing to these terms. They're pretty straightforward — we just want to make sure everyone has a good experience using the app.",
  },
  {
    id: '02',
    title: 'Who Can Use the App',
    content:
      "SmartLearn AI is designed for students aged 13 and up. If you're younger, just make sure a parent or guardian is okay with you using it. That's all we ask!",
  },
  {
    id: '03',
    title: 'What We Offer',
    content:
      "SmartLearn AI gives you AI tutors, flashcard generation, quizzes, notes, daily tasks, and more — all designed to make studying easier and more fun. Think of it as a smart study buddy, not a replacement for your teachers.",
  },
  {
    id: '04',
    title: 'About the AI',
    content:
      "Our AI tutors are powered by Google Gemini and are pretty good — but not perfect. Occasionally an answer might be off, so it's always a good idea to double-check anything important with your textbook or teacher. Use it as a helper, not the final word.",
  },
  {
    id: '05',
    title: 'Pro Subscription',
    content:
      "We offer a free version and a Pro plan with extra features. Subscriptions are handled securely through the App Store or Play Store — we never see your payment details. Pro renews automatically, so if you ever want to cancel, just do it a day before your renewal date and you're all set.",
  },
  {
    id: '06',
    title: 'Fair Use',
    content:
      "We built SmartLearn AI to help you learn, so please use it that way! Just avoid using it to cheat on exams or misuse the AI in ways that could harm others. Other than that, study away — that's what it's here for.",
  },
  {
    id: '07',
    title: 'Our Content',
    content:
      "The app's design, branding, and features belong to Nexias. AI-generated responses are yours to use for personal studying — just don't resell or republish them as your own work.",
  },
  {
    id: '08',
    title: 'Your Data',
    content:
      "Your notes and study materials stay on your device — we don't store them anywhere. For more details on how we handle data, check out our Privacy Policy.",
  },
  {
    id: '09',
    title: 'Leaving the App',
    content:
      "You're free to stop using SmartLearn AI whenever you like — just uninstall it. We'd be sad to see you go, but no hard feelings!",
  },
  {
    id: '10',
    title: 'Updates to These Terms',
    content:
      "We might update these terms as the app grows. If anything important changes, we'll let you know inside the app. Continuing to use SmartLearn AI means you're cool with the updates.",
  },
  {
    id: '11',
    title: 'Contact',
    content:
      "Got questions or concerns? We'd love to hear from you.\n\nsupport@nexias.com",
  },
];

const TermsScreen = ({ navigation }) => {
  const [openSection, setOpenSection] = useState(null);

  const toggle = (id) => setOpenSection(openSection === id ? null : id);

  return (
    <View style={styles.container}>
      {/* Header */}
      <Header
        title='Terms of Services'
        subtitle='SmartLearn AI'
        onPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Intro Card */}
        <View style={styles.introCard}>
          <Text style={styles.introDate}>Last updated: February 28, 2026</Text>
          <Text style={styles.introText}>
            Nothing complicated here — just a few simple guidelines to keep things running smoothly for everyone. Tap any section to read more.
          </Text>
        </View>

        {/* Terms Sections */}
        {TERMS.map((section) => {
          const isOpen = openSection === section.id;
          return (
            <TouchableOpacity
              key={section.id}
              style={[styles.sectionCard, isOpen && styles.sectionCardOpen]}
              onPress={() => toggle(section.id)}
              activeOpacity={0.8}
            >
              <View style={styles.sectionHeader}>
                <View style={styles.sectionLeft}>
                  <Text style={styles.sectionNum}>{section.id}</Text>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                </View>
                <Text style={[styles.sectionArrow, isOpen && styles.sectionArrowOpen]}>›</Text>
              </View>

              {isOpen && (
                <View style={styles.sectionBody}>
                  <View style={styles.sectionDivider} />
                  <Text style={styles.sectionContent}>{section.content}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Footer */}
        <Text style={styles.footer}>© 2026 Nexias. All rights reserved.</Text>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },



  // Scroll
  scroll: {
    paddingHorizontal: horizontelScaling(16),
    paddingBottom: verticelScaling(48),
  },

  // Intro card
  introCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: horizontelScaling(16),
    padding: horizontelScaling(18),
    marginTop: verticelScaling(8),
    marginBottom: verticelScaling(16),
    borderLeftColor: '#3dba7e',
  },
  introDate: {
    color: '#3dba7e',
    fontSize: fontScaling(11),
    fontFamily: getFontFamily('SourGummy', '500'),
    letterSpacing: 0.5,
    marginBottom: verticelScaling(6),
  },
  introText: {
    color: '#777',
    fontSize: fontScaling(13),
    fontFamily: getFontFamily('SourGummy'),
    lineHeight: verticelScaling(19),
  },

  // Section cards
  sectionCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: horizontelScaling(14),
    marginBottom: verticelScaling(8),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#242424',
  },
  sectionCardOpen: {
    borderColor: '#3dba7e33',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontelScaling(16),
    paddingVertical: verticelScaling(16),
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontelScaling(12),
    flex: 1,
  },
  sectionNum: {
    color: '#3dba7e',
    fontSize: fontScaling(11),
    fontFamily: getFontFamily('SourGummy', '700'),
    letterSpacing: 0.5,
    minWidth: horizontelScaling(20),
  },
  sectionTitle: {
    color: '#e0e0e0',
    fontSize: fontScaling(14),
    fontFamily: getFontFamily('SourGummy', '500'),
    flex: 1,
  },
  sectionArrow: {
    color: '#444',
    fontSize: fontScaling(22),
    fontFamily: getFontFamily('SourGummy'),
  },
  sectionArrowOpen: {
    color: '#3dba7e',
  },
  sectionBody: {
    paddingHorizontal: horizontelScaling(16),
    paddingBottom: verticelScaling(18),
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#242424',
    marginBottom: verticelScaling(14),
  },
  sectionContent: {
    color: '#777',
    fontSize: fontScaling(13),
    fontFamily: getFontFamily('SourGummy'),
    lineHeight: verticelScaling(21),
  },

  // Footer
  footer: {
    textAlign: 'center',
    color: '#333',
    fontSize: fontScaling(11),
    fontFamily: getFontFamily('SourGummy'),
    marginTop: verticelScaling(16),
  },
});

export default TermsScreen;