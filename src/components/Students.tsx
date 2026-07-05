import { Search, Plus, Users, UserCheck, TrendingUp, Edit, Eye, X, BookOpen, FileText, CheckSquare, Trash2, MapPin, Phone, GraduationCap, Calendar, Mail, Book } from "lucide-react";
import { StatCard } from "./StatCard";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { createClient } from "@supabase/supabase-js";
import toast from "react-hot-toast";
import { exportToProfessionalExcel } from "../lib/excel";

export function Students() {
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, avgProgress: "0%" });

  const [editStudent, setEditStudent] = useState<any>(null);
  const [viewStudent, setViewStudent] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newStudent, setNewStudent] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    college_name: '',
    academic_year: '',
    phone: '',
    parent_phone: '',
    gender: '',
    governorate: '',
    address_detailed: '',
    how_did_you_know: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    setIsLoading(true);
    try {
      const [{ data: studentsData, error: studentsError }, { data: examsData }] = await Promise.all([
        supabase.from('students').select('*'),
        supabase.from('exams').select('score')
      ]);
      if (studentsError) throw studentsError;
      if (studentsData) {
        setStudents(studentsData);
        
        let avgProgress = 0;
        if (examsData && examsData.length > 0) {
          avgProgress = Math.round(examsData.reduce((acc, curr) => acc + (curr.score || 0), 0) / examsData.length);
        }
        
        setStats({
          total: studentsData.length,
          active: studentsData.length, // All are active right now
          avgProgress: `${avgProgress}%`
        });
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Create fresh client to avoid modifying current admin session
      const freshSupabase = createClient(
        (import.meta as any).env.VITE_SUPABASE_URL,
        (import.meta as any).env.VITE_SUPABASE_ANON_KEY,
        { auth: { persistSession: false, autoRefreshToken: false } }
      );
      
      const { data: authData, error: authError } = await freshSupabase.auth.signUp({
        email: newStudent.email,
        password: newStudent.password,
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: studentError } = await supabase.from('students').insert([{
          id: authData.user.id,
          email: newStudent.email,
          first_name: newStudent.first_name,
          last_name: newStudent.last_name,
          college_name: newStudent.college_name,
          academic_year: newStudent.academic_year,
          phone: newStudent.phone,
          parent_phone: newStudent.parent_phone,
          gender: newStudent.gender,
          governorate: newStudent.governorate,
          address_detailed: newStudent.address_detailed,
          how_did_you_know: newStudent.how_did_you_know,
        }]);

        if (studentError) throw studentError;
        
        toast.success("تم إضافة الطالب بنجاح");
        setIsAddModalOpen(false);
        setNewStudent({ 
          email: '', password: '', first_name: '', last_name: '', 
          college_name: '', academic_year: '', phone: '', 
          parent_phone: '', gender: '', governorate: '', 
          address_detailed: '', how_did_you_know: '' 
        });
        fetchStudents();
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "حدث خطأ أثناء إضافة الطالب");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudent) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('students')
        .update({
          email: editStudent.email,
          first_name: editStudent.first_name,
          last_name: editStudent.last_name,
          college_name: editStudent.college_name,
          academic_year: editStudent.academic_year,
          phone: editStudent.phone,
          parent_phone: editStudent.parent_phone,
          gender: editStudent.gender,
          governorate: editStudent.governorate,
          address_detailed: editStudent.address_detailed,
          how_did_you_know: editStudent.how_did_you_know,
        })
        .eq('id', editStudent.id);

      if (error) throw error;
      setEditStudent(null);
      fetchStudents();
    } catch (err) {
      console.error("Error updating student:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف الطالب؟')) return;
    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;
      toast.success("تم حذف الطالب بنجاح");
      fetchStudents();

    } catch (err: any) {
      console.error("Error deleting student:", err);
      toast.error(err.message || "حدث خطأ أثناء حذف الطالب");
    }
  };

  const getMockedStats = (studentId: string) => {
    // Generate pseudo-random consistent data based on the ID string length / characters
    const seed = studentId.length > 0 ? studentId.charCodeAt(0) + studentId.charCodeAt(studentId.length - 1) : 50;
    const lecturesWatched = (seed % 40) + 60; // 60% to 100%
    const examsCompleted = (seed % 10) + 5; // 5 to 15
    const homeworkSubmitted = (seed % 20) + 80; // 80% to 100%

    return {
      lecturesWatched,
      examsCompleted,
      homeworkSubmitted
    };
  };

  const exportToExcel = async () => {
    const headers = [
      { header: 'الاسم الأول', key: 'first_name', width: 20 },
      { header: 'الاسم الأخير', key: 'last_name', width: 20 },
      { header: 'البريد الإلكتروني', key: 'email', width: 30 },
      { header: 'الهاتف', key: 'phone', width: 20 },
      { header: 'هاتف ولي الأمر', key: 'parent_phone', width: 20 },
      { header: 'الكلية/المدرسة', key: 'college_name', width: 25 },
      { header: 'السنة الدراسية', key: 'academic_year', width: 20 },
      { header: 'تاريخ الانضمام', key: 'created_at', width: 20 },
    ];
    
    const data = students.map(s => ({
      first_name: s.first_name || '',
      last_name: s.last_name || '',
      email: s.email || '',
      phone: s.phone || '',
      parent_phone: s.parent_phone || '',
      college_name: s.college_name || '',
      academic_year: s.academic_year || '',
      created_at: new Date(s.created_at).toLocaleDateString('ar-EG'),
    }));
    
    await exportToProfessionalExcel({
      filename: `الطلاب_${new Date().toISOString().split('T')[0]}`,
      sheetName: 'الطلاب',
      headers,
      data
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full sm:w-96">
          <input
            type="text"
            placeholder="البحث عن طالب..."
            className="w-full bg-bg-card border border-border-card rounded-xl py-3 pr-11 pl-4 text-text-title placeholder:text-text-muted focus:outline-none focus:border-primary-500/50 transition-colors shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="w-5 h-5 text-text-muted absolute right-4 top-1/2 -translate-y-1/2" />
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
             onClick={exportToExcel}
             className="flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 px-4 py-3 rounded-xl font-medium transition-colors border border-emerald-200 w-full sm:w-auto flex-1 sm:flex-none"
          >
            <FileText className="w-5 h-5" />
            <span className="hidden sm:inline">تصدير Excel</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-3 rounded-xl font-medium transition-colors w-full sm:w-auto flex-1 sm:flex-none shadow-md hover:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة طالب جديد</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title=""
          value={stats.total.toString()}
          subtext="إجمالي الطلاب"
          icon={Users}
          colorClass="bg-primary-500 shadow-primary-500/20"
        />
        <StatCard
          title=""
          value={stats.active.toString()}
          subtext="طلاب نشطين"
          icon={UserCheck}
          colorClass="bg-success-500 shadow-success-500/20"
        />
        <StatCard
          title=""
          value={stats.avgProgress}
          subtext="متوسط التقدم"
          icon={TrendingUp}
          colorClass="bg-warning-500 shadow-warning-500/20"
        />
      </div>

      {/* Cards Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {students.filter((student) => {
          const fullName = `${student.first_name || ''} ${student.last_name || ''}`.trim().toLowerCase();
          const q = searchQuery.toLowerCase();
          return fullName.includes(q) || (student.email || '').toLowerCase().includes(q) || (student.phone || '').includes(q) || (student.parent_phone || '').includes(q);
        }).map((student) => {
          const fullName = `${student.first_name || ''} ${student.last_name || ''}`.trim() || 'طالب مجهول';
          const initial = fullName.charAt(0);
          const date = new Date(student.created_at).toLocaleDateString('ar-EG');
          
          return (
            <div key={student.id} className="group bg-bg-card border border-border-card rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col relative overflow-hidden">
               {/* Accent line at top */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex flex-col items-center mb-6 text-center">
                <div className="w-16 h-16 shrink-0 rounded-full bg-gradient-to-br from-primary-50 to-primary-100 text-primary-600 flex items-center justify-center font-bold text-2xl ring-4 ring-bg-main relative shadow-inner mb-3">
                  {initial}
                  <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-success-500 border-2 border-bg-card"></div>
                </div>
                
                <h3 className="text-text-title font-bold text-lg max-w-full truncate px-2" title={fullName}>{fullName}</h3>
                
                {student.email ? (
                  <div className="flex items-center justify-center gap-1.5 text-text-muted mt-1 max-w-full px-2">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-sm truncate" dir="ltr">{student.email}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 text-text-muted mt-1">
                     <span className="text-sm font-medium">لا يوجد بريد إلكتروني</span>
                  </div>
                )}
              </div>
              
              <div className="space-y-4 flex-1">
                {/* Academic Info */}
                <div className="flex items-center gap-3 p-3 bg-bg-main rounded-xl border border-border-card hover:border-primary-200 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-text-title truncate">{student.college_name || 'غير محدد الكلية'}</div>
                    <div className="text-xs text-text-muted mt-0.5 truncate">{student.academic_year || 'غير محدد السنة الدراسية'}</div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-bg-main rounded-xl border border-border-card hover:border-primary-200 transition-colors">
                    <div className="flex items-center gap-2 mb-2 text-text-muted">
                      <Phone className="w-4 h-4 text-primary-500" />
                      <span className="text-xs font-medium">رقم الطالب</span>
                    </div>
                    <div className="text-sm font-semibold text-text-title truncate" dir="ltr">{student.phone || '-'}</div>
                  </div>
                  <div className="p-3 bg-bg-main rounded-xl border border-border-card hover:border-primary-200 transition-colors">
                    <div className="flex items-center gap-2 mb-2 text-text-muted">
                      <Phone className="w-4 h-4 text-secondary-500" />
                      <span className="text-xs font-medium">ولي الأمر</span>
                    </div>
                    <div className="text-sm font-semibold text-text-title truncate" dir="ltr">{student.parent_phone || '-'}</div>
                  </div>
                </div>

                {/* Location Info */}
                <div className="flex items-center gap-3 p-3 bg-bg-main rounded-xl border border-border-card hover:border-primary-200 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-secondary-50 text-secondary-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-text-title truncate">{student.governorate || 'المحافظة غير محددة'}</div>
                    <div className="text-xs text-text-muted mt-0.5 truncate" title={student.address_detailed}>{student.address_detailed || 'العنوان التفصيلي غير محدد'}</div>
                  </div>
                </div>
              </div>
              
              <div className="mt-5 pt-4 border-t border-border-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    student.gender === 'male' ? 'bg-primary-50 text-primary-700 border border-primary-100' : 
                    student.gender === 'female' ? 'bg-secondary-50 text-secondary-700 border border-secondary-100' : 
                    'bg-bg-input text-text-muted border border-border-card'
                  }`}>
                    {student.gender === 'male' ? 'ذكر' : student.gender === 'female' ? 'أنثى' : 'غير محدد'}
                  </span>
                  
                  <div className="flex items-center gap-1.5 text-xs text-text-muted font-medium bg-bg-input px-2.5 py-1 rounded-full border border-border-card">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{date}</span>
                  </div>
                </div>

                <div className="flex gap-1 justify-end shrink-0">
                  <button 
                    onClick={() => setViewStudent(student)}
                    className="hover:text-primary-500 transition-colors p-2 text-text-muted hover:bg-primary-50 rounded-lg"
                    title="عرض بيانات الطالب"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setEditStudent(student)}
                    className="hover:text-primary-500 transition-colors p-2 text-text-muted hover:bg-primary-50 rounded-lg"
                    title="تعديل بيانات الطالب"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(student.id)}
                    className="hover:text-error-500 transition-colors p-2 text-text-muted hover:bg-error-50 rounded-lg"
                    title="حذف الطالب"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {viewStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border-card rounded-2xl w-full max-w-md overflow-hidden relative">
            <div className="p-6 border-b border-border-card flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-title">إحصائيات الطالب</h3>
              <button 
                onClick={() => setViewStudent(null)}
                className="text-text-muted hover:text-text-title transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {`${viewStudent.first_name || ''} ${viewStudent.last_name || ''}`.trim().charAt(0) || '?'}
                </div>
                <div>
                  <div className="text-text-title font-medium">{`${viewStudent.first_name || ''} ${viewStudent.last_name || ''}`.trim() || 'طالب مجهول'}</div>
                  <div className="text-sm text-text-muted">{viewStudent.college_name || '-'} - {viewStudent.academic_year || '-'}</div>
                  <div className="text-sm text-text-muted mt-1">{viewStudent.email || ''}</div>
                  <div className="text-xs text-text-muted mt-0.5">الهاتف: {viewStudent.phone || '-'} | ولي الأمر: {viewStudent.parent_phone || '-'}</div>
                  <div className="text-xs text-text-muted mt-0.5">{viewStudent.governorate || '-'} - {viewStudent.address_detailed || '-'}</div>
                  <div className="text-xs text-text-muted mt-0.5">النوع: {viewStudent.gender === 'male' ? 'ذكر' : viewStudent.gender === 'female' ? 'أنثى' : '-'} | المصدر: {viewStudent.how_did_you_know || '-'}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-bg-main p-4 rounded-xl border border-border-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary-500/10 p-2 rounded-lg text-primary-500">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-text-body font-medium">سماع المحاضرات</span>
                  </div>
                  <span className="text-text-title font-bold">{getMockedStats(viewStudent.id).lecturesWatched}%</span>
                </div>
                <div className="bg-bg-main p-4 rounded-xl border border-border-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-info-500/10 p-2 rounded-lg text-info-500">
                      <FileText className="w-5 h-5" />
                    </div>
                    <span className="text-text-body font-medium">الامتحانات المنجزة</span>
                  </div>
                  <span className="text-text-title font-bold">{getMockedStats(viewStudent.id).examsCompleted}</span>
                </div>
                <div className="bg-bg-main p-4 rounded-xl border border-border-card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-success-500/10 p-2 rounded-lg text-success-500">
                      <CheckSquare className="w-5 h-5" />
                    </div>
                    <span className="text-text-body font-medium">الواجبات</span>
                  </div>
                  <span className="text-text-title font-bold">{getMockedStats(viewStudent.id).homeworkSubmitted}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-bg-card border border-border-card rounded-2xl w-full max-w-lg overflow-hidden relative">
            <div className="p-6 border-b border-border-card flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-title">إضافة طالب جديد</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-text-muted hover:text-text-title transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">البريد الإلكتروني</label>
                  <input 
                    type="email"
                    required
                    value={newStudent.email}
                    onChange={e => setNewStudent({...newStudent, email: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">كلمة المرور (مؤقتة)</label>
                  <input 
                    type="password"
                    required
                    minLength={6}
                    value={newStudent.password}
                    onChange={e => setNewStudent({...newStudent, password: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الاسم الأول</label>
                  <input 
                    type="text"
                    required
                    value={newStudent.first_name}
                    onChange={e => setNewStudent({...newStudent, first_name: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الاسم الأخير</label>
                  <input 
                    type="text"
                    required
                    value={newStudent.last_name}
                    onChange={e => setNewStudent({...newStudent, last_name: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الكلية</label>
                  <input 
                    type="text"
                    value={newStudent.college_name}
                    onChange={e => setNewStudent({...newStudent, college_name: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">السنة الدراسية</label>
                  <input 
                    type="text"
                    value={newStudent.academic_year}
                    onChange={e => setNewStudent({...newStudent, academic_year: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الهاتف</label>
                  <input 
                    type="text"
                    required
                    value={newStudent.phone}
                    onChange={e => setNewStudent({...newStudent, phone: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">رقم ولي الأمر</label>
                  <input 
                    type="text"
                    value={newStudent.parent_phone}
                    onChange={e => setNewStudent({...newStudent, parent_phone: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">المحافظة</label>
                  <input 
                    type="text"
                    value={newStudent.governorate}
                    onChange={e => setNewStudent({...newStudent, governorate: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">العنوان التفصيلي</label>
                  <input 
                    type="text"
                    value={newStudent.address_detailed}
                    onChange={e => setNewStudent({...newStudent, address_detailed: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">النوع</label>
                  <select 
                    value={newStudent.gender}
                    onChange={e => setNewStudent({...newStudent, gender: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  >
                    <option value="">اختر النوع</option>
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">كيف عرفتنا؟</label>
                  <input 
                    type="text"
                    value={newStudent.how_did_you_know}
                    onChange={e => setNewStudent({...newStudent, how_did_you_know: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="pt-4 border-t border-border-card flex gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-bg-main py-2 rounded-xl font-bold transition-colors"
                >
                  {isSubmitting ? "جاري الإضافة..." : "حفظ الطالب"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-bg-hover hover:bg-hover-table text-text-body py-2 rounded-xl font-bold transition-colors border border-border-card"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editStudent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-bg-card border border-border-card rounded-2xl w-full max-w-lg overflow-hidden relative">
            <div className="p-6 border-b border-border-card flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-title">تعديل بيانات الطالب</h3>
              <button 
                onClick={() => setEditStudent(null)}
                className="text-text-muted hover:text-text-title transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">البريد الإلكتروني</label>
                 <input 
                   type="email"
                   required
                   value={editStudent?.email || ""}
                   onChange={e => setEditStudent({...editStudent, email: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الاسم الأول</label>
                  <input 
                    type="text"
                    required
                    value={editStudent?.first_name || ""}
                    onChange={e => setEditStudent({...editStudent, first_name: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الاسم الأخير</label>
                  <input 
                    type="text"
                    required
                    value={editStudent?.last_name || ""}
                    onChange={e => setEditStudent({...editStudent, last_name: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الكلية</label>
                  <input 
                    type="text"
                    value={editStudent?.college_name || ""}
                    onChange={e => setEditStudent({...editStudent, college_name: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">السنة الدراسية</label>
                  <input 
                    type="text"
                    value={editStudent?.academic_year || ""}
                    onChange={e => setEditStudent({...editStudent, academic_year: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">الهاتف</label>
                  <input 
                    type="text"
                    required
                    value={editStudent?.phone || ""}
                    onChange={e => setEditStudent({...editStudent, phone: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">رقم ولي الأمر</label>
                  <input 
                    type="text"
                    value={editStudent?.parent_phone || ""}
                    onChange={e => setEditStudent({...editStudent, parent_phone: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">المحافظة</label>
                  <input 
                    type="text"
                    value={editStudent?.governorate || ""}
                    onChange={e => setEditStudent({...editStudent, governorate: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">العنوان التفصيلي</label>
                  <input 
                    type="text"
                    value={editStudent?.address_detailed || ""}
                    onChange={e => setEditStudent({...editStudent, address_detailed: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">النوع</label>
                  <select 
                    value={editStudent?.gender || ""}
                    onChange={e => setEditStudent({...editStudent, gender: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  >
                    <option value="">اختر النوع</option>
                    <option value="male">ذكر</option>
                    <option value="female">أنثى</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-body mb-1">كيف عرفتنا؟</label>
                  <input 
                    type="text"
                    value={editStudent?.how_did_you_know || ""}
                    onChange={e => setEditStudent({...editStudent, how_did_you_know: e.target.value})}
                    className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                  />
                </div>
              </div>
              
              <div className="pt-4 border-t border-border-card flex gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-bg-main py-2 rounded-xl font-bold transition-colors"
                >
                  {isSubmitting ? "جاري الحفظ..." : "حفظ التعديلات"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditStudent(null)}
                  className="flex-1 bg-bg-hover hover:bg-hover-table text-text-body py-2 rounded-xl font-bold transition-colors border border-border-card"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
