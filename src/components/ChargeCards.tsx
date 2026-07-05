import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CreditCard, Plus, FileText, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportToProfessionalExcel } from '../lib/excel';

export function ChargeCards() {
  const [cards, setCards] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const [newCardsParams, setNewCardsParams] = useState<{ amount: number | string; quantity: number | string }>({
    amount: 100,
    quantity: 10
  });

  useEffect(() => {
    fetchCards();
  }, []);

  async function fetchCards() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('charge_cards')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        if (error.code === 'PGRST204') {
          // Table doesn't exist or similar, ignore or show empty
          setCards([]);
          return;
        }
        throw error;
      }
      setCards(data || []);
    } catch (err) {
      console.error("Error fetching charge cards:", err);
    } finally {
      setIsLoading(false);
    }
  }

  const generateRandomCode = () => {
    let code = '';
    for (let i = 0; i < 16; i++) {
      code += Math.floor(Math.random() * 10).toString();
    }
    return code;
  };

  const handleGenerateCards = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(newCardsParams.amount);
    const quantity = Number(newCardsParams.quantity);

    if (amount <= 0 || quantity <= 0 || isNaN(amount) || isNaN(quantity)) {
      toast.error('يرجى إدخال قيم صحيحة للمبلغ والعدد');
      return;
    }

    setIsGenerating(true);
    try {
      const cardsToInsert = Array.from({ length: quantity }).map(() => ({
        code: generateRandomCode(),
        amount: amount,
        is_used: false
      }));

      const { error } = await supabase
        .from('charge_cards')
        .insert(cardsToInsert);

      if (error) throw error;
      
      toast.success(`تم إنشاء ${newCardsParams.quantity} كارت شحن بنجاح`);
      setIsAddModalOpen(false);
      await fetchCards();
    } catch (err: any) {
      console.error("Error generating cards:", err);
      toast.error(err.message || "حدث خطأ أثناء إنشاء كروت الشحن");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteCard = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الكارت؟')) return;
    
    try {
      const { error } = await supabase
        .from('charge_cards')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('تم الحذف بنجاح');
      await fetchCards();
    } catch (err) {
      console.error("Error deleting card:", err);
      toast.error('حدث خطأ أثناء الحذف');
    }
  };

  const exportToExcel = async () => {
    const headers = [
      { header: 'الكود', key: 'code', width: 25 },
      { header: 'المبلغ', key: 'amount', width: 15 },
      { header: 'الحالة', key: 'status', width: 15 },
      { header: 'تاريخ الإنشاء', key: 'created_at', width: 20 },
      { header: 'تاريخ الاستخدام', key: 'used_at', width: 20 },
    ];
    
    const data = cards.map(c => ({
      code: c.code,
      amount: c.amount,
      status: c.is_used ? 'مستخدم' : 'غير مستخدم',
      created_at: new Date(c.created_at).toLocaleDateString('ar-EG'),
      used_at: c.used_at ? new Date(c.used_at).toLocaleDateString('ar-EG') : '-'
    }));
    
    await exportToProfessionalExcel({
      filename: `كروت_الشحن_${new Date().toISOString().split('T')[0]}`,
      sheetName: 'كروت الشحن',
      headers,
      data
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto ml-auto">
          <button 
             onClick={exportToExcel}
             className="flex items-center justify-center gap-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 px-4 py-3 rounded-xl font-medium transition-colors border border-emerald-200 flex-1 sm:flex-none"
          >
            <FileText className="w-5 h-5" />
            <span className="hidden sm:inline">تصدير Excel</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-3 rounded-xl font-medium transition-colors flex-1 sm:flex-none shadow-md hover:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>إنشاء كروت شحن</span>
          </button>
        </div>
      </div>

      <div className="bg-bg-card border border-border-card rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-bg-main border-b border-border-card">
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">كود الشحن</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">المبلغ</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">الحالة</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">تاريخ الإنشاء</th>
                <th className="px-6 py-4 text-sm font-semibold text-text-muted">تاريخ الاستخدام</th>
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
              ) : cards.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="w-8 h-8 opacity-50" />
                      <p>لا توجد كروت شحن</p>
                    </div>
                  </td>
                </tr>
              ) : (
                cards.map((card) => (
                  <tr key={card.id} className="hover:bg-bg-main transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-mono font-bold tracking-widest text-text-title" dir="ltr">
                        {card.code.match(/.{1,4}/g)?.join('-')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-emerald-500">{card.amount} ج.م</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        card.is_used ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {card.is_used ? 'مستخدم' : 'غير مستخدم'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {new Date(card.created_at).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted">
                      {card.used_at ? new Date(card.used_at).toLocaleDateString('ar-EG') : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDeleteCard(card.id)}
                        className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in-up">
            <div className="p-6 border-b border-border-card">
              <h2 className="text-xl font-bold text-text-title">إنشاء كروت شحن جديدة</h2>
            </div>
            
            <form onSubmit={handleGenerateCards} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-body mb-2">عدد الكروت المراد إنشائها</label>
                <input 
                  type="number"
                  required
                  min="1"
                  max="1000"
                  value={newCardsParams.quantity}
                  onChange={e => setNewCardsParams({...newCardsParams, quantity: e.target.value === '' ? '' : parseInt(e.target.value)})}
                  className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-body mb-2">المبلغ لكل كارت (ج.م)</label>
                <input 
                  type="number"
                  required
                  min="1"
                  value={newCardsParams.amount}
                  onChange={e => setNewCardsParams({...newCardsParams, amount: e.target.value === '' ? '' : parseInt(e.target.value)})}
                  className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="submit"
                  disabled={isGenerating}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 text-white py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  <span>إنشاء الكروت</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 bg-bg-main hover:bg-bg-input text-text-body py-2.5 rounded-xl font-medium transition-colors"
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
