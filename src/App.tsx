import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { HomeMenu } from "./components/HomeMenu";
import { Students } from "./components/Students";
import { Courses } from "./components/Courses";
import { CourseContents } from "./components/CourseContents";
import { FreeCourses } from "./components/FreeCourses";
import { StudyLevels } from "./components/StudyLevels";
import { Subscriptions } from "./components/Subscriptions";
import { Exams } from "./components/Exams";
import { Homeworks } from "./components/Homeworks";
import { Certificates } from "./components/Certificates";
import { TopStudents } from "./components/TopStudents";
import { Revenue } from "./components/Revenue";
import { Settings } from "./components/Settings";
import { Login } from "./components/Login";
import Alerts from "./components/Alerts";
import { ChargeRequests } from "./components/ChargeRequests";
import { ChargeCards } from "./components/ChargeCards";
import { SupportChat } from "./components/SupportChat";
import { Toaster } from "react-hot-toast";
import { Loader2, BookMarked } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("الرئيسية");
  const [session, setSession] = useState<any>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.email) {
        // verify admin
        const { data: adminData, error } = await supabase
          .from('admins')
          .select('*')
          .eq('email', session.user.email)
          .single();
          
        if (error || !adminData) {
          await supabase.auth.signOut();
          setSession(null);
        } else {
          setSession(session);
        }
      } else {
        setSession(session);
      }
      
      setIsInitializing(false);
    }
    
    checkAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (_event === 'SIGNED_IN' && session?.user?.email) {
        const { data: adminData, error } = await supabase
          .from('admins')
          .select('*')
          .eq('email', session.user.email)
          .single();
          
        if (error || !adminData) {
          await supabase.auth.signOut();
          setSession(null);
          return;
        } else {
          setSession(session);
          setShowSplash(true);
          setTimeout(() => setShowSplash(false), 2500);
        }
      } else if (_event === 'SIGNED_OUT') {
         setSession(null);
      } else if (session) {
         setSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!session) {
    return <Login onLoginSuccess={() => {}} />;
  }

  if (showSplash) {
    return (
      <div className="min-h-screen bg-bg-main flex flex-col items-center justify-center relative overflow-hidden">
         <div className="absolute inset-0 flex items-center justify-center opacity-5">
           <img src="/src/assets/images/eshrah_teb_logo_1782139372017.jpg" alt="إشرح طب" className="w-96 h-96 object-contain mix-blend-multiply" />
         </div>
         <div className="z-10 flex flex-col items-center animate-fade-in-up">
           <div className="w-32 h-32 rounded-3xl bg-white shadow-2xl flex items-center justify-center mb-6 animate-bounce-slow overflow-hidden p-2">
              <img src="/src/assets/images/eshrah_teb_logo_1782139372017.jpg" alt="إشرح طب" className="w-full h-full object-contain" />
           </div>
           <h1 className="text-4xl font-bold text-text-title mb-2">إشرحــ طب</h1>
           <p className="text-lg text-text-muted">نظام الإدارة الذكي</p>
           <div className="mt-8">
             <div className="w-48 h-1 bg-border-card rounded-full overflow-hidden">
               <div className="h-full bg-primary-500 rounded-full animate-progress-bar"></div>
             </div>
           </div>
         </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main">
      <Toaster position="top-center" />
      
      <main className="flex-1 overflow-y-auto w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24">
          <Header 
            activeTab={activeTab} 
            onBack={activeTab !== "الرئيسية" ? () => setActiveTab("الرئيسية") : undefined} 
          />
          
          <div className="mt-6">
            {activeTab === "الرئيسية" && <HomeMenu onNavigate={(tab) => setActiveTab(tab)} />}
            {activeTab === "لوحة التحكم" && <Dashboard />}
            {activeTab === "الطلاب" && <Students />}
            {activeTab === "التنبيهات" && <Alerts />}
            {activeTab === "الدعم الفني" && <SupportChat />}
            {activeTab === "الدورات" && <Courses />}
            {activeTab === "محتوى الدورات" && <CourseContents />}
            {activeTab === "الدورات المجانية" && <FreeCourses />}
            {activeTab === "المراحل الدراسية" && <StudyLevels />}
            {activeTab === "الاشتراكات" && <Subscriptions />}
            {activeTab === "طلبات الشحن" && <ChargeRequests />}
            {activeTab === "كروت الشحن" && <ChargeCards />}
            {activeTab === "الامتحانات" && <Exams />}
            {activeTab === "الواجبات" && <Homeworks />}
            {activeTab === "الشهادات" && <Certificates />}
            {activeTab === "أوائل الشهر" && <TopStudents />}
            {activeTab === "الإيرادات" && <Revenue />}
            {activeTab === "الإعدادات" && <Settings />}
          </div>
        </div>
      </main>
    </div>
  );
}
