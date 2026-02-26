// =============================================================================
// User Quiz Page
// =============================================================================

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/common/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { getQuestions } from '@/lib/services/questionService';
import {
  startQuizSession,
  submitAnswer,
  completeQuizSession,
  abandonQuizSession,
  getActiveSession,
} from '@/lib/services/quizService';
import type { Question } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Mail,
  MessageSquare,
  Globe,
  Share2,
  ArrowLeft,
  ArrowRight,
  Flag,
  PlayCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const QUESTION_TIME = 60; // seconds per question

export function Quiz() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [score, setScore] = useState({ correct: 0, wrong: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isStarted, setIsStarted] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    loadQuestions();
    checkActiveSession();
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isStarted && timeLeft > 0 && !showResult) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && !showResult) {
      handleTimeUp();
    }
    return () => clearInterval(timer);
  }, [isStarted, timeLeft, showResult]);

  const loadQuestions = async () => {
    try {
      const data = await getQuestions();
      // Shuffle and take 10 random questions
      const shuffled = data.sort(() => Math.random() - 0.5).slice(0, 10);
      setQuestions(shuffled);
    } catch (error) {
      console.error('Error loading questions:', error);
      toast.error('فشل تحميل الأسئلة');
    } finally {
      setIsLoading(false);
    }
  };

  const checkActiveSession = async () => {
    if (!user) return;
    try {
      const session = await getActiveSession(user.id);
      if (session) {
        // Resume session logic could be added here
      }
    } catch (error) {
      console.error('Error checking active session:', error);
    }
  };

  const startQuiz = async () => {
    if (!user || questions.length === 0) return;

    try {
      const session = await startQuizSession(user.id, questions.length);
      setSessionId(session.id);
      setIsStarted(true);
      setTimeLeft(QUESTION_TIME);
    } catch (error) {
      console.error('Error starting quiz:', error);
      toast.error('فشل بدء الاختبار');
    }
  };

  const handleTimeUp = () => {
    toast.warning('انتهى الوقت!');
    handleAnswerSubmit('timeout');
  };

  const handleAnswerSubmit = async (answerId: string) => {
    if (!sessionId || !currentQuestion || !user) return;

    const timeSpent = QUESTION_TIME - timeLeft;

    try {
      const result = await submitAnswer(
        sessionId,
        user.id,
        currentQuestion,
        answerId === 'timeout' ? '' : answerId,
        timeSpent
      );

      setIsCorrect(result.isCorrect);
      setCorrectAnswer(result.correctAnswer);
      setShowResult(true);

      if (result.isCorrect) {
        setScore((prev) => ({ ...prev, correct: prev.correct + 1 }));
      } else {
        setScore((prev) => ({ ...prev, wrong: prev.wrong + 1 }));
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast.error('فشل إرسال الإجابة');
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setTimeLeft(QUESTION_TIME);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    if (!sessionId) return;

    try {
      await completeQuizSession(sessionId);
      setShowCompleteDialog(true);
    } catch (error) {
      console.error('Error completing quiz:', error);
      toast.error('فشل إنهاء الاختبار');
    }
  };

  const handleExit = async () => {
    if (!sessionId) return;

    try {
      await abandonQuizSession(sessionId);
      toast.info('تم إلغاء الاختبار');
      navigate('/');
    } catch (error) {
      console.error('Error abandoning quiz:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="w-5 h-5" />;
      case 'sms':
        return <MessageSquare className="w-5 h-5" />;
      case 'website':
        return <Globe className="w-5 h-5" />;
      case 'social':
        return <Share2 className="w-5 h-5" />;
      default:
        return <Mail className="w-5 h-5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'email':
        return 'بريد إلكتروني';
      case 'sms':
        return 'رسالة نصية';
      case 'website':
        return 'موقع ويب';
      case 'social':
        return 'وسائل التواصل';
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00D4FF]" />
        </div>
      </Layout>
    );
  }

  if (!isStarted) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <Card className="bg-[#0A0A0F] border-white/10">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#4D9FFF] flex items-center justify-center mx-auto mb-6">
                <PlayCircle className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold mb-4">اختبار الوعي الأمني</h1>
              <p className="text-white/60 mb-6">
                هذا الاختبار يحتوي على {questions.length} سؤال لقياس مدى وعيك بالتصيد الإلكتروني.
                <br />
                لكل سؤال {QUESTION_TIME} ثانية للإجابة.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-2xl font-bold text-[#00D4FF]">{questions.length}</p>
                  <p className="text-sm text-white/50">عدد الأسئلة</p>
                </div>
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-2xl font-bold text-[#4D9FFF]">{QUESTION_TIME}</p>
                  <p className="text-sm text-white/50">ثانية للسؤال</p>
                </div>
              </div>
              <Button
                onClick={startQuiz}
                className="bg-gradient-to-r from-[#00D4FF] to-[#4D9FFF] hover:from-[#00B8E6] hover:to-[#3D8FEF] text-white font-semibold px-8 py-6 text-lg"
              >
                بدء الاختبار
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Progress Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExitConfirm(true)}
              className="border-white/20 hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 ml-2" />
              إنهاء
            </Button>
            <span className="text-white/60">
              سؤال {currentIndex + 1} من {questions.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className={`w-5 h-5 ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-[#00D4FF]'}`} />
            <span className={`text-xl font-mono font-bold ${timeLeft <= 10 ? 'text-red-400' : ''}`}>
              {timeLeft}s
            </span>
          </div>
        </div>
        <Progress
          value={((currentIndex + 1) / questions.length) * 100}
          className="h-2"
        />
      </div>

      {/* Score */}
      <div className="flex gap-4 mb-6">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 text-green-400">
          <CheckCircle className="w-4 h-4" />
          <span>{score.correct}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400">
          <XCircle className="w-4 h-4" />
          <span>{score.wrong}</span>
        </div>
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <Card className="bg-[#0A0A0F] border-white/10 mb-6">
          <CardContent className="p-6">
            {/* Question Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center text-[#00D4FF]">
                {getTypeIcon(currentQuestion.type)}
              </div>
              <div>
                <Badge variant="secondary" className="bg-white/10 mb-1">
                  {getTypeLabel(currentQuestion.type)}
                </Badge>
                <h2 className="text-xl font-bold">{currentQuestion.title}</h2>
              </div>
            </div>

            {/* Sender Info (for email/sms) */}
            {(currentQuestion.type === 'email' || currentQuestion.type === 'sms') && (
              <div className="p-4 rounded-lg bg-white/5 mb-6">
                <div className="flex items-center gap-2 text-sm text-white/60 mb-1">
                  <span>من:</span>
                  <span className="font-medium text-white">{currentQuestion.sender}</span>
                </div>
                {currentQuestion.sender_email && (
                  <div className="text-sm text-white/50">
                    {currentQuestion.sender_email}
                  </div>
                )}
              </div>
            )}

            {/* Question Content */}
            <div className="p-4 rounded-lg bg-white/5 mb-6 whitespace-pre-wrap">
              {currentQuestion.content}
            </div>

            {/* Answer Options */}
            {!showResult ? (
              <div className="grid grid-cols-2 gap-4">
                {currentQuestion.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => {
                      setSelectedAnswer(option.id);
                      handleAnswerSubmit(option.id);
                    }}
                    className={`p-4 rounded-lg border-2 transition-all text-right ${
                      selectedAnswer === option.id
                        ? 'border-[#00D4FF] bg-[#00D4FF]/10'
                        : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedAnswer === option.id
                            ? 'border-[#00D4FF] bg-[#00D4FF]'
                            : 'border-white/30'
                        }`}
                      >
                        {selectedAnswer === option.id && (
                          <CheckCircle className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <span className="font-medium">{option.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              /* Result */
              <div
                className={`p-6 rounded-lg ${
                  isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  {isCorrect ? (
                    <>
                      <CheckCircle className="w-8 h-8 text-green-400" />
                      <div>
                        <p className="text-xl font-bold text-green-400">إجابة صحيحة!</p>
                        <p className="text-green-400/70">أحسنت، لقد حددت الإجابة الصحيحة</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-8 h-8 text-red-400" />
                      <div>
                        <p className="text-xl font-bold text-red-400">إجابة خاطئة</p>
                        <p className="text-red-400/70">الإجابة الصحيحة كانت: {currentQuestion.options.find(o => o.id === correctAnswer)?.text}</p>
                      </div>
                    </>
                  )}
                </div>
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-sm text-white/60 mb-2">التوضيح:</p>
                  <p className="text-white">{currentQuestion.explanation}</p>
                </div>
                <Button
                  onClick={handleNext}
                  className="mt-4 bg-gradient-to-r from-[#00D4FF] to-[#4D9FFF]"
                >
                  {currentIndex < questions.length - 1 ? (
                    <>
                      السؤال التالي
                      <ArrowRight className="w-4 h-4 mr-2" />
                    </>
                  ) : (
                    <>
                      إنهاء الاختبار
                      <Flag className="w-4 h-4 mr-2" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Exit Confirmation Dialog */}
      <Dialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <DialogContent className="bg-[#0A0A0F] border-white/10">
          <DialogHeader>
            <DialogTitle>تأكيد الخروج</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-white/60">
              هل أنت متأكد من رغبتك في إنهاء الاختبار؟ سيتم فقدان تقدمك الحالي.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="destructive"
              onClick={handleExit}
              className="flex-1"
            >
              نعم، خروج
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowExitConfirm(false)}
              className="flex-1 border-white/20"
            >
              إلغاء
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
        <DialogContent className="bg-[#0A0A0F] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">تهانينا!</DialogTitle>
          </DialogHeader>
          <div className="py-6 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#4D9FFF] flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <p className="text-lg mb-4">لقد أكملت الاختبار بنجاح</p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-lg bg-green-500/10">
                <p className="text-3xl font-bold text-green-400">{score.correct}</p>
                <p className="text-sm text-green-400/70">إجابات صحيحة</p>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10">
                <p className="text-3xl font-bold text-red-400">{score.wrong}</p>
                <p className="text-sm text-red-400/70">إجابات خاطئة</p>
              </div>
            </div>
            <p className="text-2xl font-bold mb-6">
              الدرجة: {Math.round((score.correct / questions.length) * 100)}%
            </p>
          </div>
          <Button
            onClick={() => navigate('/results')}
            className="w-full bg-gradient-to-r from-[#00D4FF] to-[#4D9FFF]"
          >
            عرض النتائج
          </Button>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
