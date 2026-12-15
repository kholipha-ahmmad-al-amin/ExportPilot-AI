import React, { useState, useRef, useEffect } from 'react';
import {useNavigate, useLocation} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {redactBangladeshPii} from '../utils/piiRedactor';
import {queryBrowserTradeAdvisor, detectChatWidgets, ChatWidgetKind} from '../utils/browserTradeAdvisor';
import {CarbonCalculatorWidget} from './chatWidgets/CarbonCalculatorWidget';
import {IncotermsCompareWidget} from './chatWidgets/IncotermsCompareWidget';
import {LcRiskCheckerWidget} from './chatWidgets/LcRiskCheckerWidget';
import {X, Send, Bot, ShieldCheck, Loader2, Mic, MicOff, Zap, LogIn, Volume2} from 'lucide-react';
import {GlassButton} from '@/components/liquid-glass';
import {BN} from '../data/bnStrings';
import {getLanguageMeta} from '../data/languages';
import {chatCharState, chatSuggestions, detectChatIntent, escalationPath, groundedDisclaimer, maskPii, plainSpeechText} from '../lib/ux';
import {ChatSuggestionChips} from './ui/ux-primitives';
import {ChatMarkdown} from './chat/ChatMarkdown';
import {cleanChatReply, detectReplyLanguage} from '../lib/chatReply';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  strategySummary?: string;
  riskFactors?: string[];
  suggestedCounter?: string;
  modelUsed?: string;
  piiRedacted?: number;
  widgets?: ChatWidgetKind[];
}

