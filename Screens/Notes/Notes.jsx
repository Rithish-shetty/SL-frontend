/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Keyboard,
  Animated,
  ScrollView,
  Modal,
  TextInput,
  PanResponder,
  Alert,
  Vibration,
} from 'react-native';
import {
  Trash2, Search, X, Pin, PinOff,
  ChevronDown, StickyNote,
} from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addNotes, removeNotes, togglePinNote } from '../../Redux/Reducers/notes';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import Header from '../../Component/Header/Header';
import Input from '../../Component/Input/Input';
import Home from '../Home/Home';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

const adUnitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

const MAX_CHARS = 500;

const SUBJECTS = [
  { label: 'All',     emoji: '📚' },
  { label: 'General', emoji: '📝' },
  { label: 'Math',    emoji: '📐' },
  { label: 'Science', emoji: '🔬' },
  { label: 'History', emoji: '📜' },
  { label: 'English', emoji: '✍️' },
  { label: 'CS',      emoji: '💻' },
];

const SUBJECT_COLORS = {
  General: '#8A8AA0',
  Math:    '#10A37F',
  Science: '#00D4FF',
  History: '#F5A623',
  English: '#FF6B9D',
  CS:      '#A78BFA',
};

const formatDate = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// SwipeableNoteCard
// ─────────────────────────────────────────────────────────────────────────────
const SwipeableNoteCard = ({ item, onDelete, onTogglePin, index }) => {
  const translateX  = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardScale   = useRef(new Animated.Value(0.94)).current;
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1, duration: 320,
        delay: Math.min(index * 55, 400), useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1, tension: 80, friction: 8,
        delay: Math.min(index * 55, 400), useNativeDriver: true,
      }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const panResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 8 && Math.abs(g.dy) < 15,
    onPanResponderMove: (_, g) => {
      if (g.dx < 0) translateX.setValue(Math.max(g.dx, -90));
    },
    onPanResponderRelease: (_, g) => {
      if (g.dx < -55) {
        Animated.spring(translateX, { toValue: -82, useNativeDriver: true }).start();
      } else {
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      }
    },
  })).current;

  const closeSwipe = () =>
    Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();

  const confirmDelete = () => {
    Vibration.vibrate(40);
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel',  style: 'cancel',     onPress: closeSwipe },
        { text: 'Delete',  style: 'destructive', onPress: () => onDelete(item.id) },
      ],
    );
  };

  const subColor  = SUBJECT_COLORS[item.subject ?? 'General'] ?? '#8A8AA0';
  const subEmoji  = SUBJECTS.find(s => s.label === (item.subject ?? 'General'))?.emoji ?? '📝';
  const wordCount = item.text.trim().split(/\s+/).filter(Boolean).length;
  const isLong    = item.text.length > 160;

  return (
    <Animated.View style={{
      opacity: cardOpacity,
      transform: [{ scale: cardScale }],
      marginBottom: verticelScaling(10),
    }}>

      {/* Delete action behind card */}
      <View style={{
        position: 'absolute', right: 0, top: 0, bottom: 0,
        width: horizontelScaling(82),
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: verticelScaling(14),
        backgroundColor: '#ef444418',
      }}>
        <TouchableOpacity onPress={confirmDelete} style={{ alignItems: 'center' }}>
          <Trash2 color="#ef4444" size={verticelScaling(20)} strokeWidth={2} />
          <Text style={{
            color: '#ef4444',
            fontSize: fontScaling(10),
            marginTop: verticelScaling(3),
            fontFamily: getFontFamily('SourGummy', '600'),
          }}>
            Delete
          </Text>
        </TouchableOpacity>
      </View>

      {/* Swipeable card */}
      <Animated.View {...panResponder.panHandlers} style={{ transform: [{ translateX }] }}>
        <View style={{
          backgroundColor: '#141414',
          borderRadius: verticelScaling(14),
          padding: verticelScaling(14),
          borderWidth: 1,
          borderColor: `${subColor}22`,
          borderLeftColor: subColor,
        }}>

          {/* Header row */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: verticelScaling(10),
          }}>

            {/* Left: subject badge + pin badge */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: horizontelScaling(6),
              flex: 1,
            }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: horizontelScaling(4),
                backgroundColor: `${subColor}18`,
                borderRadius: verticelScaling(8),
                paddingHorizontal: horizontelScaling(8),
                paddingVertical: verticelScaling(3),
                borderWidth: 1,
                borderColor: `${subColor}35`,
              }}>
                <Text style={{ fontSize: fontScaling(10) }}>{subEmoji}</Text>
                <Text style={{
                  color: subColor,
                  fontSize: fontScaling(10),
                  fontFamily: getFontFamily('SourGummy', '700'),
                }}>
                  {item.subject ?? 'General'}
                </Text>
              </View>

              {item.pinned && (
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: horizontelScaling(3),
                  backgroundColor: '#F5A62318',
                  borderRadius: verticelScaling(8),
                  paddingHorizontal: horizontelScaling(6),
                  paddingVertical: verticelScaling(3),
                  borderWidth: 1,
                  borderColor: '#F5A62335',
                }}>
                  <Text style={{ fontSize: fontScaling(9) }}>📌</Text>
                  <Text style={{
                    color: '#F5A623',
                    fontSize: fontScaling(9),
                    fontFamily: getFontFamily('SourGummy', '600'),
                  }}>
                    Pinned
                  </Text>
                </View>
              )}
            </View>

            {/* Right: pin toggle + delete */}
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: horizontelScaling(20),
            }}>
              <TouchableOpacity
                onPress={() => onTogglePin(item.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                {item.pinned
                  ? <PinOff color="#F5A623" size={verticelScaling(20)} strokeWidth={2} />
                  : <Pin    color="#444"    size={verticelScaling(20)} strokeWidth={2} />}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={confirmDelete}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Trash2 color="#ef4444" size={verticelScaling(20)} strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Note text */}
          <Text
            numberOfLines={expanded ? undefined : 4}
            style={{
              fontSize: fontScaling(15),
              lineHeight: verticelScaling(23),
              color: '#F0F0F0',
              fontFamily: getFontFamily('SourGummy', 'normal'),
            }}
          >
            {item.text}
          </Text>

          {/* Expand toggle */}
          {isLong && (
            <TouchableOpacity
              onPress={() => setExpanded(e => !e)}
              style={{ marginTop: verticelScaling(6) }}
            >
              <Text style={{
                color: subColor,
                fontSize: fontScaling(11),
                fontFamily: getFontFamily('SourGummy', '600'),
              }}>
                {expanded ? '▲  Show less' : '▼  Show more'}
              </Text>
            </TouchableOpacity>
          )}

          {/* Footer */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: verticelScaling(10),
            paddingTop: verticelScaling(8),
            borderTopWidth: 1,
            borderTopColor: '#222',
          }}>
            <Text style={{
              color: '#444',
              fontSize: fontScaling(10),
              fontFamily: getFontFamily('SourGummy', '400'),
            }}>
              {formatDate(item.createdAt)}
            </Text>
            <Text style={{
              color: '#333',
              fontSize: fontScaling(10),
              fontFamily: getFontFamily('SourGummy', '400'),
            }}>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </Text>
          </View>

        </View>
      </Animated.View>
    </Animated.View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SubjectPicker
