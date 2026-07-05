import React, { useState, useEffect } from "react";
import { 
  Users, 
  Megaphone, 
  BookOpen, 
  Library, 
  Gift, 
  GraduationCap, 
  BadgeCheck, 
  Wallet, 
  Ticket,
  ClipboardList,
  BookCheck,
  Award, 
  Settings, 
  Trophy, 
  LayoutDashboard, 
  Loader2,
  TrendingUp,
  MessageCircle
} from "lucide-react";
import { supabase } from "../lib/supabase";

interface HomeMenuProps {
  onNavigate: (tab: string) => void;
}

const menuSections = [
  { icon: Users, label: "الطلاب", color: "bg-blue-500", text: "إدارة بيانات وملفات الطلاب" },
  { icon: Megaphone, label: "التنبيهات", color: "bg-amber-500", text: "البث المباشر والإشعارات" },
  { icon: MessageCircle, label: "الدعم الفني", color: "bg-pink-500", text: "رسائل واستفسارات الطلاب" },
  { icon: BookOpen, label: "الدورات", color: "bg-primary-500", text: "إنشاء الدورات المدفوعة" },
  { icon: Library, label: "محتوى الدورات", color: "bg-purple-500", text: "إدارة الدروس والمرفقات" },
  { icon: Gift, label: "الدورات المجانية", color: "bg-emerald-500", text: "المحتوى المجاني" },
  { icon: GraduationCap, label: "المراحل الدراسية", color: "bg-orange-500", text: "الفرق التعليمية وأقسامها" },
  { icon: BadgeCheck, label: "الاشتراكات", color: "bg-cyan-500", text: "حالات اشتراكات الطلاب" },
  { icon: Wallet, label: "طلبات الشحن", color: "bg-emerald-500", text: "إدارة طلبات شحن المحفظة" },
  { icon: Ticket, label: "كروت الشحن", color: "bg-blue-500", text: "توليد كروت الشحن والأكواد" },
  { icon: ClipboardList, label: "الامتحانات", color: "bg-rose-500", text: "بنك الأسئلة والاختبارات" },
  { icon: BookCheck, label: "الواجبات", color: "bg-indigo-500", text: "التكليفات والواجبات" },
  { icon: Award, label: "الشهادات", color: "bg-yellow-500", text: "شهادات إتمام الدورات" },
  { icon: Trophy, label: "أوائل الشهر", color: "bg-yellow-400", text: "قائمة المتفوقين" },
  { icon: TrendingUp, label: "الإيرادات", color: "bg-success-500", text: "تقارير الحسابات والمبيعات" },
  { icon: Settings, label: "الإعدادات", color: "bg-slate-500", text: "إعدادات المنصة" },
];