// Categorized starter suggestions
const SUGGESTION_CATEGORIES = [
  {
    id: 'ecosystem',
    name_bn: 'ইকোসিস্টেম ও মূল্য',
    name_en: 'Ecosystem & Pricing',
    questions: [
      {
        bn: 'ExportPilot-এর মূল্য কত? মাসে ১,০০০ টাকা ও চালানের ১ শতাংশ ফি কীভাবে কাজ করে?',
        en: 'What does ExportPilot cost? How do 1,000 BDT per month plus a 1% on a successful shipment work?',
      },
      {
        bn: 'ক্যাটালগে কয়টি খাত ও নিচ আছে? তাজা সবজি কয়টি?',
        en: 'How many sectors and niches are in the catalog, and how many are fresh vegetables?',
      },
      {
        bn: 'আনারসের পাতার আঁশ আর পাটের আঁশ কি একই জিনিস? তাজা সবজি ও আলুর পণ্য কোথায় পাব?',
        en: 'Is pineapple leaf fiber the same as jute fiber, and where do fresh vegetables and potato products fit?',
      },
      {
        bn: 'ছয়টি ব্যবহারকারী রোল কী কী, অ্যাডমিন কি এই গণনায় আছে? উৎপাদক হিসেবে গ্রুপ চালানে কীভাবে যোগ দেব?',
        en: 'What are the 6 user roles, is admin counted among them, and how does a producer join a group shipment?',
      },
    ],
  },
  {
    id: 'popular',
    name_bn: 'জনপ্রিয় প্রশ্ন',
    name_en: 'Popular',
    questions: [
      {
        bn: 'জার্মানিতে জুট ব্যাগের বর্তমান শুল্ক সুবিধা কী?',
        en: 'What is the tariff duty for jute bags in Germany?',
      },
      {
        bn: 'ইইউ সিবিএএম (CBAM) কার্বন ট্যাক্স থেকে কীভাবে ছাড় পাব?',
        en: 'How do I ensure compliance under EU CBAM carbon rules?',
      },
      {
        bn: 'বায়ার ওপেন অ্যাকাউন্ট চাইছে, আমার ঝুঁকি ও করণীয় কী?',
        en: 'Buyer is demanding Open Account. What are my risks?',
      },
      {
        bn: 'চট্টগ্রাম বন্দর থেকে ২০ ফুট কনটেইনারের চার্জ কত?',
        en: 'What are the charges for a 20ft container at Chattogram Port?',
      },
    ],
  },
  {
    id: 'jute_rmg',
    name_bn: 'পাট ও পোশাক',
    name_en: 'Jute & RMG',
    questions: [
      {
        bn: 'জার্মানিতে জুট ব্যাগের বর্তমান শুল্ক সুবিধা কী?',
        en: 'What is the tariff duty for jute bags in Germany?',
      },
      {
        bn: 'ইউকে DCTS স্কিমে ডেনিম রপ্তানির নিয়ম ও শুল্ক কী?',
        en: 'What are the tariff rules for denim under UK DCTS?',
      },
      {
        bn: 'সাভার থেকে জুট ব্যাগ সরাসরি রপ্তানিতে কত মার্জিন লাভ হয়?',
        en: 'What is the direct export margin gain for jute bags from Savar?',
      },
    ],
  },
  {
    id: 'cbam',
    name_bn: 'কার্বন ও সিবিএএম',
    name_en: 'CBAM & Carbon',
    questions: [
      {
        bn: 'ইইউ সিবিএএম (CBAM) কার্বন ট্যাক্স থেকে কীভাবে ছাড় পাব?',
        en: 'How do I ensure compliance under EU CBAM carbon rules?',
      },
      {
        bn: 'কারখানার বিদ্যুৎ বিল থেকে Scope 2 কার্বন হিসাব কেমন?',
        en: 'How do I calculate Scope 2 emissions from factory electricity?',
      },
      {
        bn: 'রুফটপ সোলার প্যানেল বসালে সিবিএএম ট্যাক্স কতটা কমবে?',
        en: 'How much can rooftop solar reduce EU CBAM liability?',
      },
    ],
  },
  {
    id: 'payment',
    name_bn: 'পেমেন্ট ও এলসি',
    name_en: 'Payment & LC',
    questions: [
      {
        bn: 'বায়ার ওপেন অ্যাকাউন্ট চাইছে, আমার ঝুঁকি ও করণীয় কী?',
        en: 'Buyer is demanding Open Account. What are my risks?',
      },
      {
        bn: 'কনফার্মড এলসি বনাম ইউপাস (UPAS) এলসি পার্থক্য কী?',
        en: 'What is the difference between Confirmed LC and UPAS LC?',
      },
      {
        bn: 'FOB চট্টগ্রাম ইনকোটার্মসে রপ্তানিকারকের দায়িত্ব কী কী?',
        en: 'What are the exporter obligations under FOB Chattogram Incoterms?',
      },
    ],
  },
  {
    id: 'port_logistics',
    name_bn: 'বন্দর ও লজিস্টিকস',
    name_en: 'Port & Freight',
    questions: [
      {
        bn: 'চট্টগ্রাম বন্দর থেকে ২০ ফুট কনটেইনারের চার্জ কত?',
        en: 'What are the charges for a 20ft container at Chattogram Port?',
      },
      {
        bn: 'সাভার ও গাজীপুর থেকে চট্টগ্রাম বন্দর পর্যন্ত ট্রাক ভাড়া কত?',
        en: 'What is the trucking freight from Savar/Gazipur to Chattogram Port?',
      },
      {
        bn: 'পিক সিজনে কনটেইনার জট ও ডিউরেজ এড়াতে কী কৌশল নেব?',
        en: 'How to avoid port congestion and demurrage charges during peak season?',
      },
    ],
  },
];