// ─────────────────────────────────────────────────────────────────────────────
const SubjectPicker = ({ visible, selected, onSelect, onClose }) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <TouchableOpacity
      style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' }}
      activeOpacity={1}
      onPress={onClose}
    >
      <View style={{ flex: 1 }} />
      <View style={{
        backgroundColor: '#111',
        borderTopLeftRadius:  verticelScaling(24),
        borderTopRightRadius: verticelScaling(24),
        paddingHorizontal: horizontelScaling(20),
        paddingTop:        verticelScaling(20),
        paddingBottom:     verticelScaling(40),
      }}>
        <View style={{
          width: horizontelScaling(40),
          height: verticelScaling(4),
          backgroundColor: '#2a2a2a',
          borderRadius: verticelScaling(2),
          alignSelf: 'center',
          marginBottom: verticelScaling(20),
        }} />

        <Text style={{
          color: '#fff',
          fontSize: fontScaling(16),
          fontFamily: getFontFamily('SourGummy', '700'),
          textAlign: 'center',
          marginBottom: verticelScaling(16),
        }}>
          Tag Subject
        </Text>

        {SUBJECTS.filter(s => s.label !== 'All').map((s) => {
          const col    = SUBJECT_COLORS[s.label];
          const active = selected === s.label;
          return (
            <TouchableOpacity
              key={s.label}
              onPress={() => { onSelect(s.label); onClose(); }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: horizontelScaling(12),
                backgroundColor: active ? `${col}15` : '#1a1a1a',
                borderRadius: verticelScaling(12),
                padding: verticelScaling(13),
                marginBottom: verticelScaling(8),
                borderWidth: 1.5,
                borderColor: active ? col : '#222',
              }}
            >
              <Text style={{ fontSize: fontScaling(20) }}>{s.emoji}</Text>
              <Text style={{
                color: active ? col : '#C0C0C0',
                fontSize: fontScaling(15),
                fontFamily: getFontFamily('SourGummy', active ? '700' : '400'),
                flex: 1,
              }}>
                {s.label}
              </Text>
              {active && (
                <View style={{
                  width: horizontelScaling(20),
                  height: verticelScaling(20),
                  borderRadius: verticelScaling(10),
                  backgroundColor: col,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  <Text style={{
                    color: '#fff',
                    fontSize: fontScaling(12),
                    fontFamily: getFontFamily('SourGummy', '700'),
                  }}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </TouchableOpacity>
  </Modal>
);

// ─────────────────────────────────────────────────────────────────────────────
// SearchBar
// ─────────────────────────────────────────────────────────────────────────────
const SearchBar = ({ value, onChange, onClose }) => {
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: horizontelScaling(10),
      backgroundColor: '#1a1a1a',
      borderRadius: verticelScaling(12),
      paddingHorizontal: horizontelScaling(12),
      paddingVertical: verticelScaling(10),
      marginBottom: verticelScaling(6),
      borderWidth: 1,
      borderColor: '#2a2a2a',
    }}>
      <Search color="#555" size={verticelScaling(16)} strokeWidth={2} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChange}
        placeholder="Search notes…"
        placeholderTextColor="#444"
        style={{
          flex: 1,
          color: '#fff',
          fontSize: fontScaling(14),
          fontFamily: getFontFamily('SourGummy', 'normal'),
          padding: 0,
        }}
      />
      <TouchableOpacity onPress={onClose}>
        <X color="#555" size={verticelScaling(16)} strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// StatsStrip
// ─────────────────────────────────────────────────────────────────────────────
const StatsStrip = ({ notes }) => {
  const total  = notes.length;
  const pinned = notes.filter(n => n.pinned).length;

  return (
    <View style={{
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginBottom: verticelScaling(8),
      backgroundColor: '#111',
      borderRadius: verticelScaling(12),
      paddingVertical: verticelScaling(10),
      borderWidth: 1,
      borderColor: '#1e1e1e',
    }}>
      {[
        { label: 'Notes',  value: total,  color: '#10A37F' },
        { label: 'Pinned', value: pinned, color: '#F5A623' },
      ].map((s, i) => (
        <View key={s.label} style={{ alignItems: 'center', flex: 1 }}>
          {i !== 0 && (
            <View style={{
              position: 'absolute',
              left: 0, top: '15%', bottom: '15%',
              width: 1,
              backgroundColor: '#1e1e1e',
            }} />
          )}
          <Text style={{
            color: s.color,
            fontSize: fontScaling(20),
            fontFamily: getFontFamily('SourGummy', '700'),
          }}>
            {s.value}
          </Text>
          <Text style={{
            color: '#555',
            fontSize: fontScaling(10),
            fontFamily: getFontFamily('SourGummy', '400'),
            marginTop: verticelScaling(2),
          }}>
            {s.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Notes  (main screen)
// ─────────────────────────────────────────────────────────────────────────────
const Notes = ({ navigation }) => {
  const [currentNote,   setCurrentNote]   = useState('');
  const [activeSubject, setActiveSubject] = useState('All');
  const [noteSubject,   setNoteSubject]   = useState('General');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchQuery,   setSearchQuery]   = useState('');

  const dispatch = useDispatch();
  const notes    = useSelector(state => state.notesSlice.notes);
  const {isPro} = useSelector(state => state.subscriptionSlice);

  const listAnim  = useRef(new Animated.Value(0)).current;
  const inputAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(listAnim,  { toValue: 1, duration: 450, delay: 80,  useNativeDriver: true }),
      Animated.timing(inputAnim, { toValue: 1, duration: 450, delay: 200, useNativeDriver: true }),
    ]).start();
  }, []);

  const animStyle = (anim, y = 20) => ({
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }),
    }],
  });

  const handleTogglePin = (id) => {
    Vibration.vibrate(20);
    dispatch(togglePinNote({ id }));
  };

  const deleteNote = (id) => dispatch(removeNotes({ id }));

  const handleSaveNote = () => {
    if (currentNote.trim().length === 0) return;
    dispatch(addNotes({ text: currentNote.trim(), subject: noteSubject }));
    setCurrentNote('');
    Keyboard.dismiss();
  };

  // ── Filter + sort ─────────────────────────────────────────────────────────
  const filteredNotes = (() => {
    let list = [...notes];
    if (activeSubject !== 'All')
      list = list.filter(n => (n.subject ?? 'General') === activeSubject);
    if (searchQuery.trim())
      list = list.filter(n =>
        n.text.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    list.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return  1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return list;
  })();

  const countFor = (label) =>
    label === 'All'
      ? notes.length
      : notes.filter(n => (n.subject ?? 'General') === label).length;

  const subjectColor = SUBJECT_COLORS[noteSubject] ?? '#8A8AA0';
  const charRatio    = currentNote.length / MAX_CHARS;
  const charColor    = charRatio > 0.9 ? '#ef4444' : charRatio > 0.7 ? '#F5A623' : '#555';

  // ── ListHeaderComponent — search bar + stats + subject tabs ───────────────
  const ListHeader = (
    <>
      {/* Search bar row */}
      {!searchOpen ? (
        <TouchableOpacity
          onPress={() => setSearchOpen(true)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: horizontelScaling(8),
            marginBottom: verticelScaling(8),
            backgroundColor: '#1a1a1a',
            borderRadius: verticelScaling(12),
            paddingHorizontal: horizontelScaling(12),
            paddingVertical: verticelScaling(10),
            borderWidth: 1,
            borderColor: '#2a2a2a',
          }}
        >
          <Search color="#444" size={verticelScaling(15)} strokeWidth={2} />
          <Text style={{
            color: '#444',
            fontSize: fontScaling(13),
            fontFamily: getFontFamily('SourGummy', '400'),
          }}>
            Search notes…
          </Text>
        </TouchableOpacity>
      ) : (
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onClose={() => { setSearchOpen(false); setSearchQuery(''); }}
        />
      )}

      {/* Stats strip */}
      {!searchOpen && <StatsStrip notes={notes} />}

      {/* Subject tabs */}
      <Animated.View style={[animStyle(listAnim, 10), { marginHorizontal: -horizontelScaling(14) }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: horizontelScaling(14),
            paddingVertical:   verticelScaling(8),
            gap: horizontelScaling(7),
          }}
        >
          {SUBJECTS.map((s) => {
            const active = activeSubject === s.label;
            const count  = countFor(s.label);
            return (
              <TouchableOpacity
                key={s.label}
                onPress={() => setActiveSubject(s.label)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: horizontelScaling(5),
                  backgroundColor: active ? '#10A37F' : '#1a1a1a',
                  borderRadius: verticelScaling(20),
                  paddingHorizontal: horizontelScaling(13),
                  paddingVertical:   verticelScaling(7),
                  borderWidth: 1,
                  borderColor: active ? '#10A37F' : '#242424',
                }}
              >
                <Text style={{ fontSize: fontScaling(13) }}>{s.emoji}</Text>
                <Text style={{
                  color: active ? '#fff' : '#777',
                  fontSize: fontScaling(12),
                  fontFamily: getFontFamily('SourGummy', active ? '700' : '400'),
                }}>
                  {s.label}
                </Text>
                {count > 0 && (
                  <View style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.22)' : '#252525',
                    borderRadius: verticelScaling(10),
                    minWidth: horizontelScaling(17),
                    height: verticelScaling(17),
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: horizontelScaling(4),
                  }}>
                    <Text style={{
                      color: active ? '#fff' : '#555',
                      fontSize: fontScaling(9),
                      fontFamily: getFontFamily('SourGummy', '700'),
                    }}>
                      {count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </Animated.View>
    </>
  );

  return (
    <SafeAreaView style={GlobalStyle.bgColor}>
      <View style={{ flex: 1 }}>

        {/* Header — stays fixed */}
        <Header
          title="Notes"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        {/* Single FlatList that scrolls everything below the header */}
        <Animated.View style={[{ flex: 1 }, animStyle(listAnim, 20)]}>
          <FlatList
            data={filteredNotes}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{
              paddingHorizontal: horizontelScaling(14),
              paddingTop:    verticelScaling(4),
              paddingBottom: verticelScaling(100),
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={ListHeader}
            ListEmptyComponent={
              <View style={{
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: verticelScaling(70),
              }}>
                <View style={{
                  width:  horizontelScaling(80),
                  height: verticelScaling(80),
                  borderRadius: verticelScaling(40),
                  backgroundColor: '#161616',
                  borderWidth: 1,
                  borderColor: '#222',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: verticelScaling(16),
                }}>
                  {searchQuery
                    ? <Search     color="#333" size={verticelScaling(30)} strokeWidth={1.5} />
                    : <StickyNote color="#333" size={verticelScaling(30)} strokeWidth={1.5} />}
                </View>

                <Text style={{
                  fontSize: fontScaling(17),
                  color: '#fff',
                  marginBottom: verticelScaling(6),
                  fontFamily: getFontFamily('SourGummy', '600'),
                }}>
                  {searchQuery
                    ? 'No results found'
                    : activeSubject === 'All' ? 'No notes yet' : `No ${activeSubject} notes`}
                </Text>

                <Text style={{
                  fontSize: fontScaling(13),
                  color: '#555',
                  textAlign: 'center',
                  paddingHorizontal: horizontelScaling(30),
                  fontFamily: getFontFamily('SourGummy', '300'),
                }}>
                  {searchQuery
                    ? `Nothing matched "${searchQuery}"`
                    : activeSubject === 'All'
                      ? 'Tap below to capture your first thought'
                      : `Write a note and tag it as ${activeSubject}`}
                </Text>
              </View>
            }
            renderItem={({ item, index }) => (
              <SwipeableNoteCard
                item={item}
                index={index}
                onDelete={deleteNote}
                onTogglePin={handleTogglePin}
              />
            )}
          />
        </Animated.View>

        {/* Input area — pinned at bottom */}
        <Animated.View style={[{
          paddingHorizontal: horizontelScaling(14),
          paddingTop:    verticelScaling(10),
          paddingBottom: verticelScaling(8),
          borderTopWidth: 1,
          borderTopColor: '#161616',
          backgroundColor: '#0a0a0a',
        }, animStyle(inputAnim, 20)]}>

          {/* Subject selector + char counter */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: verticelScaling(8),
          }}>
            <TouchableOpacity
              onPress={() => setPickerVisible(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: horizontelScaling(6),
                borderRadius: verticelScaling(10),
                paddingHorizontal: horizontelScaling(10),
                paddingVertical:   verticelScaling(5),
              }}
            >
              <Text style={{ fontSize: fontScaling(13) }}>
                {SUBJECTS.find(s => s.label === noteSubject)?.emoji ?? '📝'}
              </Text>
              <Text style={{
                color: subjectColor,
                fontSize: fontScaling(12),
                fontFamily: getFontFamily('SourGummy', '700'),
              }}>
                {noteSubject}
              </Text>
              <ChevronDown color={subjectColor} size={verticelScaling(11)} strokeWidth={2.5} />
            </TouchableOpacity>

            {currentNote.length > 0 && (
              <Text style={{
                color: charColor,
                fontSize: fontScaling(11),
                fontFamily: getFontFamily('SourGummy', '400'),
              }}>
                {currentNote.length}/{MAX_CHARS}
              </Text>
            )}
          </View>

          <Input
            placeholder="Write your note here…"
            onChangeText={(t) => { if (t.length <= MAX_CHARS) setCurrentNote(t); }}
            value={currentNote}
            onPress={handleSaveNote}
          />
        </Animated.View>

        { !isPro && <BannerAd
          unitId={adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ networkExtras: { collapsible: 'bottom' } }}
        /> }
      </View>

      <SubjectPicker
        visible={pickerVisible}
        selected={noteSubject}
        onSelect={setNoteSubject}
        onClose={() => setPickerVisible(false)}
      />
    </SafeAreaView>
  );
};

export default Notes;