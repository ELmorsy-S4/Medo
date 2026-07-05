import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CreditCard, Check, X, Search, Loader2 } from 'lucide-react';

export function ChargeRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  async function fetchRequests() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('charge_requests')
        .select(`
          *,
          students (
            first_name,
            last_name,
            email,
            phone
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (err) {
      console.error("Error fetching charge requests:", err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleStatusUpdate = async (req: any, newStatus: 'approved' | 'rejected') => {
    setIsProcessing(req.id);
    try {
      if (newStatus === 'approved') {
        const { data: updatedData, error } = await supabase
          .from('charge_requests')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', req.id)
          .select()
          .single();

        if (error) throw error;

        // Open WhatsApp
        const code = updatedData?.charge_code || 'سيظهر الكود قريباً';
        const phone = req.students?.phone || req.sender_phone;
        const message = encodeURIComponent(`مرحباً ${req.students?.first_name || ''}،\nتم قبول طلب الشحن الخاص بك بقيمة ${req.amount} جنيه.\nكود الشحن الخاص بك هو: ${code}\nيمكنك استخدامه لشحن محفظتك في المنصة.`);
        
        // Use 2 before Egyptian numbers if they start with 01
        let formattedPhone = phone;
        if (formattedPhone.startsWith('01')) {
          formattedPhone = `2${formattedPhone}`;
        }
        
        window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');

      } else {
        const { error } = await supabase
          .from('charge_requests')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', req.id);

        if (error) throw error;
      }

      await fetchRequests();
    } catch (err) {
      console.error("Error updating request status:", err);
      alert("حدث خطأ أثناء تحديث حالة الطلب");
    } finally {
      setIsProcessing(null);
    }
  };

  const filteredRequests = requests.filter(req => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const studentName = `${req.students?.first_name || ''} ${req.students?.last_name || ''}`.toLowerCase();
    return studentName.includes(q) || 
           req.sender_phone?.includes(q) || 
           req.students?.phone?.includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input
            type="text"
            placeholder="البحث برقم الهاتف أو اسم الطالب..."
            className="w-full bg-bg-card border border-border-card rounded-xl py-3 pr-11 pl-4 text-text-title placeholder:text-text-muted focus:outline-none focus:border-primary-500/50 transition-colors shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-bg-card border border-border-card rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-bg-main border-b border-border-card">
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">اسم الطالب</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">رقم المرسل</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">المبلغ</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">تاريخ الطلب</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">الحالة</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted w-32">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-card">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-500" />
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="w-8 h-8 opacity-50" />
                      <p>لا توجد طلبات شحن مطابقة</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-bg-main transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-text-title">
                        {req.students?.first_name} {req.students?.last_name}
                      </div>
                      <div className="text-xs text-text-muted">{req.students?.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-text-body font-mono" dir="ltr">{req.sender_phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-emerald-500">{req.amount} ج.م</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {new Date(req.created_at).toLocaleDateString('ar-EG')}
                      <br />
                      <span className="text-xs">{new Date(req.created_at).toLocaleTimeString('ar-EG')}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        req.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                        req.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {req.status === 'pending' ? 'قيد الانتظار' :
                         req.status === 'approved' ? 'مقبول' : 'مرفوض'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {req.status === 'pending' ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStatusUpdate(req, 'approved')}
                            disabled={isProcessing === req.id}
                            className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 flex items-center justify-center transition-colors disabled:opacity-50"
                            title="قبول"
                          >
                            {isProcessing === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(req, 'rejected')}
                            disabled={isProcessing === req.id}
                            className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 flex items-center justify-center transition-colors disabled:opacity-50"
                            title="رفض"
                          >
                            {isProcessing === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-text-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
