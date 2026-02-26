// =============================================================================
// Admin Reports Page
// =============================================================================

import { useEffect, useState, useRef } from 'react';
import { Layout } from '@/components/common/Layout';
import {
  getDashboardStats,
  getUserPerformance,
  getQuestionStats,
} from '@/lib/services/reportService';
import type { DashboardStats, UserPerformance, QuestionStats } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  FileText,
  FileSpreadsheet,
  Users,
  HelpCircle,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const COLORS = ['#00D4FF', '#4D9FFF', '#9DC4FF', '#00B8E6', '#3D8FEF'];

export function AdminReports() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [userPerformance, setUserPerformance] = useState<UserPerformance[]>([]);
  const [questionStats, setQuestionStats] = useState<QuestionStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    try {
      setIsLoading(true);
      const [statsData, usersData, questionsData] = await Promise.all([
        getDashboardStats(),
        getUserPerformance(),
        getQuestionStats(),
      ]);
      setStats(statsData);
      setUserPerformance(usersData);
      setQuestionStats(questionsData);
    } catch (error) {
      console.error('Error loading reports:', error);
      toast.error('فشل تحميل بيانات التقارير');
    } finally {
      setIsLoading(false);
    }
  };

  const exportToExcel = () => {
    const workbook = XLSX.utils.book_new();

    // Users sheet
    const usersData = userPerformance.map((user) => ({
      'الاسم': user.fullName,
      'القسم': user.department,
      'عدد الاختبارات': user.totalQuizzes,
      'متوسط الدرجة': `${user.averageScore}%`,
      'الإجابات الصحيحة': user.correctAnswers,
      'الإجابات الخاطئة': user.wrongAnswers,
      'آخر اختبار': user.lastQuizDate ? new Date(user.lastQuizDate).toLocaleDateString('ar-SA') : '-',
    }));
    const usersSheet = XLSX.utils.json_to_sheet(usersData);
    XLSX.utils.book_append_sheet(workbook, usersSheet, 'الموظفين');

    // Questions sheet
    const questionsData = questionStats.map((q) => ({
      'السؤال': q.questionTitle,
      'النوع': q.questionType,
      'عدد المحاولات': q.totalAttempts,
      'الإجابات الصحيحة': q.correctAttempts,
      'الإجابات الخاطئة': q.wrongAttempts,
      'نسبة النجاح': `${q.successRate}%`,
    }));
    const questionsSheet = XLSX.utils.json_to_sheet(questionsData);
    XLSX.utils.book_append_sheet(workbook, questionsSheet, 'الأسئلة');

    // Stats sheet
    const statsData = [{
      'إجمالي الموظفين': stats?.totalUsers || 0,
      'إجمالي الاختبارات': stats?.totalQuizzes || 0,
      'متوسط الدرجات': `${stats?.averageScore || 0}%`,
      'إجمالي الأسئلة': stats?.totalQuestions || 0,
      'معدل الإكمال': `${stats?.completionRate || 0}%`,
    }];
    const statsSheet = XLSX.utils.json_to_sheet(statsData);
    XLSX.utils.book_append_sheet(workbook, statsSheet, 'إحصائيات');

    XLSX.writeFile(workbook, `تقرير_فحص_التصيد_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('تم تصدير التقرير بنجاح');
  };

  const exportToPDF = async () => {
    if (!reportRef.current) return;

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#050508',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`تقرير_فحص_التصيد_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('تم تصدير التقرير بنجاح');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('فشل تصدير التقرير');
    }
  };

  const scoreDistribution = [
    { name: 'ممتاز (80-100%)', value: userPerformance.filter((u) => u.averageScore >= 80).length },
    { name: 'جيد (60-79%)', value: userPerformance.filter((u) => u.averageScore >= 60 && u.averageScore < 80).length },
    { name: 'يحتاج تحسين (<60%)', value: userPerformance.filter((u) => u.averageScore < 60).length },
  ];

  const questionTypeStats = [
    { name: 'بريد إلكتروني', count: questionStats.filter((q) => q.questionType === 'email').length },
    { name: 'رسالة نصية', count: questionStats.filter((q) => q.questionType === 'sms').length },
    { name: 'موقع ويب', count: questionStats.filter((q) => q.questionType === 'website').length },
    { name: 'وسائل التواصل', count: questionStats.filter((q) => q.questionType === 'social').length },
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">التقارير والإحصائيات</h1>
          <p className="text-white/60">تحليل شامل لأداء الموظفين والاختبارات</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={exportToExcel}
            className="border-white/20 hover:bg-white/10"
          >
            <FileSpreadsheet className="w-4 h-4 ml-2" />
            Excel
          </Button>
          <Button
            variant="outline"
            onClick={exportToPDF}
            className="border-white/20 hover:bg-white/10"
          >
            <FileText className="w-4 h-4 ml-2" />
            PDF
          </Button>
        </div>
      </div>

      <div ref={reportRef} className="space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#0A0A0F] border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#00D4FF]" />
                </div>
                <div>
                  <p className="text-white/60 text-sm">الموظفين</p>
                  <p className="text-2xl font-bold">{stats?.totalUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[#0A0A0F] border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#4D9FFF]/10 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5 text-[#4D9FFF]" />
                </div>
                <div>
                  <p className="text-white/60 text-sm">الاختبارات</p>
                  <p className="text-2xl font-bold">{stats?.totalQuizzes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[#0A0A0F] border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#9DC4FF]/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-[#9DC4FF]" />
                </div>
                <div>
                  <p className="text-white/60 text-sm">متوسط الدرجة</p>
                  <p className="text-2xl font-bold">{stats?.averageScore}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[#0A0A0F] border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-white/60 text-sm">معدل الإكمال</p>
                  <p className="text-2xl font-bold">{stats?.completionRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-[#0A0A0F] border border-white/10 mb-6">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="users">أداء الموظفين</TabsTrigger>
            <TabsTrigger value="questions">تحليل الأسئلة</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Score Distribution */}
              <Card className="bg-[#0A0A0F] border-white/10">
                <CardHeader>
                  <CardTitle className="text-lg">توزيع الدرجات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={scoreDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {scoreDistribution.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0A0A0F',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-4">
                    {scoreDistribution.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[index] }}
                        />
                        <span className="text-sm text-white/60">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Question Types */}
              <Card className="bg-[#0A0A0F] border-white/10">
                <CardHeader>
                  <CardTitle className="text-lg">توزيع أنواع الأسئلة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={questionTypeStats}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                        <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0A0A0F',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                          }}
                        />
                        <Bar dataKey="count" fill="#00D4FF" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-[#0A0A0F] border-white/10">
              <CardHeader>
                <CardTitle>أداء الموظفين</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {userPerformance.length === 0 ? (
                    <p className="text-white/50 text-center py-8">لا توجد بيانات</p>
                  ) : (
                    userPerformance.map((user, index) => (
                      <div
                        key={user.userId}
                        className="flex items-center gap-4 p-4 rounded-lg bg-white/5"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#00D4FF]/10 flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{user.fullName}</p>
                          <p className="text-sm text-white/50">{user.department}</p>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-sm text-white/50">الاختبارات</p>
                            <p className="font-semibold">{user.totalQuizzes}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-white/50">الدرجة</p>
                            <p className={`font-semibold ${
                              user.averageScore >= 80 ? 'text-green-400' :
                              user.averageScore >= 60 ? 'text-yellow-400' :
                              'text-red-400'
                            }`}>
                              {user.averageScore}%
                            </p>
                          </div>
                          <div className="w-32">
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  user.averageScore >= 80 ? 'bg-green-400' :
                                  user.averageScore >= 60 ? 'bg-yellow-400' :
                                  'bg-red-400'
                                }`}
                                style={{ width: `${user.averageScore}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions">
            <Card className="bg-[#0A0A0F] border-white/10">
              <CardHeader>
                <CardTitle>تحليل الأسئلة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {questionStats.length === 0 ? (
                    <p className="text-white/50 text-center py-8">لا توجد بيانات</p>
                  ) : (
                    questionStats.map((question) => (
                      <div
                        key={question.questionId}
                        className="p-4 rounded-lg bg-white/5"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium">{question.questionTitle}</p>
                            <span className="inline-block px-2 py-1 rounded text-xs bg-white/10 mt-1">
                              {question.questionType}
                            </span>
                          </div>
                          <div className="text-left">
                            <p className={`font-bold ${
                              question.successRate >= 70 ? 'text-green-400' :
                              question.successRate >= 40 ? 'text-yellow-400' :
                              'text-red-400'
                            }`}>
                              {question.successRate}%
                            </p>
                            <p className="text-xs text-white/50">نسبة النجاح</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-white/50">
                          <span>{question.totalAttempts} محاولة</span>
                          <span>{question.correctAttempts} صحيح</span>
                          <span>{question.wrongAttempts} خطأ</span>
                        </div>
                        <div className="mt-2 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              question.successRate >= 70 ? 'bg-green-400' :
                              question.successRate >= 40 ? 'bg-yellow-400' :
                              'bg-red-400'
                            }`}
                            style={{ width: `${question.successRate}%` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
