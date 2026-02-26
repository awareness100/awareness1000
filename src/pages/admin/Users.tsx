// =============================================================================
// Admin Users Management Page
// =============================================================================

import { useEffect, useState } from 'react';
import { Layout } from '@/components/common/Layout';
import { supabase } from '@/lib/supabase/client';
import { getUserSessionsWithDetails } from '@/lib/services/reportService';
import type { User, QuizSession } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Users,
  Search,
  Mail,
  Building2,
  TrendingUp,
  Calendar,
  Award,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';

interface UserWithStats extends User {
  totalQuizzes: number;
  averageScore: number;
  correctAnswers: number;
  wrongAnswers: number;
}

export function AdminUsers() {
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserWithStats | null>(null);
  const [userSessions, setUserSessions] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'user');

      if (error) throw error;

      const usersWithStats: UserWithStats[] = [];

      for (const profile of (profiles || []) as User[]) {
        const { data: sessions } = await supabase
          .from('quiz_sessions')
          .select('*')
          .eq('user_id', profile.id)
          .eq('status', 'completed');

        const userSessions = (sessions || []) as QuizSession[];
        const totalQuizzes = userSessions.length;
        const averageScore = userSessions.length > 0
          ? Math.round(userSessions.reduce((sum, s) => sum + s.score, 0) / userSessions.length)
          : 0;
        const correctAnswers = userSessions.reduce((sum, s) => sum + s.correct_answers, 0);
        const wrongAnswers = userSessions.reduce((sum, s) => sum + s.wrong_answers, 0);

        usersWithStats.push({
          ...profile,
          totalQuizzes,
          averageScore,
          correctAnswers,
          wrongAnswers,
        });
      }

      setUsers(usersWithStats.sort((a, b) => b.averageScore - a.averageScore));
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('فشل تحميل بيانات الموظفين');
    } finally {
      setIsLoading(false);
    }
  };

  const viewUserDetails = async (user: UserWithStats) => {
    setSelectedUser(user);
    setIsDialogOpen(true);

    try {
      const sessions = await getUserSessionsWithDetails(user.id);
      setUserSessions(sessions);
    } catch (error) {
      console.error('Error loading user sessions:', error);
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.department && user.department.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">الموظفين</h1>
        <p className="text-white/60">إدارة ومراقبة أداء الموظفين</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="البحث في الموظفين..."
          className="pr-10 bg-white/5 border-white/10"
        />
      </div>

      {/* Users List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00D4FF]" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <p className="text-white/50 text-lg">لا يوجد موظفين</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredUsers.map((user, index) => (
            <Card key={user.id} className="bg-[#0A0A0F] border-white/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                    index === 1 ? 'bg-gray-400/20 text-gray-300' :
                    index === 2 ? 'bg-orange-600/20 text-orange-400' :
                    'bg-[#00D4FF]/10 text-[#00D4FF]'
                  }`}>
                    {user.full_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{user.full_name}</h3>
                      {user.department && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs bg-white/10">
                          <Building2 className="w-3 h-3" />
                          {user.department}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/50 flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {user.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <p className="text-white/50 text-xs">الاختبارات</p>
                      <p className="font-semibold">{user.totalQuizzes}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-white/50 text-xs">متوسط الدرجة</p>
                      <p className={`font-semibold ${
                        user.averageScore >= 80 ? 'text-green-400' :
                        user.averageScore >= 60 ? 'text-yellow-400' :
                        'text-red-400'
                      }`}>
                        {user.averageScore}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-white/50 text-xs">الإجابات الصحيحة</p>
                      <p className="font-semibold text-green-400">{user.correctAnswers}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => viewUserDetails(user)}
                      className="text-[#00D4FF] hover:text-[#00D4FF] hover:bg-[#00D4FF]/10"
                    >
                      <Eye className="w-4 h-4 ml-1" />
                      التفاصيل
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* User Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl bg-[#0A0A0F] border-white/10 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل الموظف</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6 mt-4">
              {/* User Info */}
              <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00D4FF] to-[#4D9FFF] flex items-center justify-center text-2xl font-bold">
                  {selectedUser.full_name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{selectedUser.full_name}</h3>
                  <p className="text-white/60 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {selectedUser.email}
                  </p>
                  {selectedUser.department && (
                    <p className="text-white/60 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      {selectedUser.department}
                    </p>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-4">
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-6 h-6 text-[#00D4FF] mx-auto mb-2" />
                    <p className="text-2xl font-bold">{selectedUser.averageScore}%</p>
                    <p className="text-xs text-white/50">متوسط الدرجة</p>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4 text-center">
                    <Award className="w-6 h-6 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-400">
                      {selectedUser.correctAnswers}
                    </p>
                    <p className="text-xs text-white/50">إجابات صحيحة</p>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4 text-center">
                    <Calendar className="w-6 h-6 text-[#4D9FFF] mx-auto mb-2" />
                    <p className="text-2xl font-bold">{selectedUser.totalQuizzes}</p>
                    <p className="text-xs text-white/50">اختبارات</p>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4 text-center">
                    <Users className="w-6 h-6 text-[#9DC4FF] mx-auto mb-2" />
                    <p className="text-2xl font-bold">
                      {selectedUser.totalQuizzes > 0
                        ? Math.round(selectedUser.correctAnswers / (selectedUser.correctAnswers + selectedUser.wrongAnswers) * 100)
                        : 0}%
                    </p>
                    <p className="text-xs text-white/50">نسبة النجاح</p>
                  </CardContent>
                </Card>
              </div>

              {/* Sessions History */}
              <div>
                <h4 className="font-semibold mb-4">سجل الاختبارات</h4>
                {userSessions.length === 0 ? (
                  <p className="text-white/50 text-center py-8">لا توجد اختبارات</p>
                ) : (
                  <div className="space-y-2">
                    {userSessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-white/5"
                      >
                        <div>
                          <p className="text-sm text-white/50">
                            {new Date(session.started_at).toLocaleDateString('ar-SA')}
                          </p>
                          <p className="text-xs text-white/30">
                            {session.answered_questions} من {session.total_questions} أسئلة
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
                            {session.correct_answers} صحيح
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
