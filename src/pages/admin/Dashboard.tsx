// =============================================================================
// Admin Dashboard Page
// =============================================================================

import { useEffect, useState } from 'react';
import { Layout } from '@/components/common/Layout';
import { getDashboardStats, getRecentSessions, getUserPerformance } from '@/lib/services/reportService';
import type { DashboardStats, UserPerformance, QuizSession } from '@/types';
import {
  Users,
  HelpCircle,
  Trophy,
  TrendingUp,
  Activity,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [topUsers, setTopUsers] = useState<UserPerformance[]>([]);
  const [recentSessions, setRecentSessions] = useState<QuizSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsData, usersData, sessionsData] = await Promise.all([
        getDashboardStats(),
        getUserPerformance(),
        getRecentSessions(5),
      ]);
      setStats(statsData);
      setTopUsers(usersData.slice(0, 5));
      setRecentSessions(sessionsData);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('فشل تحميل بيانات لوحة التحكم');
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      title: 'إجمالي الموظفين',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'from-[#00D4FF] to-[#00B8E6]',
      bgColor: 'bg-[#00D4FF]/10',
    },
    {
      title: 'إجمالي الاختبارات',
      value: stats?.totalQuizzes || 0,
      icon: HelpCircle,
      color: 'from-[#4D9FFF] to-[#3D8FEF]',
      bgColor: 'bg-[#4D9FFF]/10',
    },
    {
      title: 'متوسط الدرجات',
      value: `${stats?.averageScore || 0}%`,
      icon: Trophy,
      color: 'from-[#9DC4FF] to-[#7DA4EF]',
      bgColor: 'bg-[#9DC4FF]/10',
    },
    {
      title: 'معدل الإكمال',
      value: `${stats?.completionRate || 0}%`,
      icon: TrendingUp,
      color: 'from-[#00D4FF] to-[#4D9FFF]',
      bgColor: 'bg-[#00D4FF]/10',
    },
  ];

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
        <h1 className="text-3xl font-bold mb-2">لوحة التحكم</h1>
        <p className="text-white/60">نظرة عامة على أداء الموظفين والاختبارات</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="bg-[#0A0A0F] border-white/10 overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-white/60 text-sm mb-1">{card.title}</p>
                    <p className="text-3xl font-bold">{card.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 bg-gradient-to-br ${card.color} bg-clip-text`} style={{ color: 'inherit' }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <Card className="bg-[#0A0A0F] border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#00D4FF]" />
              أفضل الأداء
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topUsers.length === 0 ? (
                <p className="text-white/50 text-center py-8">لا توجد بيانات</p>
              ) : (
                topUsers.map((user, index) => (
                  <div
                    key={user.userId}
                    className="flex items-center gap-4 p-3 rounded-lg bg-white/5"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                      index === 1 ? 'bg-gray-400/20 text-gray-300' :
                      index === 2 ? 'bg-orange-600/20 text-orange-400' :
                      'bg-white/10 text-white/60'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{user.fullName}</p>
                      <p className="text-sm text-white/50">{user.department}</p>
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-[#00D4FF]">{user.averageScore}%</p>
                      <p className="text-xs text-white/50">{user.totalQuizzes} اختبار</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-[#0A0A0F] border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#4D9FFF]" />
              آخر النشاطات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentSessions.length === 0 ? (
                <p className="text-white/50 text-center py-8">لا توجد بيانات</p>
              ) : (
                recentSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-white/5"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      session.score >= 80 ? 'bg-green-500/20 text-green-400' :
                      session.score >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">اختبار مكتمل</p>
                      <p className="text-sm text-white/50 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(session.ended_at || '').toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className={`font-bold ${
                        session.score >= 80 ? 'text-green-400' :
                        session.score >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {session.score}%
                      </p>
                      <p className="text-xs text-white/50">
                        {session.correct_answers}/{session.total_questions} صحيح
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card className="bg-[#0A0A0F] border-white/10 mt-6">
        <CardHeader>
          <CardTitle>نظرة عامة على التقدم</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-white/60">متوسط الدرجات</span>
                <span className="text-sm font-medium">{stats?.averageScore || 0}%</span>
              </div>
              <Progress value={stats?.averageScore || 0} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-white/60">معدل الإكمال</span>
                <span className="text-sm font-medium">{stats?.completionRate || 0}%</span>
              </div>
              <Progress value={stats?.completionRate || 0} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-white/60">الأسئلة النشطة</span>
                <span className="text-sm font-medium">{stats?.totalQuestions || 0}</span>
              </div>
              <Progress value={100} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
}
