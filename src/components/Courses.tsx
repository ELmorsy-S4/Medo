import { Search, Plus, LayoutGrid, List, User, Star, Clock, FileText, Users, Edit, Trash2, X } from "lucide-react";
import { cn } from "../lib/utils";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function Courses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editCourse, setEditCourse] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: "", description: "", price: "", image_url: "", semester: "", features: [] as string[], end_date: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [featureInput, setFeatureInput] = useState('');
  const [editFeatureInput, setEditFeatureInput] = useState('');

  async function fetchCourses() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.from('paycourses').select('*');
      if (error) throw error;
      if (data) {
        setCourses(data);
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCourse) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('paycourses')
        .update({
          title: editCourse.title,
          description: editCourse.description,
          price: editCourse.price,
          image_url: editCourse.image_url,
          semester: editCourse.semester,
          features: editCourse.features,
          end_date: editCourse.end_date || null
        })
        .eq('id', editCourse.id);

      if (error) throw error;
      setEditCourse(null);
      fetchCourses();
    } catch (err) {
      console.error("Error updating course:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.title) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('paycourses').insert([{
        title: newCourse.title,
        description: newCourse.description,
        price: newCourse.price,
        image_url: newCourse.image_url,
        semester: newCourse.semester,
        features: newCourse.features,
        end_date: newCourse.end_date || null
      }]);
      
      if (error) throw error;
      
      setIsModalOpen(false);
      setNewCourse({ title: "", description: "", price: "", image_url: "", semester: "", features: [], end_date: "" });
      fetchCourses();
    } catch (error) {
      console.error("Error adding course:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {

    try {
      const { error } = await supabase.from('paycourses').delete().eq('id', id);
      if (error) throw error;
      fetchCourses();

    } catch (err) {
      console.error("Error deleting course:", err);

    }
  };

  return (
    <div className="space-y-6">
      {/* Top Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full sm:w-96">
          <input
            type="text"
            placeholder="البحث عن دورة مدفوعة..."
            className="w-full bg-bg-card border border-border-card rounded-xl py-3 pr-11 pl-4 text-text-title placeholder:text-text-muted focus:outline-none focus:border-primary-500/50 transition-colors"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="w-5 h-5 text-text-muted absolute right-4 top-1/2 -translate-y-1/2" />
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex bg-bg-card border border-border-card rounded-xl p-1 shrink-0">
                <button 
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-text-muted hover:text-text-title'}`}
                  onClick={() => setViewMode('grid')}
                >
                    <LayoutGrid className="w-5 h-5" />
                </button>
                <button 
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-text-muted hover:text-text-title'}`}
                  onClick={() => setViewMode('list')}
                >
                    <List className="w-5 h-5" />
                </button>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-3 rounded-xl font-medium transition-colors w-full sm:w-auto justify-center"
            >
              <Plus className="w-5 h-5" />
              <span>إنشاء دورة جديدة</span>
            </button>
        </div>
      </div>

      {/* Grid or List View */}
      <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
        {courses.filter(c => (c.title || '').toLowerCase().includes(searchQuery.toLowerCase())).map((course) => (
          <div key={course.id} className={`bg-bg-card border border-border-card rounded-3xl overflow-hidden flex ${viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'}`}>
            
            {/* Card Header with Image */}
            <div className={`relative bg-bg-hover shrink-0 ${viewMode === 'list' ? 'h-48 sm:h-auto sm:w-64' : 'h-48 w-full'}`}>
              {course.image_url ? (
                <img src={course.image_url} alt={course.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-600 to-primary-900">
                  <h3 className="text-2xl font-bold text-white text-center px-4">{course.title}</h3>
                </div>
              )}
              {course.semester && (
                <span className="absolute top-4 left-4 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                  {course.semester}
                </span>
              )}
            </div>

            {/* Card Body */}
            <div className="p-6 flex flex-col gap-4 flex-1">
              <h3 className="text-xl font-bold text-text-title">
                  {course.title}
              </h3>
              <p className="text-text-muted text-sm leading-relaxed line-clamp-2 min-h-[40px]">
                {course.description}
              </p>

              {course.features && Array.isArray(course.features) && course.features.length > 0 && (
                <div className="space-y-2 mt-2 min-h-[50px]">
                   {course.features.slice(0, 2).map((feature: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-text-body">
                         <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                         <span className="line-clamp-2">{feature}</span>
                      </div>
                   ))}
                </div>
              )}

              {(course.created_at || course.end_date) && (
                <div className="space-y-1 text-xs text-text-muted mt-2 border-t border-border-card pt-2">
                  {course.created_at && (
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-text-body">تاريخ الإنشاء:</span>
                      <span>{new Date(course.created_at).toLocaleDateString('ar-EG')}</span>
                    </div>
                  )}
                  {course.end_date && (
                    <div className="flex items-center gap-1 text-error-500">
                      <span className="font-semibold">تاريخ الانتهاء:</span>
                      <span>{new Date(course.end_date).toLocaleDateString('ar-EG')}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-auto pt-4 border-t border-border-card flex items-center justify-between">
                <div className="flex items-center gap-1 text-primary-500 font-bold text-2xl">
                   {course.price || "0"} <span className="text-sm font-normal">ج.م</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditCourse(course)}
                    className="p-2 text-text-muted hover:text-primary-500 transition-colors bg-bg-main rounded-lg border border-border-card"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="p-2 text-text-muted hover:text-error-500 transition-colors bg-bg-main rounded-lg border border-border-card"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-bg-card border border-border-card rounded-2xl w-full max-w-lg overflow-hidden relative">
            <div className="p-6 border-b border-border-card flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-title">إنشاء دورة مدفوعة جديدة</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-text-muted hover:text-text-title transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">الاسم</label>
                 <input 
                   type="text"
                   required
                   value={newCourse.title}
                   onChange={e => setNewCourse({...newCourse, title: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">الوصف</label>
                 <textarea 
                   rows={3}
                   value={newCourse.description}
                   onChange={e => setNewCourse({...newCourse, description: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium text-text-body mb-1">السعر (ج.م)</label>
                   <input 
                     type="text"
                     value={newCourse.price}
                     onChange={e => setNewCourse({...newCourse, price: e.target.value})}
                     className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-text-body mb-1">الفصل الدراسي</label>
                   <input 
                     type="text"
                     value={newCourse.semester}
                     onChange={e => setNewCourse({...newCourse, semester: e.target.value})}
                     className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">رابط الصورة</label>
                 <input 
                   type="text"
                   value={newCourse.image_url}
                   onChange={e => setNewCourse({...newCourse, image_url: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
                <div>
                 <label className="block text-sm font-medium text-text-body mb-2">المميزات</label>
                 <div className="flex gap-2 text-sm mb-3 flex-wrap">
                   {newCourse.features.map((feature, i) => (
                     <div key={i} className="flex items-center gap-2 bg-primary-50 text-primary-600 px-3 py-1.5 rounded-lg">
                       <span>{feature}</span>
                       <button 
                         type="button" 
                         onClick={() => setNewCourse({...newCourse, features: newCourse.features.filter((_, index) => index !== i)})}
                         className="hover:text-primary-800 transition-colors"
                       >
                         <X className="w-4 h-4" />
                       </button>
                     </div>
                   ))}
                 </div>
                 <div className="flex gap-2">
                   <input 
                     type="text"
                     placeholder="أضف ميزة..."
                     value={featureInput}
                     onChange={e => setFeatureInput(e.target.value)}
                     onKeyDown={e => {
                       if (e.key === 'Enter') {
                         e.preventDefault();
                         if (featureInput.trim()) {
                           setNewCourse({...newCourse, features: [...newCourse.features, featureInput.trim()]});
                           setFeatureInput('');
                         }
                       }
                     }}
                     className="flex-1 bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   />
                   <button
                     type="button"
                     onClick={() => {
                       if (featureInput.trim()) {
                         setNewCourse({...newCourse, features: [...newCourse.features, featureInput.trim()]});
                         setFeatureInput('');
                       }
                     }}
                     className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors font-medium text-sm"
                   >
                     إضافة
                   </button>
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">تاريخ الانتهاء (اختياري)</label>
                 <input 
                   type="datetime-local"
                   value={newCourse.end_date}
                   onChange={e => setNewCourse({...newCourse, end_date: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   dir="ltr"
                 />
               </div>
               <div className="pt-4 border-t border-border-card flex gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-bg-main py-2 rounded-xl font-bold transition-colors"
                >
                  {isSubmitting ? "جاري الإضافة..." : "حفظ الدورة"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-bg-hover hover:bg-hover-table text-text-body py-2 rounded-xl font-bold transition-colors border border-border-card"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editCourse && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-bg-card border border-border-card rounded-2xl w-full max-w-lg overflow-hidden relative">
            <div className="p-6 border-b border-border-card flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-title">تعديل الدورة المدفوعة</h3>
              <button 
                onClick={() => setEditCourse(null)}
                className="text-text-muted hover:text-text-title transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">الاسم</label>
                 <input 
                   type="text"
                   required
                   value={editCourse.title || ""}
                   onChange={e => setEditCourse({...editCourse, title: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">الوصف</label>
                 <textarea 
                   rows={3}
                   value={editCourse.description || ""}
                   onChange={e => setEditCourse({...editCourse, description: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium text-text-body mb-1">السعر (ج.م)</label>
                   <input 
                     type="text"
                     value={editCourse.price || ""}
                     onChange={e => setEditCourse({...editCourse, price: e.target.value})}
                     className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-text-body mb-1">الفصل الدراسي</label>
                   <input 
                     type="text"
                     value={editCourse.semester || ""}
                     onChange={e => setEditCourse({...editCourse, semester: e.target.value})}
                     className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">رابط الصورة</label>
                 <input 
                   type="text"
                   value={editCourse.image_url || ""}
                   onChange={e => setEditCourse({...editCourse, image_url: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-2">المميزات</label>
                 <div className="flex gap-2 text-sm mb-3 flex-wrap">
                   {(editCourse.features || []).map((feature: string, i: number) => (
                     <div key={i} className="flex items-center gap-2 bg-primary-50 text-primary-600 px-3 py-1.5 rounded-lg">
                       <span>{feature}</span>
                       <button 
                         type="button" 
                         onClick={() => setEditCourse({...editCourse, features: (editCourse.features || []).filter((_: string, index: number) => index !== i)})}
                         className="hover:text-primary-800 transition-colors"
                       >
                         <X className="w-4 h-4" />
                       </button>
                     </div>
                   ))}
                 </div>
                 <div className="flex gap-2">
                   <input 
                     type="text"
                     placeholder="أضف ميزة..."
                     value={editFeatureInput}
                     onChange={e => setEditFeatureInput(e.target.value)}
                     onKeyDown={e => {
                       if (e.key === 'Enter') {
                         e.preventDefault();
                         if (editFeatureInput.trim()) {
                           setEditCourse({...editCourse, features: [...(editCourse.features || []), editFeatureInput.trim()]});
                           setEditFeatureInput('');
                         }
                       }
                     }}
                     className="flex-1 bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   />
                   <button
                     type="button"
                     onClick={() => {
                       if (editFeatureInput.trim()) {
                         setEditCourse({...editCourse, features: [...(editCourse.features || []), editFeatureInput.trim()]});
                         setEditFeatureInput('');
                       }
                     }}
                     className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors font-medium text-sm"
                   >
                     إضافة
                   </button>
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-text-body mb-1">تاريخ الانتهاء (اختياري)</label>
                 <input 
                   type="datetime-local"
                   value={editCourse.end_date ? new Date(editCourse.end_date).toISOString().slice(0, 16) : ""}
                   onChange={e => setEditCourse({...editCourse, end_date: e.target.value})}
                   className="w-full bg-bg-main border border-border-card rounded-xl px-4 py-2 text-text-body focus:outline-none focus:border-primary-500 transition-colors"
                   dir="ltr"
                 />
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
                  onClick={() => setEditCourse(null)}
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
