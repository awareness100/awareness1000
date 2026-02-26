// =============================================================================
// User Results Page
// =============================================================================

import { useEffect, useState } from 'react';
import { Layout } from '@/components/common/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { getUserQuizSessions, getSessionAnswers } from '@/lib/services/quizService';
import { getQuestionById } from '@/lib/services/questionService';
import type { QuizSession, QuizAnswer, Question } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Trophy,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  TrendingUp,
  Award,
  Target,
} from 'lucide-react';
import { toast } from 'sonner';

interface SessionWithDetails extends QuizSession {
  answers?: QuizAnswer[];
  questions?: (Question | null)[];
}

export function Results() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<SessionWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<SessionWithDetails | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      loadSessions();
    }
  }, [user]);

  const loadSessions = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const data = await getUserQuizSessions(user.id);
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
      toast.error('فشل تحميل النتائج');
    } finally {
      setIsLoading(false);
    }
  };

  const viewSessionDetails = async (session: SessionWithDetails) => {
    try {
      const answers = await getSessionAnswers(session.id);
      const questions = await Promise.all(
        answers.map((a) => getQuestionById(a.question_id))
      );

      setSelectedSession({
        ...session,
        answers,
        questions,
      });
      setIsDialogOpen(true);
    } catch (error) {
      console.error('Error loading session details:', error);
      toast.error('فشل تحميل التفاصيل');
    }
  };

  const getTotalStats = () => {
    const totalQuizzes = sessions.length;
    const totalCorrect = sessions.reduce((sum, s) => sum + s.correct_answers, 0);
    const totalWrong = sessions.reduce((sum, s) => sum + s.wrong_answers, 0);
    const averageScore = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length)
      : 0;

    return { totalQuizzes, totalCorrect, totalWrong, averageScore };
  };

  const stats = getTotalStats();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00D4FF]" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">نتائجي</h1>
        <p className="text-white/60">مراجعة أدائك في الاختبارات السابقة</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-[#0A0A0F] border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-[#00D4FF]" />
              </div>
              <div>
                <p className="text-white/60 text-sm">الاختبارات</p>
                <p className="text-2xl font-bold">{stats.totalQuizzes}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#0A0A0F] border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">صحيحة</p>
                <p className="text-2xl font-bold text-green-400">{stats.totalCorrect}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#0A0A0F] border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">خاطئة</p>
                <p className="text-2xl font-bold text-red-400">{stats.totalWrong}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#0A0A0F] border-white/10">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#4D9FFF]/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-[#4D9FFF]" />
              </div>
              <div>
                <p className="text-white/60 text-sm">متوسط الدرجة</p>
                <p className={`text-2xl font-bold ${
                  stats.averageScore >= 80 ? 'text-green-400' :
                  stats.averageScore >= 60 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {stats.averageScore}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card className="bg-[#0A0A0F] border-white/10 mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[#00D4FF]" />
              <span className="font-medium">مستوى التقدم</span>
            </div>
            <span className={`font-bold ${
              stats.averageScore >= 80 ? 'text-green-400' :
              stats.averageScore >= 60 ? 'text-yellow-400' :
              'text-red-400'
            }`}>
              {stats.averageScore >= 80 ? 'ممتاز' :
               stats.averageScore >= 60 ? 'جيد' :
               'يحتاج تحسين'}
            </span>
          </div>
          <Progress value={stats.averageScore} className="h-3" />
          <div className="flex justify-between mt-2 text-sm text-white/50">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </CardContent>
      </Card>

      {/* Sessions List */}
      <Card className="bg-[#0A0A0F] border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#00D4FF]" />
            سجل الاختبارات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <div className="text-center py-16">
              <Award className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <p className="text-white/50 text-lg">لم تقم بأي اختبار بعد</p>
              <p className="text-white/30 text-sm mt-2">ابدأ اختبارك الأول الآن</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      session.score >= 80 ? 'bg-green-500/20 text-green-400' :
                      session.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      <Trophy className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-medium">اختبار مكتمل</p>
                      <p className="text-sm text-white/50 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        {new Date(session.ended_at || session.started_at).toLocaleDateString('ar-SA')}
                        <Clock className="w-3 h-3 mr-2" />
                        {new Date(session.ended_at || session.started_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-sm text-white/50">الدرجة</p>
                      <p className={`text-xl font-bold ${
                        session.score >= 80 ? 'text-green-400' :
                        session.score >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {session.score}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-white/50">الإجابات</p>
                      <p className="font-medium">
                        <span className="text-green-400">{session.correct_answers}</span>
                        <span className="text-white/30 mx-1">/</span>
                        <span className="text-red-400">{session.wrong_answers}</span>
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => viewSessionDetails(session)}
                      className="text-[#00D4FF] hover:text-[#00D4FF] hover:bg-[#00D4FF]/10"
                    >
                      <Eye className="w-4 h-4 ml-1" />
                      التفاصيل
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Session Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl bg-[#0A0A0F] border-white/10 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل الاختبار</DialogTitle>
          </DialogHeader>
          {selectedSession && (
            <div className="space-y-4 mt-4">
              {/* Session Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-white/5 text-center">
                  <p className="text-sm text-white/50">الدرجة</p>
                  <p className={`text-2xl font-bold ${
                    selectedSession.score >= 80 ? 'text-green-400' :
                    selectedSession.score >= 60 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {selectedSession.score}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white/5 text-center">
                  <p className="text-sm text-white/50">صحيح</p>
                  <p className="text-2xl font-bold text-green-400">
                    {selectedSession.correct_answers}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white/5 text-center">
                  <p className="text-sm text-white/50">خطأ</p>
                  <p className="text-2xl font-bold text-red-400">
                    {selectedSession.wrong_answers}
                  </p>
                </div>
              </div>

              {/* Answers List */}
              <div className="space-y-3">
                <h4 className="font-semibold">الإجابات</h4>
                {selectedSession.answers?.map((answer, index) => {
                  const question = selectedSession.questions?.[index];
                  return (
                    <div
                      key={answer.id}
                      className={`p-4 rounded-lg border ${
                        answer.is_correct
                          ? 'border-green-500/30 bg-green-500/5'
                          : 'border-red-500/30 bg-red-500/5'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                          answer.is_correct ? 'bg-green-500/20' : 'bg-red-500/20'
                        }`}>
                          {answer.is_correct ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium mb-1">
                            {index + 1}. {question?.title || 'سؤال محذوف'}
                          </p>
                          <p className="text-sm text-white/50">
                            إجابتك: {question?.options.find(o => o.id === answer.selected_option)?.text || '-'}
                          </p>
                          {!answer.is_correct && question && (
                            <p className="text-sm text-green-400 mt-1">
                              الإجابة الصحيحة: {question.options.find(o => o.is_correct)?.text}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