export function HomeMenu({ onNavigate }: HomeMenuProps) {
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);

  useEffect(() => {
    async function fetchActivities() {
      try {
        const { data: students } = await supabase.from('students').select('name, created_at').order('created_at', { ascending: false }).limit(3);
        const { data: alerts } = await supabase.from('alerts').select('title, created_at').order('created_at', { ascending: false }).limit(3);
        const { data: courses } = await supabase.from('paycourses').select('title, created_at').order('created_at', { ascending: false }).limit(3);

        const logs: any[] = [];
        
        if (students) {
          students.forEach(s => logs.push({
            action: "طالب جديد انضم",
            target: Math.random() > 0.5 ? "تسجيل جديد" : s.name || "مستخدم جديد",
            time: new Date(s.created_at).toLocaleString('ar-EG'),
            timestamp: new Date(s.created_at).getTime(),
            color: "bg-blue-500"
          }));
        }

        if (alerts) {
          alerts.forEach(a => logs.push({
            action: "تم نشر إشعار",
            target: a.title,
            time: new Date(a.created_at).toLocaleString('ar-EG'),
            timestamp: new Date(a.created_at).getTime(),
            color: "bg-amber-500"
          }));
        }

        if (courses) {
          courses.forEach(c => logs.push({
            action: "دورة جديدة",
            target: c.title,
            time: new Date(c.created_at).toLocaleString('ar-EG'),
            timestamp: new Date(c.created_at).getTime(),
            color: "bg-primary-500"
          }));
        }

        // sort descending by timestamp
        logs.sort((a, b) => b.timestamp - a.timestamp);
        
        setActivities(logs.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingActivities(false);
      }
    }
    
    fetchActivities();
  }, []);

  return (
    <div className="animate-fade-in-up">
      {/* Horizontal Dashboard Card */}
      <div 
        onClick={() => onNavigate("لوحة التحكم")}
        className="group bg-gradient-to-r from-primary-600 to-primary-500 border border-primary-400 rounded-3xl p-6 sm:p-8 hover:shadow-2xl hover:shadow-primary-500/20 hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-start mb-6"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 relative z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 text-white flex items-center justify-center shrink-0 backdrop-blur-sm border border-white/20 shadow-inner">
            <LayoutDashboard className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">لوحة التحكم والإحصائيات</h3>
            <p className="text-primary-100 text-sm sm:text-base">استعرض ملخص الحسابات، الأرباح، ونشاط الطلاب في المنصة</p>
          </div>
        </div>
        
        <div className="mt-6 sm:mt-0 relative z-10 w-full sm:w-auto">
           <button className="w-full sm:w-auto px-6 py-3 bg-white text-primary-600 font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-primary-50 transition-all flex items-center justify-center gap-2">
             عرض الإحصائيات
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          {/* Quick Actions Shortcuts */}
          <div className="bg-bg-card border border-border-card rounded-3xl p-6 shadow-sm mb-6">
            <h3 className="text-lg font-bold text-text-title mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center text-primary-500">⚡</span>
              إجراءات سريعة
            </h3>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => onNavigate("الدورات")} className="px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600 transition-colors flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> إضافة دورة جديدة
              </button>
              <button onClick={() => onNavigate("الطلاب")} className="px-4 py-2 bg-text-title text-bg-main rounded-xl text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
                <Users className="w-4 h-4" /> إضافة طالب
              </button>
              <button onClick={() => onNavigate("التنبيهات")} className="px-4 py-2 bg-info-500/10 text-info-600 rounded-xl text-sm font-medium hover:bg-info-500/20 transition-colors flex items-center gap-2">
                <Megaphone className="w-4 h-4" /> إرسال إشعار
              </button>
              <button onClick={() => onNavigate("الامتحانات")} className="px-4 py-2 bg-warning-500/10 text-warning-600 rounded-xl text-sm font-medium hover:bg-warning-500/20 transition-colors flex items-center gap-2">
                <ClipboardList className="w-4 h-4" /> إنشاء امتحان
              </button>
            </div>
          </div>
          
          {/* Grid of Other Sections */}
          <h3 className="text-lg font-bold text-text-title mb-4">أقسام النظام الرئيسية</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {menuSections.map((section, index) => (
              <div 
                key={index}
                onClick={() => onNavigate(section.label)}
                className="group bg-bg-card border border-border-card rounded-2xl p-4 sm:p-5 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden flex flex-col items-center sm:items-start text-center sm:text-start"
              >
                <div className={`absolute top-0 left-0 w-1 h-full ${section.color} opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block`}></div>
                <div className={`absolute top-0 left-0 w-full h-1 ${section.color} opacity-0 group-hover:opacity-100 transition-opacity sm:hidden`}></div>
                
                <div className={`w-12 h-12 rounded-xl mb-3 ${section.color} bg-opacity-10 text-opacity-100 flex items-center justify-center shrink-0`}>
                  <section.icon className={`w-6 h-6 ${section.color.replace('bg-', 'text-')}`} />
                </div>
                
                <h3 className="text-sm sm:text-lg font-bold text-text-title group-hover:text-primary-500 transition-colors mb-1">{section.label}</h3>
                <p className="text-[10px] sm:text-sm text-text-muted line-clamp-2 sm:line-clamp-none">{section.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          {/* Recent Activity Log */}
          <div className="bg-bg-card border border-border-card rounded-3xl p-6 shadow-sm h-full">
            <h3 className="text-lg font-bold text-text-title mb-5 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">⏱️</span>
              سجل النشاط الحديث
            </h3>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border-input before:to-transparent">
               {loadingActivities ? (
                 <div className="flex justify-center p-6"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>
               ) : activities.length === 0 ? (
                 <div className="text-center p-6 text-text-muted text-sm relative z-10 bg-bg-card">لا يوجـد أي نشاطات بعد.</div>
               ) : (
                 activities.map((act, i) => (
                   <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active animate-fade-in-up" style={{ animationDelay: `${i*100}ms`}}>
                     <div className="w-full mr-12 text-right">
                         <div className="bg-bg-input p-3 rounded-xl border border-border-input hover:border-primary-500/30 hover:shadow-md transition-all">
                           <div className="font-semibold text-text-title text-sm">{act.action}</div>
                           <div className="text-primary-500 text-xs font-bold mt-1 max-w-[200px] truncate">{act.target}</div>
                           <div className="text-text-muted text-[10px] mt-2 flex items-center gap-1">
                             <span className="w-1.5 h-1.5 rounded-full bg-text-muted/40"></span>
                             {act.time}
                           </div>
                         </div>
                     </div>
                     <div className={`absolute right-4 w-4 h-4 rounded-full ${act.color} ring-4 ring-bg-card flex items-center justify-center z-10 shadow-sm`}></div>
                   </div>
                 ))
               )}
            </div>
            
            <button className="w-full mt-6 py-2.5 rounded-xl border border-border-input text-text-body text-sm font-semibold hover:bg-bg-input transition-colors">
              عرض كل النشاطات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