export const GlobalAiChatbot: React.FC = () => {
  const { user, lang, uiLang, t } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isClientMode = !user;
  // Voice transcription and neural TTS are open to all authenticated roles.
  const canUseVoice = !isClientMode;
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('for-you');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedback, setFeedback] = useState<Record<string, 'helpful' | 'not'>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const openerRef = useRef<Element | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  const speakAssistantReply = async (msgId: string, text: string) => {
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current = null;
    }
    if (speakingMsgId === msgId) {
      setSpeakingMsgId(null);
      return;
    }
    const plain = plainSpeechText(text);
    if (!plain) return;
    setSpeakingMsgId(msgId);
    if (!isClientMode) {
      try {
        const res = await fetch('/api/v1/voice/speak', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: plain.slice(0, 1800), language: uiLang }),
        });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          ttsAudioRef.current = audio;
          audio.onended = () => { URL.revokeObjectURL(url); setSpeakingMsgId(null); };
          audio.onerror = () => { URL.revokeObjectURL(url); setSpeakingMsgId(null); };
          await audio.play();
          return;
        }
      } catch {
        // Fall through to Web Speech API
      }
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(plain.slice(0, 1200));
        utter.lang = getLanguageMeta(uiLang).locale;
        utter.onend = () => setSpeakingMsgId(null);
        utter.onerror = () => setSpeakingMsgId(null);
        window.speechSynthesis.speak(utter);
        return;
      }
    } catch {}
    setSpeakingMsgId(null);
  };

  // Default welcome message on first open or user mode change
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: cleanChatReply(isClientMode
            ? t(
                'স্বাগতম আমি এক্সপোর্টপাইলট এআই ব্রাউজার ট্রেড অ্যাডভাইজার। ইউরোপ, যুক্তরাজ্য ও জাপানে সরাসরি রপ্তানির জন্য FOB দর, এলসি পেমেন্ট নিরাপত্তা, কিংবা ইইউ সিবিএএম (CBAM) কার্বন নিয়মাবলী সংক্রান্ত যেকোনো প্রশ্ন করতে পারেন। নিচে প্রস্তাবিত প্রশ্নগুলোতে ক্লিক করে অথবা আপনার প্রশ্ন লিখে তাৎক্ষণিক উত্তর পেতে পারেন।',
                'Welcome I am the ExportPilot Browser AI Trade Advisor. Ask me anything about FOB pricing, L/C payment security, EU CBAM carbon compliance, or direct export strategies to Europe, the UK, and Japan. Click any suggestion below or type your question for instant intelligence.'
              )
            : t(
                `স্বাগতম ${user?.full_name_bn || ''}! আমি এক্সপোর্টপাইলট এআই ট্রেড অ্যাডভাইজার। ইকোসিস্টেম, ক্যাটালগ, মূল্য, দর ও রপ্তানির কাগজ নিয়ে প্রশ্ন করতে পারেন। ডেমো তথ্য ডেমো হিসেবেই চিহ্নিত থাকবে।`,
                `Welcome${user?.full_name_bn ? ` ${user.full_name_bn}` : ''}! I am the ExportPilot AI Trade Advisor. Ask about the ecosystem, catalog, pricing, offers, and export papers. Demo data stays labelled demo.`
              )),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: isClientMode
            ? (lang === 'bn' ? 'ব্রাউজার এআই ইঞ্জিন (JavaScript, client-side)' : 'Browser AI Engine (JavaScript, client-side)')
            : 'Azure OpenAI (GPT-4.1-mini + Hybrid RAG)',
        },
      ]);
    }
  }, [user, isClientMode, lang, t, messages.length]);

  // Auto scroll to bottom
  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const stopAllAudio = () => {
    if (ttsAudioRef.current) { ttsAudioRef.current.pause(); ttsAudioRef.current = null; }
    try { window.speechSynthesis?.cancel(); } catch {}
    setSpeakingMsgId(null);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };
  const closeChat = () => {
    stopAllAudio();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
    setIsRecording(false);
    setIsOpen(false);
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
  };
  useEffect(() => {
    if (!isOpen) return undefined;
    openerRef.current = document.activeElement;
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') closeChat(); };
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
  useEffect(() => () => stopAllAudio(), []);

  // Voice recording toggle via Deepgram Nova-3
  const handleVoiceToggle = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const form = new FormData();
        form.append('audio', blob, 'chat_voice.webm');
        form.append('language', uiLang);

        try {
          const res = await fetch('/api/v1/voice/transcribe', {
            method: 'POST',
            credentials: 'include',
            body: form,
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.sanitized_transcript || data.transcript || '';
            if (text) {
              setInput(text);
            }
          } else {
            setMessages((prev) => [...prev, {
              id: `voice-err-${Date.now()}`,
              sender: 'assistant',
              text: t('কথা লেখা করা যায়নি। থামে কথা শেষ করে আবার চেষ্টা করুন।', 'Transcription failed. Stop speaking and try again.'),
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              modelUsed: t('ভয়েস ইঞজিন', 'Voice engine'),
            }]);
          }
        } catch {
          setMessages((prev) => [...prev, {
            id: `voice-net-${Date.now()}`,
            sender: 'assistant',
            text: t('কথা পরিকল্পনায় সংযোগ অসম্ভব।', 'The transcription service could not be reached.'),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            modelUsed: t('ভয়েস ইঞজিন', 'Voice engine'),
          }]);
        }
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setMessages((prev) => [...prev, {
        id: `mic-err-${Date.now()}`,
        sender: 'assistant',
        text: t('মাইক্রোফোনে অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংসে মাইক অনুমতি দিয়ে আবার চেষ্টা করুন।', 'Microphone permission was denied. Allow microphone access in browser settings and try again.'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: t('ভয়েস ইঞজিন', 'Voice engine'),
      }]);
    }
  };

  // Submit message:
  // Mode 1: Logged out (landing page / visitor) -> Pure client-side JavaScript engine (zero API cost, instant 0ms, 100% reliable)
  // Mode 2: Logged in (authenticated) -> Azure OpenAI GPT-4.1-mini + Hybrid RAG with graceful client-side fallback
  const handleSendMessage = async (queryText?: string) => {
    const rawText = (queryText || input).trim();
    if (!rawText || isLoading || chatCharState(rawText).over) return;
    const replyLanguage = detectReplyLanguage(rawText, uiLang);
    const advisorLang = replyLanguage === 'bn' ? 'bn' : 'en';
    const maskedInput = maskPii(rawText);
    const textToSend = maskedInput.text;
    const replyWidgets = detectChatWidgets(textToSend);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // MODE 1: Client-Side JavaScript System (Guest / Landing Page)
    if (isClientMode) {
      try {
        const resp = queryBrowserTradeAdvisor(textToSend, advisorLang);
        const assistantMessage: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: cleanChatReply(`${resp.reply}\n\n${groundedDisclaimer(advisorLang)} ${escalationPath(advisorLang, detectChatIntent(textToSend))}`),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          strategySummary: resp.strategySummary,
          riskFactors: resp.riskFactors,
          suggestedCounter: resp.suggestedCounter,
          modelUsed: resp.modelUsed,
          widgets: replyWidgets,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-err-${Date.now()}`,
            sender: 'assistant',
            text: t(
              'প্রশ্ন প্রক্রিয়াকরণে সমস্যা হয়েছে। অনুগ্রহ করে আবার প্রশ্নটি করুন।',
              'There was an issue processing your question. Please try again.'
            ),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            modelUsed: 'Browser Engine',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // MODE 2: Authenticated Azure OpenAI + Hybrid RAG (Logged-in workspace user)
    try {
      const outboundText = redactBangladeshPii(textToSend).redacted_text;
      const res = await fetch('/api/v1/azure-openai/negotiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          message: outboundText,
          language: replyLanguage,
          deal_context: {
            commodity: 'Bangladeshi Export Commodities (RMG, Jute, Leather, Ceramics)',
            target_price: 'Market Benchmarks',
            incoterm: 'FOB Chattogram Port (Incoterms 2020)',
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMessage: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: cleanChatReply(data.reply || data.advice || data.message || ''),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          strategySummary: cleanChatReply(data.strategy_summary || ''),
          riskFactors: Array.isArray(data.risk_factors) ? data.risk_factors.map((r: string) => cleanChatReply(r)) : data.risk_factors,
          suggestedCounter: cleanChatReply(data.suggested_counter_offer || ''),
          modelUsed: data.model_used || 'Azure OpenAI (GPT-4.1-mini + Hybrid RAG)',
          piiRedacted: typeof data.pii_redacted_count === 'number' ? data.pii_redacted_count : undefined,
          widgets: replyWidgets,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        // Fall back gracefully to client-side engine if backend returns an error or 401
        const fallback = queryBrowserTradeAdvisor(textToSend, advisorLang);
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: 'assistant',
            text: cleanChatReply(`${fallback.reply}\n\n${groundedDisclaimer(advisorLang)} ${escalationPath(advisorLang, detectChatIntent(textToSend))}`),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            strategySummary: fallback.strategySummary,
            riskFactors: fallback.riskFactors,
            suggestedCounter: fallback.suggestedCounter,
            modelUsed: `${fallback.modelUsed} (${t('অফলাইন ব্যাকআপ', 'Offline Backup')})`,
            widgets: replyWidgets,
          },
        ]);
      }
    } catch {
      // Graceful fallback on network glitch
      const fallback = queryBrowserTradeAdvisor(textToSend, advisorLang);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: cleanChatReply(`${fallback.reply}\n\n${groundedDisclaimer(advisorLang)} ${escalationPath(advisorLang, detectChatIntent(textToSend))}`),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          strategySummary: fallback.strategySummary,
          riskFactors: fallback.riskFactors,
          suggestedCounter: fallback.suggestedCounter,
          modelUsed: `${fallback.modelUsed} (${t('অফলাইন ব্যাকআপ', 'Offline Backup')})`,
          widgets: replyWidgets,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const forYouQuestions = chatSuggestions(user?.role, location.pathname);
  const currentQuestions = activeCategory === 'for-you' ? forYouQuestions : SUGGESTION_CATEGORIES.find((c) => c.id === activeCategory)?.questions || [];

  return (
    <>
      {/* Floating Action Trigger Button */}
      {!isOpen && location.pathname !== "/" && (
        <GlassButton
          type="button"
          size="lg"
          material="tinted"
          onClick={() => setIsOpen(true)}
          title={t('এআই ট্রেড অ্যাডভাইজার চ্যাটবট', 'AI Trade Advisor Chatbot')}
          aria-label={t('এআই ট্রেড অ্যাডভাইজার চ্যাটবট', 'AI Trade Advisor Chatbot')}
          icon={<Bot className="size-5" aria-hidden="true" />}
          className="shell-float fixed end-4 z-50 !size-12 !px-0 bg-[var(--color-accent)] text-[var(--color-accent-ink)] md:end-6"
        />
      )}

      {/* Slide-out Interactive Chat Drawer */}
      {isOpen && (
        <div role="dialog" aria-label={t('এক্সপোর্টপাইলট এআই অ্যাডভাইজার', 'ExportPilot AI Advisor')} className="shell-float fixed inset-x-2 md:start-auto md:end-6 z-50 md:w-[420px] lg:w-[440px] 2xl:w-[480px] h-[min(40rem,calc(100dvh-var(--shell-float)-0.75rem))] max-h-[calc(100dvh-var(--shell-float)-0.75rem)] rounded-2xl md:rounded-3xl border border-[var(--color-rule)] bg-[var(--color-paper-card)] shadow-[var(--shadow-card-hover)] flex flex-col overflow-hidden motion-safe:animate-fade-in font-sans">
          
          {/* Header */}
          <div className="p-4 bg-[var(--color-night-panel)] text-[var(--color-on-dark)] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-semibold font-bangla flex items-center gap-1.5">
                  <span>{t('এক্সপোর্টপাইলট এআই অ্যাডভাইজার', 'ExportPilot AI Advisor')}</span>
                  <span className="text-[10px] bg-white/15 px-1.5 py-0.5 rounded-md font-mono">
                    {isClientMode ? (lang === 'bn' ? 'ব্রাউজার এআই' : 'Browser AI') : 'GPT-4.1-mini, RAG'}
                  </span>
                </h3>
                <p className="text-[10px] text-[var(--color-on-dark-muted)] font-bangla flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[var(--color-accent-strong)]" />
                  <span>
                    {isClientMode
                      ? t('ইনস্ট্যান্ট ব্রাউজার ইঞ্জিন, কোনো লগইন লাগবে না', 'Instant browser engine, no login required')
                      : t('সাধারণ তথ্য, কাজের আগে যাচাই করুন', 'General information, check before acting')}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeChat}
              aria-label={t('চ্য়াট বন্ধ করুন', 'Close chat')}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl hover:bg-white/10 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Guest notification banner */}
          {isClientMode && (
            <div className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between text-[11px] text-emerald-800 dark:text-emerald-300 font-bangla">
              <span className="flex items-center gap-1.5 truncate">
                <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{t('ব্রাউজার মোড: ইনস্ট্যান্ট উত্তর। লাইভ বায়ার ডিল নেগোশিয়েশনের জন্য:', 'Browser mode: Instant replies. For live deal negotiation: ')}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/login');
                }}
                className="inline-flex items-center gap-1 font-semibold text-[var(--color-accent-strong)] dark:text-[var(--color-accent)] hover:underline shrink-0 ms-1.5"
              >
                <LogIn className="w-3 h-3" />
                <span>{t('লগইন করুন', 'Log in')}</span>
              </button>
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5" aria-live="polite">
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                >
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                    <span>{isUser ? t('আপনি', 'You') : t('ট্রেড অ্যাডভাইজার', 'Trade Advisor')}</span>
                    <span>{m.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-[92%] p-3.5 rounded-2xl text-xs leading-relaxed font-bangla shadow-sm ${
                      isUser
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)] rounded-ee-sm'
                        : 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 rounded-es-sm border border-slate-200 dark:border-slate-700/80'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{m.text}</p>
                    ) : (
                      <>
                        <ChatMarkdown content={m.text} onNavigate={(path) => navigate(path)} />
                        {m.widgets && m.widgets.length > 0 && (
                          <div className="space-y-2">
                            {m.widgets.map((w) =>
                              w === 'carbon-calculator' ? <CarbonCalculatorWidget key={w} /> :
                              w === 'incoterms-compare' ? <IncotermsCompareWidget key={w} /> :
                              <LcRiskCheckerWidget key={w} />
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {m.riskFactors && m.riskFactors.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-700/80 space-y-1 text-[11px]">
                        <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          {t('ঝুঁকি সতর্কতা:', 'Risk Warnings:')}
                        </span>
                        <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-300">
                          {m.riskFactors.map((r, idx) => (
                            <li key={idx}>{cleanChatReply(r)}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {m.modelUsed && (
                      <div className="mt-2.5 pt-1 text-[9px] text-slate-400 dark:text-slate-500 flex items-center justify-between gap-2">
                        <span className="truncate">{t('ইঞ্জিন', 'Engine')}: {m.modelUsed}{typeof m.piiRedacted === 'number' && m.piiRedacted > 0 ? `, ${m.piiRedacted} ${t('টি মাস্ক', 'masked')}` : ''}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => void speakAssistantReply(m.id, m.text)}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                              aria-label={t(BN['voice_reply_bn'] || 'Listen', 'Listen')}
                            >
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                              <span>{speakingMsgId === m.id ? t(BN['playing_audio_bn'] || 'Playing audio...', 'Playing audio...') : t(BN['voice_reply_bn'] || 'Listen', 'Listen')}</span>
                            </button>
                          )}
                          <span className="text-emerald-500 dark:text-emerald-400 font-sans">
                            {t('কাজের আগে উৎস যাচাই করুন', 'Check the source before acting')}
                          </span>
                        </div>
                      </div>
                    )}
                    {!isUser && m.id !== 'welcome' && (
                      <div className="mt-2 flex gap-2">
                        {(['helpful','not'] as const).map((kind) => (
                          <button key={kind} type="button" aria-pressed={feedback[m.id] === kind}
                            onClick={() => setFeedback((prev) => ({...prev, [m.id]: kind}))}
                            className="min-h-11 rounded-lg border border-slate-300 px-3 text-xs font-semibold disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-emerald-700">
                            {kind === 'helpful' ? t('কাজে লেগেছে','Helpful') : t('কাজে লাগেনি','Not helpful')}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2.5 p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 font-bangla shadow-sm">
                <Loader2 className="w-4 h-4 motion-safe:animate-spin text-[var(--color-accent)] shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">
                    {isClientMode
                      ? t('ব্রাউজার ট্রেড ইন্টেলিজেন্স বিশ্লেষণ সম্পন্ন হচ্ছে...', 'Analyzing via Browser Trade Intelligence...')
                      : t('ট্রেড প্যারামিটার ও হাইব্রিড RAG অ্যানালাইসিস সম্পন্ন হচ্ছে...', 'Retrieving trade parameters via Hybrid RAG...')}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {isClientMode
                      ? (lang === 'bn' ? 'ব্রাউজার জাভাস্ক্রিপ্ট ইঞ্জিন, ০ মিলি-সেকেন্ড' : 'Browser JavaScript Engine, 0ms latency')
                      : 'Azure OpenAI GPT-4.1-mini, WCO HS, Port Logistics'}
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Interactive Suggestion Chips Panel */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-2.5 shrink-0 space-y-2">
            {/* Category selection tabs */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1 text-[10px] font-bangla">
              {[{id:'for-you',name_bn:'আপনার জন্য',name_en:'For you'}, ...SUGGESTION_CATEGORIES].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/60'
                  }`}
                >
                  {t(cat.name_bn, cat.name_en)}
                </button>
              ))}
            </div>

            {/* Clickable Question Chips */}
            {activeCategory === 'for-you' ? (
              <ChatSuggestionChips items={currentQuestions} lang={lang} disabled={isLoading} onPick={(text) => handleSendMessage(text)} />
            ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {currentQuestions.map((q, idx) => (
                <button key={idx} type="button" disabled={isLoading}
                  onClick={() => handleSendMessage(lang === 'bn' ? q.bn : q.en)}
                  className="min-h-11 px-3 py-2 rounded-xl bg-[var(--color-paper-card)] border border-[var(--color-rule)] text-sm text-[var(--color-neutral)] font-bangla text-start shrink-0 max-w-[260px] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-emerald-700"
                  title={t(q.bn, q.en)}>{t(q.bn, q.en)}</button>
              ))}
            </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500">{t('ব্যক্তিগত নম্বর লিখবেন না, লিখলে মাস্ক হবে।', 'Do not type personal numbers. They will be masked.')}</p>
              <button type="button" onClick={() => { setMessages([]); setFeedback({}); }}
                className="min-h-11 shrink-0 rounded-lg px-2 text-sm font-semibold text-slate-600 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-700">
                {t('চ্যাট মুছুন', 'Clear chat')}</button>
            </div>
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0">
            {canUseVoice && (
            <button
              type="button"
              onClick={handleVoiceToggle}
              aria-label={isRecording ? t('রেকর্ডিং বন্ধ করুন', 'Stop recording') : t('কথা শুরু করুন', 'Start voice input')}
              title={t('কথ্য বাংলায় বলুন (Deepgram Nova-3)', 'Voice in Bangla (Deepgram Nova-3)')}
              className={`p-2.5 rounded-xl border transition-colors flex items-center justify-center shrink-0 ${
                isRecording
                  ? 'bg-[var(--color-rose)] text-white border-[var(--color-rose)] motion-safe:animate-pulse ring-2 ring-[var(--color-rose)]/40'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            )}

            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              aria-label={t('বাণিজ্য প্রশ্ন লিখুন', 'Type a trade question')}
              disabled={isLoading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
              }}
              placeholder={
                isRecording
                  ? t('শুনছি... বাংলায় বলুন...', 'Listening... speak now...')
                  : t('আন্তর্জাতিক বাণিজ্য সম্পর্কে প্রশ্ন করুন...', 'Ask trade questions...')
              }
              className="flex-1 resize-none text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-bangla"
            />

            <button
              type="button"
              disabled={isLoading || !input.trim() || chatCharState(input).over}
              onClick={() => handleSendMessage()}
              aria-label={t('প্রশ্ন পাঠান', 'Send question')}
              className="btn-primary text-xs p-2.5 rounded-xl flex items-center justify-center disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
            <span className="sr-only" aria-live="polite">{chatCharState(input).remaining}</span>
          </div>
          <p className="px-3 pb-2 text-right text-xs text-slate-400">{chatCharState(input).count} / 1000</p>

        </div>
      )}
    </>
  );
};
