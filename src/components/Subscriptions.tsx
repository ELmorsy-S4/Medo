import { CreditCard, CheckCircle, Clock, DollarSign, Plus, Trash2 } from "lucide-react";
import { StatCard } from "./StatCard";
import { cn } from "../lib/utils";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, annual: 0, revenue: "0" });

  async function fetchSubscriptions() {
    setIsLoading(true);
    try {
      const [
        { data: subsData, error: subsError },
        { data: revenueData },
        { data: payCourses },
        { data: freeCourses }
      ] = await Promise.all([
        supabase.from('student_subscriptions').select(`
          id,
          course_id,
          created_at,
          students (
            first_name,
            last_name
          )
        `),
        supabase.from('revenue_details').select('*'),
        supabase.from('paycourses').select('id, title'),
        supabase.from('freecourses').select('id, title')
      ]);
      
      if (subsError) throw subsError;
      
      if (subsData) {
        // Map courses
        const coursesMap = new Map();
        payCourses?.forEach(c => coursesMap.set(c.id, c.title));
        freeCourses?.forEach(c => coursesMap.set(c.id, c.title));

        const formattedSubs = subsData.map((sub: any) => {
          let studentName = 'طالب غير معروف';
          if (sub.students) {
            if (Array.isArray(sub.students) && sub.students.length > 0) {
              studentName = `${sub.students[0].first_name} ${sub.students[0].last_name}`;
            } else if (!Array.isArray(sub.students)) {
              studentName = `${sub.students.first_name} ${sub.students.last_name}`;
            }
          }
            
          return {
            id: sub.id,
            name: studentName,
            initial: studentName.charAt(0) || 'ط',
            course: coursesMap.get(sub.course_id) || 'دورة غير معروفة',
            start_date: new Date(sub.created_at).toLocaleDateString('ar-EG'),
            status: 'نشط',
            status_color: 'text-success-500 bg-success-500/10 border-success-500/20'
          };
        });

        setSubscriptions(formattedSubs);
        
        let totalRevenue = 0;
        if (revenueData) {
          totalRevenue = revenueData.reduce((sum, item) => {
            const val = parseFloat(item.net_revenue?.replace(/,/g, '') || '0');
            return sum + val;
          }, 0);
        }
        
        setStats({
          total: subsData.length,
          active: subsData.length, // Assuming all student_subscriptions are active
          annual: 0,
          revenue: totalRevenue >= 1000 ? (totalRevenue / 1000).toFixed(1) + 'K' : totalRevenue.toString()
        });
      }
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الاشتراك؟')) return;
    try {
      const { error } = await supabase.from('student_subscriptions').delete().eq('id', id);
      if (error) throw error;
      fetchSubscriptions();
    } catch (err) {
      console.error("Error deleting subscription:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title=""
          value={stats.total.toString()}
          subtext="إجمالي الاشتراكات"
          icon={CreditCard}
          colorClass="bg-primary-500 shadow-primary-500/20"
        />
        <StatCard
          title=""
          value={stats.active.toString()}
          subtext="اشتراكات نشطة"
          icon={CheckCircle}
          colorClass="bg-success-500 shadow-success-500/20"
        />
        <StatCard
          title=""
          value={stats.annual.toString()}
          subtext="اشتراكات سنوية"
          icon={Clock}
          colorClass="bg-warning-500 shadow-warning-500/20"
        />
        <StatCard
          title=""
          value={stats.revenue}
          subtext="إجمالي الإيرادات"
          icon={DollarSign}
          colorClass="bg-info-500 shadow-info-500/20"
        />
      </div>

      {/* Table Section */}
      <div className="bg-bg-card border border-border-card rounded-3xl overflow-hidden">
        {/* Table Header / Actions */}
        <div className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-card bg-bg-hover">
          <h3 className="text-xl font-bold text-text-title">قائمة الاشتراكات</h3>
          <button className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors w-full sm:w-auto justify-center">
            <Plus className="w-5 h-5" />
            <span>إضافة اشتراك جديد</span>
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-border-card bg-bg-hover">
                <th className="py-5 px-6 text-sm font-semibold text-text-body">الطالب</th>
                <th className="py-5 px-6 text-sm font-semibold text-text-body">الدورة</th>
                <th className="py-5 px-6 text-sm font-semibold text-text-body whitespace-nowrap">تاريخ الاشتراك</th>
                <th className="py-5 px-6 text-sm font-semibold text-text-body">الحالة</th>
                <th className="py-5 px-6 text-sm font-semibold text-text-body whitespace-nowrap">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-divide-card">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    جاري التحميل...
                  </td>
                </tr>
              ) : subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    لا توجد اشتراكات
                  </td>
                </tr>
              ) : subscriptions.map((sub) => (
                <tr key={sub.id} className="hover:bg-hover-table transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center text-white font-bold shrink-0">
                        {sub.initial}
                      </div>
                      <span className="text-text-title font-medium whitespace-nowrap">{sub.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-text-body text-sm max-w-[200px] truncate">{sub.course}</td>
                  <td className="py-4 px-6 text-text-muted text-sm font-mono tracking-tight">{sub.start_date}</td>
                  <td className="py-4 px-6">
                    <span className={cn("px-3 py-1 text-xs font-medium border rounded-full whitespace-nowrap", sub.status_color)}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <button 
                      onClick={() => handleDelete(sub.id)}
                      className="hover:text-error-500 transition-colors p-2 text-text-muted bg-bg-main border border-border-card rounded-lg"
                      title="حذف الاشتراك"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
