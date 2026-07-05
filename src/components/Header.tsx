import { Bell, Search, ArrowRight, Check } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";

interface HeaderProps {
  activeTab?: string;
  onBack?: () => void;
}

interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export function Header({ activeTab = "لوحة التحكم", onBack }: HeaderProps) {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const [userProfile, setUserProfile] = useState<{ email: string; name: string } | null>(null);

  useEffect(() => {
    async function fetchUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserProfile({
          email: user.email || "admin@academy.com",
          name: "مدير النظام"
        });
        
        // Try to fetch admin info
        if (user.email) {
          const { data } = await supabase.from('admins').select('name').eq('email', user.email).single();
          if (data && data.name) {
             setUserProfile(prev => prev ? { ...prev, name: data.name } : null);
          }
        }
      }
    }
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from("admin_notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      
      if (data && !error) {
        setNotifications(data);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Set up realtime subscription
    const channel = supabase
      .channel("admin_notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "admin_notifications",
        },
        (payload) => {
          setNotifications((prev) => [payload.new as AdminNotification, ...prev].slice(0, 10));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await supabase
        .from("admin_notifications")
        .update({ is_read: true })
        .eq("id", id);
      
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error("Error marking as read", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
      if (unreadIds.length === 0) return;

      await supabase
        .from("admin_notifications")
        .update({ is_read: true })
        .in("id", unreadIds);
      
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Error marking all as read", err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <header className="flex items-center justify-between mt-2 mb-8">
      <div className="flex items-center gap-4">
        {onBack ? (
          <button 
            onClick={onBack}
            className="p-2 bg-bg-card rounded-xl text-text-body hover:bg-bg-hover hover:-translate-x-1 transition-all"
            title="رجوع للرئيسية"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm border border-border-card overflow-hidden">
             <img src="/src/assets/images/eshrah_teb_logo_1782139372017.jpg" alt="Logo" className="w-full h-full object-contain p-1" />
          </div>
        )}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-title mb-1">{activeTab}</h2>
          <p className="text-xs sm:text-sm text-text-muted hidden sm:block">مرحباً بك في نظام إدارة إشرحــ طب</p>
        </div>
      </div>

      <div className="flex-1 max-w-xl mx-8 hidden lg:block">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input 
            type="text" 
            placeholder="بحث عام في النظام (طلاب، دورات، امتحانات)..." 
            className="w-full bg-bg-card border border-border-input text-text-main text-sm rounded-xl py-2.5 pr-10 pl-4 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <ThemeToggle />
        
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`p-2 transition-colors rounded-full relative ${
              isDropdownOpen ? "bg-bg-input text-primary-500" : "bg-bg-card text-text-body hover:text-text-title"
            }`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 text-[10px] flex items-center justify-center font-bold text-white bg-red-500 rounded-full border border-bg-card">
                {unreadCount > 9 ? "+9" : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {isDropdownOpen && (
            <div className="absolute left-0 mt-2 w-80 max-h-[400px] overflow-y-auto bg-bg-card border border-border-strong rounded-2xl shadow-xl z-50 flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-border-input sticky top-0 bg-bg-card z-10 rounded-t-2xl">
                <h3 className="font-bold text-text-title text-sm">الإشعارات</h3>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-xs text-primary-500 hover:underline flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> تعيين الكل كمقروء
                  </button>
                )}
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-text-muted text-sm">
                    لا توجد إشعارات جديدة
                  </div>
                ) : (
                  <div className="flex flex-col">
                    {notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        onClick={() => !notif.is_read && markAsRead(notif.id)}
                        className={`p-4 border-b border-border-input hover:bg-bg-input cursor-pointer transition-colors ${
                          !notif.is_read ? 'bg-primary-500/5' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className={`text-sm font-semibold ${!notif.is_read ? 'text-primary-500' : 'text-text-main'}`}>
                            {notif.title}
                          </h4>
                          {!notif.is_read && (
                            <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5"></span>
                          )}
                        </div>
                        <p className="text-xs text-text-body line-clamp-2">{notif.message}</p>
                        <span className="text-[10px] text-text-muted mt-2 block">
                          {new Date(notif.created_at).toLocaleString('ar-EG')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="relative flex items-center gap-3" ref={profileDropdownRef}>
          <div className="text-left hidden sm:block">
            <p className="text-sm font-semibold text-text-title">{userProfile?.name || "مدير النظام"}</p>
            <p className="text-xs text-text-muted">{userProfile?.email || "جاري التحميل..."}</p>
          </div>
          <div 
            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            className="w-10 h-10 rounded-full bg-primary-500 hover:bg-primary-600 transition-colors flex items-center justify-center text-white font-bold text-lg cursor-pointer select-none"
          >
            {userProfile?.name ? userProfile.name.charAt(0) : "م"}
          </div>
          
          {isProfileDropdownOpen && (
            <div className="absolute top-12 left-0 w-56 bg-bg-card border border-border-strong rounded-2xl shadow-xl z-50 overflow-hidden flex flex-col animate-fade-in-up">
              <div className="p-4 border-b border-border-card sm:hidden bg-bg-main">
                <p className="text-sm font-semibold text-text-title mb-0.5">{userProfile?.name || "مدير النظام"}</p>
                <p className="text-xs text-text-muted truncate">{userProfile?.email || ""}</p>
              </div>
              <div className="p-2">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-error-600 hover:bg-error-50 rounded-xl transition-colors text-right"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  تسجيل الخروج
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
