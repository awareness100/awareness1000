// =============================================================================
// Admin Questions Management Page
// =============================================================================

import { useEffect, useState } from 'react';
import { Layout } from '@/components/common/Layout';
import {
  getAllQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  toggleQuestionStatus,
  type CreateQuestionData,
} from '@/lib/services/questionService';
import type { Question, QuestionType, AnswerType } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Plus,
  Edit2,
  Trash2,
  Mail,
  MessageSquare,
  Globe,
  Share2,
  Search,
  HelpCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const questionTypes: { value: QuestionType; label: string; icon: typeof Mail }[] = [
  { value: 'email', label: 'بريد إلكتروني', icon: Mail },
  { value: 'sms', label: 'رسالة نصية', icon: MessageSquare },
  { value: 'website', label: 'موقع ويب', icon: Globe },
  { value: 'social', label: 'وسائل التواصل', icon: Share2 },
];

const answerOptions = [
  { id: 'safe', label: 'رسالة آمنة', value: 'safe' as AnswerType },
  { id: 'phishing', label: 'رسالة تصيد', value: 'phishing' as AnswerType },
];

export function AdminQuestions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateQuestionData>({
    type: 'email',
    title: '',
    content: '',
    sender: '',
    sender_email: '',
    options: [
      { id: 'safe', text: 'رسالة آمنة', is_correct: false },
      { id: 'phishing', text: 'رسالة تصيد', is_correct: true },
    ],
    correct_answer: 'phishing',
    explanation: '',
  });

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      setIsLoading(true);
      const data = await getAllQuestions();
      setQuestions(data);
    } catch (error) {
      console.error('Error loading questions:', error);
      toast.error('فشل تحميل الأسئلة');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingQuestion) {
        await updateQuestion(editingQuestion.id, formData);
        toast.success('تم تحديث السؤال بنجاح');
      } else {
        await createQuestion(formData);
        toast.success('تم إضافة السؤال بنجاح');
      }

      setIsDialogOpen(false);
      resetForm();
      loadQuestions();
    } catch (error) {
      console.error('Error saving question:', error);
      toast.error('فشل حفظ السؤال');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;

    try {
      await deleteQuestion(id);
      toast.success('تم حذف السؤال بنجاح');
      loadQuestions();
    } catch (error) {
      console.error('Error deleting question:', error);
      toast.error('فشل حذف السؤال');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await toggleQuestionStatus(id, !currentStatus);
      toast.success(currentStatus ? 'تم تعطيل السؤال' : 'تم تفعيل السؤال');
      loadQuestions();
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('فشل تغيير حالة السؤال');
    }
  };

  const openEditDialog = (question: Question) => {
    setEditingQuestion(question);
    setFormData({
      type: question.type,
      title: question.title,
      content: question.content,
      sender: question.sender || '',
      sender_email: question.sender_email || '',
      options: question.options,
      correct_answer: question.correct_answer,
      explanation: question.explanation,
      hints: question.hints || [],
    });
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingQuestion(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      type: 'email',
      title: '',
      content: '',
      sender: '',
      sender_email: '',
      options: [
        { id: 'safe', text: 'رسالة آمنة', is_correct: false },
        { id: 'phishing', text: 'رسالة تصيد', is_correct: true },
      ],
      correct_answer: 'phishing',
      explanation: '',
    });
  };

  const handleCorrectAnswerChange = (value: AnswerType) => {
    setFormData({
      ...formData,
      correct_answer: value,
      options: [
        { id: 'safe', text: 'رسالة آمنة', is_correct: value === 'safe' },
        { id: 'phishing', text: 'رسالة تصيد', is_correct: value === 'phishing' },
      ],
    });
  };

  const filteredQuestions = questions.filter(
    (q) =>
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTypeIcon = (type: QuestionType) => {
    const typeConfig = questionTypes.find((t) => t.value === type);
    const Icon = typeConfig?.icon || Mail;
    return <Icon className="w-4 h-4" />;
  };

  const getTypeLabel = (type: QuestionType) => {
    return questionTypes.find((t) => t.value === type)?.label || type;
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">إدارة الأسئلة</h1>
          <p className="text-white/60">إضافة وتعديل وحذف أسئلة الاختبار</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={openAddDialog}
              className="bg-gradient-to-r from-[#00D4FF] to-[#4D9FFF] hover:from-[#00B8E6] hover:to-[#3D8FEF]"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة سؤال
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl bg-[#0A0A0F] border-white/10 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingQuestion ? 'تعديل سؤال' : 'إضافة سؤال جديد'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>نوع السؤال</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: QuestionType) =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0A0A0F] border-white/10">
                      {questionTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <type.icon className="w-4 h-4" />
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>الإجابة الصحيحة</Label>
                  <Select
                    value={formData.correct_answer}
                    onValueChange={(value: AnswerType) =>
                      handleCorrectAnswerChange(value)
                    }
                  >
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0A0A0F] border-white/10">
                      {answerOptions.map((option) => (
                        <SelectItem key={option.id} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>عنوان السؤال</Label>
                <Input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="مثال: رسالة بريد إلكتروني مشبوهة"
                  className="bg-white/5 border-white/10"
                  required
                />
              </div>

              {(formData.type === 'email' || formData.type === 'sms') && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>المرسل</Label>
                    <Input
                      value={formData.sender}
                      onChange={(e) =>
                        setFormData({ ...formData, sender: e.target.value })
                      }
                      placeholder="اسم المرسل"
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>البريد/الرقم</Label>
                    <Input
                      value={formData.sender_email}
                      onChange={(e) =>
                        setFormData({ ...formData, sender_email: e.target.value })
                      }
                      placeholder="email@example.com"
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>محتوى الرسالة</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="أدخل محتوى الرسالة هنا..."
                  className="bg-white/5 border-white/10 min-h-[120px]"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>التوضيح</Label>
                <Textarea
                  value={formData.explanation}
                  onChange={(e) =>
                    setFormData({ ...formData, explanation: e.target.value })
                  }
                  placeholder="اشرح لماذا هذه الرسالة آمنة أو تصيد..."
                  className="bg-white/5 border-white/10 min-h-[80px]"
                  required
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#00D4FF] to-[#4D9FFF]"
                >
                  {editingQuestion ? 'تحديث' : 'إضافة'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="border-white/20"
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="البحث في الأسئلة..."
          className="pr-10 bg-white/5 border-white/10"
        />
      </div>

      {/* Questions List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00D4FF]" />
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="text-center py-16">
          <HelpCircle className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <p className="text-white/50 text-lg">لا توجد أسئلة</p>
          <p className="text-white/30 text-sm mt-2">أضف سؤالاً جديداً للبدء</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredQuestions.map((question) => (
            <Card
              key={question.id}
              className={`bg-[#0A0A0F] border-white/10 transition-all ${
                !question.is_active ? 'opacity-60' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center flex-shrink-0">
                    {getTypeIcon(question.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{question.title}</h3>
                      <Badge
                        variant={question.is_active ? 'default' : 'secondary'}
                        className={`text-xs ${
                          question.is_active
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {question.is_active ? 'نشط' : 'معطل'}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          question.correct_answer === 'phishing'
                            ? 'border-red-500/30 text-red-400'
                            : 'border-green-500/30 text-green-400'
                        }`}
                      >
                        {question.correct_answer === 'phishing'
                          ? 'تصيد'
                          : 'آمن'}
                      </Badge>
                    </div>
                    <p className="text-sm text-white/60 line-clamp-2 mb-2">
                      {question.content}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-white/40">
                      <span className="flex items-center gap-1">
                        {getTypeLabel(question.type)}
                      </span>
                      <span>
                        {new Date(question.created_at).toLocaleDateString('ar-SA')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={question.is_active}
                      onCheckedChange={() =>
                        handleToggleStatus(question.id, question.is_active)
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(question)}
                      className="text-[#00D4FF] hover:text-[#00D4FF] hover:bg-[#00D4FF]/10"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(question.id)}
                      className="text-red-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
