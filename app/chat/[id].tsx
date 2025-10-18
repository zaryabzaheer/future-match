import { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Send, AlertTriangle, Lightbulb, X } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Chat } from '@/types/database';
import { getRandomIcebreakers } from '@/utils/icebreakers';

const CONTACT_REGEX = /(\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b|@\w+|whatsapp|telegram|instagram|facebook|snapchat)/gi;

export default function ChatScreen() {
  const { id: matchId } = useLocalSearchParams();
  const { profile } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<Chat[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUserName, setOtherUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showIcebreakers, setShowIcebreakers] = useState(false);
  const [icebreakers, setIcebreakers] = useState<string[]>([]);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (profile && matchId) {
      loadChatData();
      setIcebreakers(getRandomIcebreakers(3));
      const subscription = subscribeToMessages();
      return () => {
        subscription?.unsubscribe();
      };
    }
  }, [profile, matchId]);

  const loadChatData = async () => {
    if (!profile || !matchId) return;

    try {
      const { data: match } = await supabase
        .from('matches')
        .select('user_id, target_user_id')
        .eq('id', matchId as string)
        .maybeSingle();

      if (!match) return;

      const otherUserId = match.user_id === profile.id ? match.target_user_id : match.user_id;

      const { data: otherProfile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', otherUserId)
        .maybeSingle();

      setOtherUserName(otherProfile?.full_name || 'User');

      const { data: chatMessages } = await supabase
        .from('chats')
        .select('*')
        .eq('match_id', matchId as string)
        .order('created_at', { ascending: true });

      setMessages(chatMessages || []);

      if (chatMessages && chatMessages.length === 0) {
        setShowIcebreakers(true);
      }

      await supabase
        .from('chats')
        .update({ is_read: true })
        .eq('match_id', matchId as string)
        .eq('receiver_id', profile.id);
    } catch (error) {
      console.error('Error loading chat:', error);
    }
  };

  const subscribeToMessages = () => {
    if (!matchId) return;

    const subscription = supabase
      .channel(`chat:${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chats',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Chat]);
          flatListRef.current?.scrollToEnd({ animated: true });
        }
      )
      .subscribe();

    return subscription;
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !profile || !matchId) return;

    const detectedContact = newMessage.match(CONTACT_REGEX);
    if (detectedContact) {
      Alert.alert(
        'Contact Information Blocked',
        'For your safety, sharing phone numbers, emails, or social media handles is not allowed. Please keep all communication within the app.',
        [{ text: 'OK' }]
      );
      return;
    }

    setLoading(true);
    try {
      const { data: match } = await supabase
        .from('matches')
        .select('user_id, target_user_id')
        .eq('id', matchId as string)
        .maybeSingle();

      if (!match) throw new Error('Match not found');

      const receiverId = match.user_id === profile.id ? match.target_user_id : match.user_id;

      const { error } = await supabase.from('chats').insert({
        match_id: matchId as string,
        sender_id: profile.id,
        receiver_id: receiverId,
        message_text: newMessage.trim(),
        is_family_visible: false,
      });

      if (error) throw error;

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Chat }) => {
    const isOwn = item.sender_id === profile?.id;

    return (
      <View style={[styles.messageContainer, isOwn && styles.messageContainerOwn]}>
        <View style={[styles.messageBubble, isOwn ? styles.messageBubbleOwn : styles.messageBubbleOther]}>
          <Text style={[styles.messageText, isOwn && styles.messageTextOwn]}>
            {item.message_text}
          </Text>
          <Text style={[styles.messageTime, isOwn && styles.messageTimeOwn]}>
            {formatTime(item.created_at)}
          </Text>
        </View>
        {item.is_moderated && (
          <View style={styles.moderationWarning}>
            <AlertTriangle size={12} color="#f59e0b" />
            <Text style={styles.moderationText}>Flagged</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{otherUserName}</Text>
        <View style={styles.headerRight} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.chatContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            messages.length === 0 ? (
              <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeTitle}>🤝 Start Your Conversation</Text>
                <Text style={styles.welcomeText}>
                  Begin your journey with meaningful conversation. Remember to keep it respectful and halal.
                </Text>
              </View>
            ) : null
          }
        />

        {showIcebreakers && (
          <View style={styles.icebreakersContainer}>
            <View style={styles.icebreakersHeader}>
              <Lightbulb size={18} color="#f59e0b" />
              <Text style={styles.icebreakersTitle}>Conversation Starters</Text>
              <TouchableOpacity onPress={() => setShowIcebreakers(false)}>
                <X size={18} color="#64748b" />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.icebreakersScroll}>
              {icebreakers.map((question, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.icebreakerCard}
                  onPress={() => {
                    setNewMessage(question);
                    setShowIcebreakers(false);
                  }}
                >
                  <Text style={styles.icebreakerText}>{question}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.inputContainer}>
          {!showIcebreakers && messages.length < 3 && (
            <TouchableOpacity
              style={styles.icebreakerButton}
              onPress={() => setShowIcebreakers(true)}
            >
              <Lightbulb size={16} color="#f59e0b" />
            </TouchableOpacity>
          )}
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#94a3b8"
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!newMessage.trim() || loading) && styles.sendButtonDisabled]}
            onPress={() => {
              handleSend();
              setShowIcebreakers(false);
            }}
            disabled={!newMessage.trim() || loading}
          >
            <Send size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  headerRight: {
    width: 32,
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    padding: 16,
  },
  messageContainer: {
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  messageContainerOwn: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  messageBubbleOwn: {
    backgroundColor: '#059669',
    borderBottomRightRadius: 4,
  },
  messageBubbleOther: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  messageText: {
    fontSize: 15,
    color: '#1e293b',
    lineHeight: 20,
  },
  messageTextOwn: {
    color: '#ffffff',
  },
  messageTime: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4,
  },
  messageTimeOwn: {
    color: '#d1fae5',
  },
  moderationWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  moderationText: {
    fontSize: 11,
    color: '#f59e0b',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1e293b',
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  welcomeContainer: {
    padding: 24,
    alignItems: 'center',
    marginTop: 40,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
  },
  icebreakersContainer: {
    backgroundColor: '#fef3c7',
    borderTopWidth: 1,
    borderTopColor: '#fcd34d',
    padding: 12,
  },
  icebreakersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  icebreakersTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
  },
  icebreakersScroll: {
    flexGrow: 0,
  },
  icebreakerCard: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 12,
    marginRight: 8,
    maxWidth: 200,
    borderWidth: 1,
    borderColor: '#fcd34d',
  },
  icebreakerText: {
    fontSize: 13,
    color: '#1e293b',
    lineHeight: 18,
  },
  icebreakerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -8,
  },
});
