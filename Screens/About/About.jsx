import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Modal,
  ToastAndroid,
  Image,
} from 'react-native';
import Header from '../../Component/Header/Header';
import Home from '../Home/Home';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

const REPORT_REASONS = [
  'App is crashing',
  'Feature not working',
  'Wrong AI response',
  'UI / Display issue',
  'Performance issue',
  'Other',
];

const InfoScreen = ({ navigation }) => {
  const appVersion = '1.0.0';
  const [reportModalVisible, setReportModalVisible] = useState(false);

  const handleEmail = () => Linking.openURL('mailto:support@nexias.com');
  const handlePrivacy = () =>  Linking.openURL('https://s-lpolicy.vercel.app/');
  const handleTerms = () => navigation.navigate('TermsScreen');

  const handleReportSubmit = async (reason) => {
    setReportModalVisible(false);

    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'origin': 'http://localhost',
        },
        body: JSON.stringify({
          service_id:  'service_xhm8e0p',
          template_id: 'template_76gn5ul',
          user_id:     'GxXabHQ58lllrn40E',
          accessToken: '7H_hiAV_gQLx6oeyyjh05',
          template_params: {
            reason,
            source: 'About Page',
            timestamp: new Date().toISOString(),
          },
        }),
      });

      if (response.ok) {
        ToastAndroid.show('Report submitted. Thank you!', ToastAndroid.SHORT);
      } else {
        const err = await response.text();
        console.error('EmailJS error:', err);
        ToastAndroid.show('Failed to submit report. Try again.', ToastAndroid.SHORT);
      }
    } catch (err) {
      console.error('EmailJS error:', err);
      ToastAndroid.show('Failed to submit report. Try again.', ToastAndroid.SHORT);
    }
  };

  return (
    <View style={[styles.container, GlobalStyle.bgColor]}>
      
      <Header
        title='About'
        subtitle='SmartLearn AI'
        onPress={() => navigation.navigate(Home)}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* App Identity Card */}
        <View style={styles.identityCard}>
 
          <Text style={styles.appName}>
            SmartLearn <Text style={styles.appNameGreen}>AI</Text>
          </Text>
          <Text style={styles.appTagline}>Your AI-Powered Study Companion</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Version {appVersion}</Text>
          </View>
        </View>

        {/* Features Section */}
        <Text style={styles.sectionLabel}>FEATURES</Text>
        <View style={styles.card}>
          {[
              { icon: '🤖', title: 'AI Tutors',          desc: 'Chat with specialized tutors for Math, Science, History & more' },
              { icon: '🧠', title: 'The IQ Lab',          desc: 'Learn from legendary minds like Tesla, Aryabhata & Magnus Carlsen' },
              { icon: '📑', title: 'Flashcard Generator', desc: 'Paste any study material and generate flashcards instantly' },
              { icon: '📝', title: 'Quiz Mode',           desc: 'Test your knowledge with AI-generated quizzes' },
              { icon: '🗒️', title: 'Notes',              desc: 'Save and organize your study notes locally on device' },
              { icon: '✅', title: 'Daily Tasks',         desc: 'Stay on track with your study schedule' },
              { icon: '🔔', title: 'Reminders',           desc: 'Never miss a study session' },
              { icon: '📓', title: 'Quiz from Notes',     desc: 'Paste your notes or textbook content and AI generates quiz questions specifically from your material' },
              { icon: '📊', title: 'Progress',            desc: 'Track your level, study streak and daily activity — flashcards, quizzes, notes & more' },
              { icon: '📅', title: 'Study Planner',       desc: 'Plan your exams, track tasks and see how many days you have left to prepare' },
              { icon: '🐱', title: 'Oiia Oiia Cat',       desc: 'Drag the cat to unlock the hidden brain cell 🧠' },
          ].map((f, i) => (
            <View key={i} style={[styles.featureRow, i !== 0 && styles.featureRowBorder]}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Built With Section */}
        <Text style={styles.sectionLabel}>BUILT WITH</Text>
        <View style={styles.card}>
          {[
            { icon: '⚡', name: 'Google Gemini 2.5 Flash Lite', role: 'AI Engine' },
            { icon: '💳', name: 'RevenueCat', role: 'Subscription Management' },
            { icon: '✉️', name: 'EmailJS', role: 'Support & Reports' },
          ].map((t, i) => (
            <View key={i} style={[styles.techRow, i !== 0 && styles.featureRowBorder]}>
              <Text style={styles.techIcon}>{t.icon}</Text>
              <View>
                <Text style={styles.techName}>{t.name}</Text>
                <Text style={styles.techRole}>{t.role}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Legal Section */}
        <Text style={styles.sectionLabel}>LEGAL</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.linkRow} onPress={handlePrivacy}>
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.linkRow} onPress={handleTerms}>
            <Text style={styles.linkText}>Terms of Service</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Support Section */}
        <Text style={styles.sectionLabel}>SUPPORT</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.linkRow} onPress={handleEmail}>
            <Text style={styles.linkText}>Contact Us</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.linkRow} onPress={() => setReportModalVisible(true)}>
            <Text style={styles.linkText}>Report a Bug</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>Made with ❤️ by Rithish</Text>
        <Text style={styles.footerSub}>© 2026 Nexias. All rights reserved.</Text>

      </ScrollView>

      {/* Report Modal */}
      <Modal
        visible={reportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Report a Bug</Text>
            <Text style={styles.modalSubtitle}>What's the issue?</Text>

            {REPORT_REASONS.map((reason, i) => (
              <TouchableOpacity
                key={i}
                style={styles.reasonRow}
                onPress={() => handleReportSubmit(reason)}
              >
                <Text style={styles.reasonText}>{reason}</Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setReportModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },


  // Scroll
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 48,
  },

  // Identity card
  identityCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: verticelScaling(16),
    padding: verticelScaling(28),
    alignItems: 'center',
    marginTop: verticelScaling(8),
    marginBottom: verticelScaling(24),
  },
  appIconPlaceholder: {
    width: horizontelScaling(72),
    height: verticelScaling(72),
    borderRadius: verticelScaling(18),
    backgroundColor: '#2a2a2a',
    borderWidth: 1.5,
    borderColor: '#3dba7e',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticelScaling(14),
  },
  appIconText: {
    color: '#3dba7e',
    fontSize: fontScaling(24),
    fontFamily: getFontFamily("SourGummy", "700"),
  },
  appName: {
    fontSize: fontScaling(26),
    fontFamily: getFontFamily("SourGummy", "700"),
    color: '#fff',
    marginBottom: verticelScaling(6),
  },
  appNameGreen: {
    color: '#3dba7e',
  },
  appTagline: {
    color: '#777',
    fontSize: fontScaling(13),
    marginBottom: verticelScaling(14),
    fontFamily: getFontFamily("SourGummy"),
  },
  versionBadge: {
    backgroundColor: '#2a2a2a',
    borderRadius: verticelScaling(20),
    paddingHorizontal: horizontelScaling(14),
    paddingVertical: verticelScaling(5),
  },
  versionText: {
    color: '#888',
    fontSize: fontScaling(12),
    fontFamily: getFontFamily("SourGummy", 700),
  },

  // Section label
  sectionLabel: {
    color: '#555',
    fontSize: fontScaling(11),
    fontFamily: getFontFamily("SourGummy", '700'),
    letterSpacing: 1.5,
    marginBottom: verticelScaling(8),
    marginLeft: horizontelScaling(4),
  },

  // Card
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: verticelScaling(16),
    marginBottom: verticelScaling(24),
    overflow: 'hidden',
  },

  // Feature rows
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: verticelScaling(16),
    gap: verticelScaling(14),
  },
  featureRowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#242424',
  },
  featureIcon: {
    fontSize: fontScaling(22),
    width: horizontelScaling(32),
    textAlign: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    color: '#fff',
    fontSize: fontScaling(14),
    fontFamily: getFontFamily("SourGummy", "500"),
    marginBottom: verticelScaling(2),
  },
  featureDesc: {
    color: '#666',
    fontSize: fontScaling(12),
    lineHeight: verticelScaling(17),
    fontFamily: getFontFamily("SourGummy"),

  },

  // Tech rows
  techRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: verticelScaling(16),
    gap: verticelScaling(14),
  },
  techIcon: {
    fontSize: fontScaling(20),
    width: horizontelScaling(32),
    textAlign: 'center',
  },
  techName: {
    color: '#ccc',
    fontSize: fontScaling(14),
    fontFamily: getFontFamily("SourGummy", "500"),
  },
  techRole: {
    color: '#555',
    fontSize: fontScaling(12),
    marginTop: verticelScaling(2),
    fontFamily: getFontFamily("SourGummy"),
  },

  // Link rows
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: verticelScaling(16),
  },
  linkText: {
    color: '#ddd',
    fontSize: fontScaling(14),
    fontFamily: getFontFamily("SourGummy", "500"),
  },
  chevron: {
    color: '#555',
    fontSize: fontScaling(20),
  },
  divider: {
    height: verticelScaling(1),
    backgroundColor: '#242424',
    marginHorizontal: horizontelScaling(16),
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: horizontelScaling(24),
    borderTopRightRadius: horizontelScaling(24),
    paddingHorizontal: horizontelScaling(16),
    paddingBottom: verticelScaling(36),
    paddingTop: verticelScaling(12),
  },
  modalHandle: {
    width: horizontelScaling(40),
    height: verticelScaling(4),
    backgroundColor: '#333',
    borderRadius: verticelScaling(2),
    alignSelf: 'center',
    marginBottom: verticelScaling(20),
  },
  modalTitle: {
    color: '#fff',
    fontSize: fontScaling(18),
    fontFamily: getFontFamily("SourGummy", "500"),
    marginBottom: verticelScaling(4),
    textAlign: 'center',
  },
  modalSubtitle: {
    color: '#555',
    fontSize: fontScaling(13),
    textAlign: 'center',
    marginBottom: verticelScaling(20),
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#242424',
    borderRadius: verticelScaling(12),
    padding: verticelScaling(15),
    marginBottom: verticelScaling(8),
  },
  reasonText: {
    color: '#ddd',
    fontSize: fontScaling(14),
    fontFamily: getFontFamily("SourGummy", "500"),
  },
  cancelBtn: {
    marginTop: verticelScaling(8),
    backgroundColor: '#2a2a2a',
    borderRadius: verticelScaling(12),
    padding: verticelScaling(15),
    alignItems: 'center',
  },
  cancelText: {
    color: '#888',
    fontSize: fontScaling(14),
    fontFamily: getFontFamily("SourGummy", "500"),
  },

  // Footer
  footer: {
    textAlign: 'center',
    color: '#444',
    fontSize: fontScaling(13),
    marginTop: verticelScaling(8),
    marginBottom: verticelScaling(4),
    fontFamily: getFontFamily("SourGummy", "500"),

  },
  footerSub: {
    textAlign: 'center',
    color: '#333',
    fontSize: fontScaling(11),
    marginBottom: verticelScaling(8),
    fontFamily: getFontFamily("SourGummy", "500"),

  },
});

export default InfoScreen;