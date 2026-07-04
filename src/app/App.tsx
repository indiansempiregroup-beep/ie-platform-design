import { useState, useCallback } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts";
import {
  Calendar, Clock, Users, Star, Bell, Settings, Search, ChevronRight,
  ArrowLeft, Check, X, Plus, Filter, Download, ChevronDown, MoreHorizontal,
  Home, BookOpen, User, MessageSquare, BarChart2, Shield, CreditCard,
  Briefcase, MapPin, Phone, Mail, Eye, EyeOff, RefreshCw, AlertCircle,
  TrendingUp, TrendingDown, DollarSign, Scissors, Zap, Globe, Lock,
  LogOut, Edit2, Trash2, ChevronLeft, Menu, Grid, List, Moon, Sun,
  Activity, Package, Layers, Hash, Sliders, Building2, Smartphone,
  CheckCircle2, XCircle, AlertTriangle, Info, ArrowUpRight, ArrowDownRight,
  ChevronUp, Radio, Circle, Dot
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────
type Surface =
  | "auth-login" | "auth-register" | "auth-otp" | "auth-reset"
  | "mobile-home" | "mobile-discover" | "mobile-booking-flow" | "mobile-profile" | "mobile-notifications"
  | "ops-dashboard" | "ops-calendar" | "ops-customers" | "ops-staff" | "ops-services" | "ops-settings"
  | "bi-dashboard" | "bi-revenue" | "bi-reports"
  | "admin-tenants" | "admin-subscriptions" | "admin-monitoring" | "admin-audit"
  | "design-system";

// ─── Utility: cn ─────────────────────────────────────────────────────────────
function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Design tokens ────────────────────────────────────────────────────────────
const STATUS = {
  confirmed: { label: "Confirmed", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  pending:   { label: "Pending",   color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  completed: { label: "Completed", color: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" },
  noshow:    { label: "No Show",   color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
};

// ─── Shared micro-components ──────────────────────────────────────────────────
function Badge({ status }: { status: keyof typeof STATUS }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", s.color)}>
      {s.label}
    </span>
  );
}

function Chip({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "bg-card text-muted-foreground border border-border hover:border-primary/40 hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}

function Avatar({ name, size = "md", src }: { name: string; size?: "sm" | "md" | "lg" | "xl"; src?: string }) {
  const sizes = { sm: "w-7 h-7 text-xs", md: "w-9 h-9 text-sm", lg: "w-11 h-11 text-base", xl: "w-16 h-16 text-xl" };
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const colors = ["bg-blue-500", "bg-violet-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-cyan-500"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return src
    ? <img src={src} alt={name} className={cn("rounded-full object-cover", sizes[size])} />
    : <div className={cn("rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0", sizes[size], color)}>{initials}</div>;
}

function StatCard({ label, value, delta, icon: Icon, trend }: {
  label: string; value: string; delta?: string; icon: React.ElementType; trend?: "up" | "down" | "neutral";
}) {
  return (
    <div className="bg-card rounded-xl border border-border p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{value}</p>
        {delta && (
          <div className="flex items-center gap-1 mt-1">
            {trend === "up" ? <ArrowUpRight className="w-3 h-3 text-emerald-500" /> : trend === "down" ? <ArrowDownRight className="w-3 h-3 text-red-500" /> : null}
            <span className={cn("text-xs font-medium", trend === "up" ? "text-emerald-600" : trend === "down" ? "text-red-500" : "text-muted-foreground")}>
              {delta} vs last month
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Input({ label, type = "text", placeholder, icon: Icon, error, hint, value, onChange }: {
  label?: string; type?: string; placeholder?: string; icon?: React.ElementType;
  error?: string; hint?: string; value?: string; onChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  const inputType = type === "password" ? (show ? "text" : "password") : type;
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-foreground">{label}</label>}
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />}
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          className={cn(
            "w-full h-10 rounded-lg border bg-input-background text-foreground placeholder:text-muted-foreground",
            "text-sm transition-all duration-150",
            "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
            Icon ? "pl-9 pr-4" : "px-3",
            type === "password" ? "pr-10" : "",
            error ? "border-destructive focus:ring-destructive/20" : "border-border"
          )}
        />
        {type === "password" && (
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Button({ children, variant = "primary", size = "md", disabled, onClick, className, icon: Icon, fullWidth }: {
  children?: React.ReactNode; variant?: "primary" | "secondary" | "ghost" | "destructive" | "outline";
  size?: "sm" | "md" | "lg"; disabled?: boolean; onClick?: () => void;
  className?: string; icon?: React.ElementType; fullWidth?: boolean;
}) {
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "bg-transparent text-foreground hover:bg-muted",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    outline: "bg-card text-foreground border border-border hover:bg-muted",
  };
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-base" };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150",
        "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-1",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        variants[variant], sizes[size],
        fullWidth && "w-full",
        className
      )}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}

function Card({ children, className, padding = true }: { children: React.ReactNode; className?: string; padding?: boolean }) {
  return (
    <div className={cn("bg-card rounded-xl border border-border", padding && "p-5", className)}>
      {children}
    </div>
  );
}

function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {action}
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-muted rounded-lg", className)} />;
}

function EmptyState({ icon: Icon, title, description, action }: {
  icon: React.ElementType; title: string; description: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-muted-foreground" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function Toast({ type, message }: { type: "success" | "error" | "info" | "warning"; message: string }) {
  const config = {
    success: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800" },
    error:   { icon: XCircle,      color: "text-red-600",     bg: "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800" },
    info:    { icon: Info,          color: "text-blue-600",    bg: "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800" },
    warning: { icon: AlertTriangle, color: "text-amber-600",   bg: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" },
  };
  const { icon: Icon, color, bg } = config[type];
  return (
    <div className={cn("flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium", bg)}>
      <Icon className={cn("w-4 h-4 flex-shrink-0", color)} />
      <span className="text-foreground">{message}</span>
    </div>
  );
}

// ─── Navigation Shell ─────────────────────────────────────────────────────────
function NavItem({ icon: Icon, label, active, onClick, badge }: {
  icon: React.ElementType; label: string; active?: boolean; onClick: () => void; badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative",
        active
          ? "bg-sidebar-accent text-sidebar-primary"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
      )}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="flex-1 text-left">{label}</span>
      {badge ? (
        <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const revenueData = [
  { month: "Jan", revenue: 18400, bookings: 142 },
  { month: "Feb", revenue: 21200, bookings: 168 },
  { month: "Mar", revenue: 19800, bookings: 154 },
  { month: "Apr", revenue: 24600, bookings: 192 },
  { month: "May", revenue: 27100, bookings: 215 },
  { month: "Jun", revenue: 23900, bookings: 188 },
  { month: "Jul", revenue: 31200, bookings: 247 },
];

const weekData = [
  { day: "Mon", bookings: 24 }, { day: "Tue", bookings: 31 }, { day: "Wed", bookings: 18 },
  { day: "Thu", bookings: 38 }, { day: "Fri", bookings: 45 }, { day: "Sat", bookings: 52 }, { day: "Sun", bookings: 12 },
];

const serviceData = [
  { name: "Haircut", value: 38, color: "#1A56DB" },
  { name: "Beard Trim", value: 22, color: "#0EA5E9" },
  { name: "Color", value: 18, color: "#059669" },
  { name: "Highlights", value: 14, color: "#D97706" },
  { name: "Other", value: 8, color: "#7C3AED" },
];

const bookings = [
  { id: "B-1042", customer: "Sarah Mitchell", service: "Hair Color + Cut", staff: "James Rivera", date: "Today, 2:30 PM", duration: "90 min", amount: "$145", status: "confirmed" as const },
  { id: "B-1041", customer: "David Chen",     service: "Beard Trim",        staff: "Aisha Patel",  date: "Today, 1:00 PM", duration: "30 min", amount: "$35",  status: "completed" as const },
  { id: "B-1040", customer: "Emma Thompson",  service: "Highlights",         staff: "James Rivera", date: "Today, 11:00 AM",duration: "120 min",amount: "$220", status: "completed" as const },
  { id: "B-1039", customer: "Marcus Webb",    service: "Men's Cut",          staff: "Aisha Patel",  date: "Today, 9:30 AM", duration: "45 min", amount: "$55",  status: "noshow" as const },
  { id: "B-1038", customer: "Priya Sharma",   service: "Blowout",            staff: "Keiko Tanaka", date: "Tomorrow, 10:00 AM",duration:"60 min",amount: "$80",  status: "pending" as const },
  { id: "B-1037", customer: "Alex Jordan",    service: "Hair Color",         staff: "Keiko Tanaka", date: "Tomorrow, 2:00 PM", duration:"90 min",amount: "$165", status: "confirmed" as const },
];

const staff = [
  { name: "James Rivera", role: "Senior Stylist", rating: 4.9, bookings: 847, revenue: "$42,300", status: "available", avatar: "" },
  { name: "Aisha Patel",  role: "Barber",         rating: 4.8, bookings: 623, revenue: "$31,400", status: "with-client", avatar: "" },
  { name: "Keiko Tanaka", role: "Color Specialist",rating: 4.9, bookings: 512, revenue: "$38,600", status: "break", avatar: "" },
  { name: "Marcus Brown", role: "Junior Stylist", rating: 4.6, bookings: 289, revenue: "$14,800", status: "available", avatar: "" },
];

const services = [
  { name: "Men's Haircut",   category: "Cuts",   duration: "45 min", price: "$55",  bookings: 312, active: true },
  { name: "Women's Cut",     category: "Cuts",   duration: "60 min", price: "$75",  bookings: 248, active: true },
  { name: "Hair Color",      category: "Color",  duration: "90 min", price: "$145", bookings: 189, active: true },
  { name: "Highlights",      category: "Color",  duration: "120 min",price: "$220", bookings: 143, active: true },
  { name: "Beard Trim",      category: "Beard",  duration: "30 min", price: "$35",  bookings: 276, active: true },
  { name: "Blowout",         category: "Styling",duration: "60 min", price: "$80",  bookings: 167, active: false },
];

const tenants = [
  { id: "T-001", name: "The Grooming Lounge", plan: "Professional", locations: 3, bookings: 1842, mrr: "$890", status: "active", since: "Jan 2023" },
  { id: "T-002", name: "Bella Salon",          plan: "Starter",      locations: 1, bookings: 423,  mrr: "$199", status: "active", since: "Mar 2023" },
  { id: "T-003", name: "Executive Cuts",       plan: "Enterprise",   locations: 8, bookings: 5201, mrr: "$2,400",status: "active",since: "Nov 2022" },
  { id: "T-004", name: "Cuts & Colors",        plan: "Starter",      locations: 1, bookings: 156,  mrr: "$199", status: "trial",  since: "Jun 2024" },
  { id: "T-005", name: "Prestige Hair Studio", plan: "Professional", locations: 2, bookings: 987,  mrr: "$490", status: "suspended", since: "Feb 2023" },
];

const notifications = [
  { id: 1, type: "booking", title: "New booking confirmed", body: "Sarah Mitchell booked Hair Color + Cut for Jul 8 at 2:30 PM", time: "2 min ago", read: false },
  { id: 2, type: "reminder", title: "Appointment in 30 minutes", body: "Emma Thompson — Highlights with James Rivera", time: "28 min ago", read: false },
  { id: 3, type: "review", title: "New 5-star review", body: "\"Absolutely love my new look!\" — Priya Sharma", time: "1 hr ago", read: false },
  { id: 4, type: "cancel", title: "Booking cancelled", body: "Marcus Webb cancelled his 3:00 PM appointment", time: "3 hrs ago", read: true },
  { id: 5, type: "payment", title: "Payment received", body: "$145 for Hair Color + Cut — Sarah Mitchell", time: "Yesterday", read: true },
];

const calendarEvents = [
  { time: "9:00", end: "9:45", customer: "Tom Bradley", service: "Men's Cut", staff: "James", color: "bg-blue-100 border-blue-400 text-blue-800 dark:bg-blue-900/30 dark:border-blue-600 dark:text-blue-300" },
  { time: "10:00", end: "12:00", customer: "Emma Thompson", service: "Highlights", staff: "James", color: "bg-violet-100 border-violet-400 text-violet-800 dark:bg-violet-900/30 dark:border-violet-600 dark:text-violet-300" },
  { time: "10:30", end: "11:00", customer: "Mark Chen", service: "Beard Trim", staff: "Aisha", color: "bg-emerald-100 border-emerald-400 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-600 dark:text-emerald-300" },
  { time: "13:00", end: "14:30", customer: "Sarah Mitchell", service: "Hair Color", staff: "James", color: "bg-amber-100 border-amber-400 text-amber-800 dark:bg-amber-900/30 dark:border-amber-600 dark:text-amber-300" },
  { time: "14:00", end: "14:30", customer: "Lisa Park", service: "Blowout", staff: "Keiko", color: "bg-rose-100 border-rose-400 text-rose-800 dark:bg-rose-900/30 dark:border-rose-600 dark:text-rose-300" },
];

// ─── SCREEN: Auth Login ───────────────────────────────────────────────────────
function AuthLogin({ onNavigate }: { onNavigate: (s: Surface) => void }) {
  const [email, setEmail] = useState("sarah.mitchell@email.com");
  const [password, setPassword] = useState("••••••••");
  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-blue-600 to-accent relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 25% 75%, white 1px, transparent 1px), radial-gradient(circle at 75% 25%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AppointIE</span>
          </div>
          <div>
            <p className="text-white/60 text-sm uppercase tracking-widest mb-4 font-medium">What our users say</p>
            <blockquote className="text-white text-2xl font-light leading-relaxed mb-6" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              "AppointIE transformed how we manage our salon. Bookings are up 40% and our team finally has time to focus on clients."
            </blockquote>
            <div className="flex items-center gap-3">
              <Avatar name="Maria Santos" size="md" />
              <div>
                <p className="text-white font-semibold text-sm">Maria Santos</p>
                <p className="text-white/60 text-xs">Owner, Bella Salon · Madrid</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AppointIE</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Welcome back</h1>
          <p className="text-sm text-muted-foreground mb-8">Sign in to your account to continue</p>
          <form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); onNavigate("ops-dashboard"); }}>
            <Input label="Email address" type="email" icon={Mail} placeholder="you@example.com" value={email} onChange={setEmail} />
            <Input label="Password" type="password" icon={Lock} placeholder="Your password" value={password} onChange={setPassword} />
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input type="checkbox" className="rounded border-border" defaultChecked />
                Remember me
              </label>
              <button type="button" onClick={() => onNavigate("auth-reset")} className="text-primary hover:underline font-medium">Forgot password?</button>
            </div>
            <Button fullWidth size="lg" onClick={() => onNavigate("ops-dashboard")}>Sign in</Button>
          </form>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center"><span className="bg-background px-3 text-xs text-muted-foreground">or continue with</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline"><Globe className="w-4 h-4" />Google</Button>
            <Button variant="outline"><Apple className="w-4 h-4" />Apple</Button>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{" "}
            <button onClick={() => onNavigate("auth-register")} className="text-primary font-medium hover:underline">Sign up free</button>
          </p>
        </div>
      </div>
    </div>
  );
}

function Apple({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" /></svg>;
}

// ─── SCREEN: Auth Register ────────────────────────────────────────────────────
function AuthRegister({ onNavigate }: { onNavigate: (s: Surface) => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Calendar className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AppointIE</span>
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Create your account</h1>
        <p className="text-sm text-muted-foreground mb-8">Start your 14-day free trial. No credit card required.</p>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First name" placeholder="Sarah" />
            <Input label="Last name" placeholder="Mitchell" />
          </div>
          <Input label="Business name" placeholder="Bella Salon" icon={Briefcase} />
          <Input label="Work email" type="email" placeholder="sarah@bellasalon.com" icon={Mail} />
          <Input label="Password" type="password" placeholder="Min. 8 characters" hint="Use a mix of letters, numbers, and symbols" />
          <div className="bg-secondary rounded-lg p-3 flex flex-col gap-2 text-xs text-secondary-foreground">
            <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary" />Unlimited bookings for 14 days</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary" />Full access to all features</div>
            <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-primary" />No setup fees or contracts</div>
          </div>
          <Button fullWidth size="lg" onClick={() => onNavigate("auth-otp")}>Create account</Button>
          <p className="text-center text-xs text-muted-foreground">
            By signing up, you agree to our <a href="#" className="text-primary hover:underline">Terms</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>
          </p>
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <button onClick={() => onNavigate("auth-login")} className="text-primary font-medium hover:underline">Sign in</button>
        </p>
      </div>
    </div>
  );
}

// ─── SCREEN: OTP Verification ─────────────────────────────────────────────────
function AuthOTP({ onNavigate }: { onNavigate: (s: Surface) => void }) {
  const [otp, setOtp] = useState(["3", "8", "4", "", "", ""]);
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Smartphone className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Verify your email</h1>
        <p className="text-sm text-muted-foreground mb-8">We sent a 6-digit code to<br /><strong className="text-foreground">sarah@bellasalon.com</strong></p>
        <div className="flex gap-2 justify-center mb-6">
          {otp.map((digit, i) => (
            <div
              key={i}
              className={cn(
                "w-12 h-14 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all",
                "font-mono",
                digit ? "border-primary bg-primary/5 text-primary" : "border-border bg-input-background text-muted-foreground"
              )}
            >
              {digit || "·"}
            </div>
          ))}
        </div>
        <Button fullWidth size="lg" onClick={() => onNavigate("ops-dashboard")}>Verify email</Button>
        <p className="text-sm text-muted-foreground mt-4">
          Didn&apos;t receive it?{" "}
          <button className="text-primary font-medium hover:underline">Resend code</button>
          <span className="text-xs ml-2 text-muted-foreground">(30s)</span>
        </p>
        <button onClick={() => onNavigate("auth-login")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mx-auto mt-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </button>
      </div>
    </div>
  );
}

// ─── SCREEN: Password Reset ───────────────────────────────────────────────────
function AuthReset({ onNavigate }: { onNavigate: (s: Surface) => void }) {
  const [step, setStep] = useState(0);
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <button onClick={() => onNavigate("auth-login")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </button>
        {step === 0 ? (
          <>
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center mb-6">
              <Lock className="w-6 h-6 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Reset password</h1>
            <p className="text-sm text-muted-foreground mb-8">Enter your email and we&apos;ll send reset instructions.</p>
            <div className="flex flex-col gap-4">
              <Input label="Email address" type="email" icon={Mail} placeholder="you@example.com" />
              <Button fullWidth size="lg" onClick={() => setStep(1)}>Send reset link</Button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Check your inbox</h1>
            <p className="text-sm text-muted-foreground mb-8">We sent a password reset link to your email. The link expires in 15 minutes.</p>
            <Button fullWidth onClick={() => onNavigate("auth-login")}>Back to sign in</Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SCREEN: Mobile Home ──────────────────────────────────────────────────────
function MobileHome({ onNavigate }: { onNavigate: (s: Surface) => void }) {
  const [mobileTab, setMobileTab] = useState("home");
  const tabs = [
    { id: "home", icon: Home, label: "Home" },
    { id: "discover", icon: Search, label: "Discover" },
    { id: "booking", icon: Calendar, label: "Book" },
    { id: "notifs", icon: Bell, label: "Alerts" },
    { id: "profile", icon: User, label: "Profile" },
  ];

  const renderTab = () => {
    switch (mobileTab) {
      case "discover": return <MobileDiscover />;
      case "booking": return <MobileBookingFlow />;
      case "notifs": return <MobileNotifications />;
      case "profile": return <MobileProfile />;
      default: return <MobileHomeContent onNavigate={onNavigate} setTab={setMobileTab} />;
    }
  };

  return (
    <div className="bg-background min-h-screen max-w-sm mx-auto relative flex flex-col" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="flex-1 overflow-y-auto pb-20">{renderTab()}</div>
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-sm bg-card border-t border-border px-2 pt-2 pb-4 z-50">
        <div className="flex justify-around">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setMobileTab(t.id)}
              className={cn("flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all",
                mobileTab === t.id ? "text-primary" : "text-muted-foreground"
              )}>
              <t.icon className={cn("w-5 h-5", mobileTab === t.id && "stroke-[2.5]")} />
              <span className="text-[10px] font-medium">{t.label}</span>
              {t.id === "notifs" && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function MobileHomeContent({ setTab }: { onNavigate: (s: Surface) => void; setTab: (t: string) => void }) {
  return (
    <div className="flex flex-col">
      <div className="bg-gradient-to-br from-primary to-blue-700 px-5 pt-14 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/4 translate-x-1/4" />
        <div className="flex justify-between items-start mb-6 relative">
          <div>
            <p className="text-white/70 text-sm">Good afternoon,</p>
            <h2 className="text-white text-xl font-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Sarah 👋</h2>
          </div>
          <button className="w-9 h-9 bg-white/15 rounded-full flex items-center justify-center relative">
            <Bell className="w-4 h-4 text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border border-white" />
          </button>
        </div>
        <div className="bg-white/10 backdrop-blur rounded-2xl p-4 relative">
          <p className="text-white/70 text-xs font-medium mb-1">Next Appointment</p>
          <p className="text-white font-semibold text-base">Hair Color + Cut</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-white/60" /><span className="text-white/80 text-xs">Jul 8, 2024</span></div>
            <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-white/60" /><span className="text-white/80 text-xs">2:30 PM</span></div>
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <Avatar name="James Rivera" size="sm" />
              <span className="text-white/80 text-xs">James Rivera</span>
            </div>
            <button onClick={() => setTab("booking")} className="bg-white text-primary text-xs font-semibold px-3 py-1.5 rounded-lg">Manage</button>
          </div>
        </div>
      </div>

      <div className="px-5 py-6">
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { icon: Calendar, label: "Book", color: "bg-blue-50 text-blue-600 dark:bg-blue-900/30", action: () => setTab("booking") },
            { icon: Clock,    label: "History", color: "bg-violet-50 text-violet-600 dark:bg-violet-900/30", action: () => {} },
            { icon: Star,     label: "Saved",   color: "bg-amber-50 text-amber-600 dark:bg-amber-900/30", action: () => {} },
          ].map(a => (
            <button key={a.label} onClick={a.action} className="flex flex-col items-center gap-2 p-4 bg-card rounded-2xl border border-border hover:border-primary/30 transition-all">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", a.color)}>
                <a.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-foreground">{a.label}</span>
            </button>
          ))}
        </div>

        <SectionHeader title="Nearby Services" action={<button onClick={() => setTab("discover")} className="text-xs text-primary font-medium">See all</button>} />
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
          {[
            { name: "The Grooming Lounge", category: "Barbershop", rating: 4.9, distance: "0.3 mi", img: "photo-1560066984-138dadb4c035" },
            { name: "Bella Salon",          category: "Hair Salon", rating: 4.8, distance: "0.7 mi", img: "photo-1522337360788-8b13dee7a37e" },
            { name: "Executive Cuts",       category: "Barbershop", rating: 4.7, distance: "1.2 mi", img: "photo-1503951914875-452162b0f3f1" },
          ].map(b => (
            <div key={b.name} className="flex-shrink-0 w-44 bg-card rounded-2xl border border-border overflow-hidden">
              <div className="relative">
                <img src={`https://images.unsplash.com/${b.img}?w=200&h=120&fit=crop&auto=format`} alt={b.name} className="w-full h-28 object-cover bg-muted" />
                <div className="absolute top-2 right-2 bg-black/50 backdrop-blur text-white text-xs px-1.5 py-0.5 rounded-md flex items-center gap-1">
                  <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" /> {b.rating}
                </div>
              </div>
              <div className="p-3">
                <p className="text-xs font-semibold text-foreground leading-tight">{b.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{b.category}</p>
                <div className="flex items-center gap-1 mt-2"><MapPin className="w-3 h-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">{b.distance}</span></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <SectionHeader title="Recent Appointments" />
          <div className="flex flex-col gap-3">
            {[
              { service: "Hair Color + Cut", date: "Jun 20, 2024", staff: "James Rivera", status: "completed" as const },
              { service: "Highlights",       date: "May 14, 2024", staff: "Keiko Tanaka", status: "completed" as const },
            ].map((a, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border">
                <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                  <Scissors className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{a.service}</p>
                  <p className="text-xs text-muted-foreground">{a.date} · {a.staff}</p>
                </div>
                <Badge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileDiscover() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const cats = ["All", "Barbers", "Salons", "Nails", "Spa", "Wellness"];
  return (
    <div className="flex flex-col">
      <div className="px-5 pt-14 pb-4 bg-card border-b border-border">
        <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Discover</h2>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search salons, services..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-input-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {cats.map(c => <Chip key={c} label={c} active={filter === c} onClick={() => setFilter(c)} />)}
        </div>
      </div>
      <div className="px-5 py-5 flex flex-col gap-4">
        {[
          { name: "The Grooming Lounge", category: "Barbershop", rating: 4.9, reviews: 847, distance: "0.3 mi", price: "$$", img: "photo-1560066984-138dadb4c035", available: true },
          { name: "Bella Salon", category: "Hair Salon", rating: 4.8, reviews: 512, distance: "0.7 mi", price: "$$$", img: "photo-1522337360788-8b13dee7a37e", available: true },
          { name: "Executive Cuts", category: "Barbershop", rating: 4.7, reviews: 388, distance: "1.2 mi", price: "$$", img: "photo-1503951914875-452162b0f3f1", available: false },
          { name: "Prestige Spa", category: "Spa & Wellness", rating: 4.9, reviews: 234, distance: "1.8 mi", price: "$$$$", img: "photo-1600334089648-b0d9d3028eb2", available: true },
        ].map((b, i) => (
          <div key={i} className="bg-card rounded-2xl border border-border overflow-hidden flex gap-0">
            <img src={`https://images.unsplash.com/${b.img}?w=120&h=120&fit=crop&auto=format`} alt={b.name} className="w-24 h-24 object-cover bg-muted flex-shrink-0" />
            <div className="p-3 flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-foreground leading-tight">{b.name}</p>
                <span className="text-xs text-muted-foreground flex-shrink-0">{b.price}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{b.category}</p>
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="text-xs font-medium text-foreground">{b.rating}</span>
                <span className="text-xs text-muted-foreground">({b.reviews})</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1"><MapPin className="w-3 h-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">{b.distance}</span></div>
                {b.available
                  ? <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">Available today</span>
                  : <span className="text-xs text-muted-foreground">Next: Mon</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileBookingFlow() {
  const [step, setStep] = useState(0);
  const steps = ["Service", "Staff", "Date & Time", "Review", "Confirmed"];
  const times = ["9:00 AM", "9:30 AM", "10:00 AM", "11:00 AM", "11:30 AM", "1:00 PM", "2:30 PM", "3:00 PM", "4:30 PM"];
  const [selectedTime, setSelectedTime] = useState("2:30 PM");
  const [selectedDay, setSelectedDay] = useState(8);
  const [selectedService, setSelectedService] = useState(0);
  const [selectedStaff, setSelectedStaff] = useState(0);

  if (step === 4) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Booking Confirmed!</h2>
        <p className="text-muted-foreground text-sm mb-2">Your appointment has been booked.</p>
        <div className="bg-card border border-border rounded-2xl p-5 w-full max-w-xs mt-6 text-left">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Service</span><span className="font-medium">Hair Color + Cut</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Stylist</span><span className="font-medium">James Rivera</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Date</span><span className="font-medium">July 8, 2024</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Time</span><span className="font-medium">2:30 PM</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Duration</span><span className="font-medium">90 min</span></div>
            <div className="border-t border-border pt-3 flex justify-between text-sm font-semibold"><span>Total</span><span className="text-primary">$145</span></div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-4">Confirmation sent to sarah@email.com</p>
        <Button className="mt-6" onClick={() => setStep(0)}>Done</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="px-5 pt-14 pb-4 bg-card border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => step > 0 ? setStep(step - 1) : null}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1">
            <div className="flex gap-1">
              {steps.slice(0, 4).map((s, i) => (
                <div key={i} className={cn("flex-1 h-1 rounded-full transition-all", i <= step ? "bg-primary" : "bg-muted")} />
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Step {step + 1} of 4 — {steps[step]}</p>
          </div>
        </div>
        <h2 className="text-lg font-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          {step === 0 && "Select a service"}
          {step === 1 && "Choose your stylist"}
          {step === 2 && "Pick a date & time"}
          {step === 3 && "Review & confirm"}
        </h2>
      </div>

      <div className="flex-1 px-5 py-5 overflow-y-auto">
        {step === 0 && (
          <div className="flex flex-col gap-3">
            {["Cuts", "Color", "Beard", "Styling"].map(cat => (
              <div key={cat}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{cat}</p>
                {services.filter(s => s.category === cat).map((s, i) => (
                  <button key={i} onClick={() => setSelectedService(i)}
                    className={cn("w-full flex items-center justify-between p-4 rounded-xl border mb-2 text-left transition-all",
                      selectedService === i ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                    )}>
                    <div>
                      <p className="text-sm font-medium text-foreground">{s.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.duration}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-foreground">{s.price}</span>
                      <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        selectedService === i ? "border-primary bg-primary" : "border-border"
                      )}>
                        {selectedService === i && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="flex flex-col gap-3">
            <button className={cn("w-full flex items-center gap-3 p-4 rounded-xl border transition-all",
              selectedStaff === -1 ? "border-primary bg-primary/5" : "border-border bg-card"
            )} onClick={() => setSelectedStaff(-1)}>
              <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center"><Zap className="w-4 h-4 text-muted-foreground" /></div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-foreground">Any available stylist</p>
                <p className="text-xs text-muted-foreground">We&apos;ll match you with the best available</p>
              </div>
              <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center", selectedStaff === -1 ? "border-primary bg-primary" : "border-border")}>
                {selectedStaff === -1 && <Check className="w-3 h-3 text-white" />}
              </div>
            </button>
            {staff.map((s, i) => (
              <button key={i} onClick={() => setSelectedStaff(i)}
                className={cn("w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all",
                  selectedStaff === i ? "border-primary bg-primary/5" : "border-border bg-card"
                )}>
                <Avatar name={s.name} size="md" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.role}</p>
                  <div className="flex items-center gap-1 mt-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /><span className="text-xs text-foreground font-medium">{s.rating}</span></div>
                </div>
                <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center", selectedStaff === i ? "border-primary bg-primary" : "border-border")}>
                  {selectedStaff === i && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="bg-card rounded-2xl border border-border p-4 mb-5">
              <div className="flex items-center justify-between mb-4">
                <button className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center"><ChevronLeft className="w-4 h-4" /></button>
                <span className="text-sm font-semibold">July 2024</span>
                <button className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center"><ChevronRight className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
                  <div key={d} className="text-xs text-muted-foreground font-medium py-1">{d}</div>
                ))}
                {Array.from({ length: 7 }, (_, i) => i + 7).map(d => (
                  <button key={d} onClick={() => setSelectedDay(d)}
                    className={cn("aspect-square rounded-full text-sm flex items-center justify-center transition-all",
                      selectedDay === d ? "bg-primary text-white font-semibold" : "text-foreground hover:bg-muted",
                      d < 8 ? "text-muted-foreground" : ""
                    )}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Available times</p>
            <div className="grid grid-cols-3 gap-2">
              {times.map(t => (
                <button key={t} onClick={() => setSelectedTime(t)}
                  className={cn("py-2.5 rounded-xl text-sm font-medium border transition-all",
                    selectedTime === t ? "bg-primary text-white border-primary" : "bg-card text-foreground border-border hover:border-primary/40"
                  )}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <Card>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">Booking Summary</p>
              <div className="flex flex-col gap-3">
                {[
                  { label: "Service", value: "Hair Color + Cut" },
                  { label: "Stylist", value: "James Rivera" },
                  { label: "Date", value: "July 8, 2024" },
                  { label: "Time", value: "2:30 PM" },
                  { label: "Duration", value: "90 minutes" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{r.label}</span>
                    <span className="font-medium text-foreground">{r.value}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-3 flex justify-between font-semibold">
                  <span>Total</span><span className="text-primary">$145</span>
                </div>
              </div>
            </Card>
            <Card>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Location</p>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">The Grooming Lounge</p>
                  <p className="text-xs text-muted-foreground">42 Bridge Street, Dublin 2</p>
                </div>
              </div>
            </Card>
            <Card>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Cancellation Policy</p>
              <p className="text-xs text-muted-foreground leading-relaxed">Free cancellation up to 24 hours before your appointment. Late cancellations may incur a fee.</p>
            </Card>
          </div>
        )}
      </div>

      <div className="px-5 py-4 border-t border-border bg-card">
        <Button fullWidth size="lg" onClick={() => setStep(Math.min(step + 1, 4))}>
          {step === 3 ? "Confirm Booking" : "Continue"}
          {step < 3 && <ChevronRight className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}

function MobileNotifications() {
  return (
    <div className="flex flex-col">
      <div className="px-5 pt-14 pb-4 bg-card border-b border-border flex items-center justify-between">
        <h2 className="text-lg font-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Notifications</h2>
        <button className="text-xs text-primary font-medium">Mark all read</button>
      </div>
      <div className="flex flex-col divide-y divide-border">
        {notifications.map(n => {
          const icons = { booking: Calendar, reminder: Clock, review: Star, cancel: X, payment: CreditCard };
          const Icon = icons[n.type as keyof typeof icons] || Bell;
          return (
            <div key={n.id} className={cn("flex gap-3 px-5 py-4 transition-colors", !n.read && "bg-primary/3 dark:bg-primary/5")}>
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5",
                n.type === "review" ? "bg-amber-100 dark:bg-amber-900/30" :
                n.type === "cancel" ? "bg-red-100 dark:bg-red-900/30" :
                "bg-blue-100 dark:bg-blue-900/30"
              )}>
                <Icon className={cn("w-4 h-4",
                  n.type === "review" ? "text-amber-600" :
                  n.type === "cancel" ? "text-red-600" :
                  "text-blue-600"
                )} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn("text-sm font-medium leading-snug", !n.read ? "text-foreground" : "text-foreground/80")}>{n.title}</p>
                  {!n.read && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.body}</p>
                <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MobileProfile() {
  const [darkMode, setDarkMode] = useState(false);
  return (
    <div className="flex flex-col">
      <div className="bg-gradient-to-b from-primary/10 to-background px-5 pt-14 pb-6 flex flex-col items-center">
        <div className="relative mb-3">
          <Avatar name="Sarah Mitchell" size="xl" />
          <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center border-2 border-background">
            <Edit2 className="w-3 h-3 text-white" />
          </button>
        </div>
        <h2 className="text-lg font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Sarah Mitchell</h2>
        <p className="text-sm text-muted-foreground">sarah.mitchell@email.com</p>
        <div className="flex gap-6 mt-4">
          {[{ label: "Bookings", value: "24" }, { label: "Reviews", value: "12" }, { label: "Loyalty Pts", value: "840" }].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-lg font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="px-5 py-4 flex flex-col gap-2">
        {[
          { icon: User, label: "Personal Information" },
          { icon: Bell, label: "Notification Preferences" },
          { icon: CreditCard, label: "Payment Methods" },
          { icon: Shield, label: "Privacy & Security" },
          { icon: Star, label: "My Reviews" },
          { icon: Phone, label: "Help & Support" },
        ].map(item => (
          <button key={item.label} className="flex items-center gap-3 px-4 py-3.5 bg-card rounded-xl border border-border hover:border-primary/30 transition-all text-left">
            <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
              <item.icon className="w-4 h-4 text-muted-foreground" />
            </div>
            <span className="flex-1 text-sm font-medium text-foreground">{item.label}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
        <div className="flex items-center gap-3 px-4 py-3.5 bg-card rounded-xl border border-border">
          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
            {darkMode ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
          </div>
          <span className="flex-1 text-sm font-medium text-foreground">Dark Mode</span>
          <button onClick={() => setDarkMode(!darkMode)}
            className={cn("w-11 h-6 rounded-full transition-colors relative", darkMode ? "bg-primary" : "bg-switch-background")}>
            <div className={cn("w-4.5 h-4.5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm", darkMode ? "left-5.5" : "left-0.5")} style={{ width: "18px", height: "18px", left: darkMode ? "22px" : "2px" }} />
          </button>
        </div>
        <button className="flex items-center gap-3 px-4 py-3.5 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-200 dark:border-red-900/30 mt-2">
          <LogOut className="w-4 h-4 text-destructive" />
          <span className="text-sm font-medium text-destructive">Sign Out</span>
        </button>
      </div>
    </div>
  );
}

// ─── SCREEN: Ops Dashboard ────────────────────────────────────────────────────
function OpsDashboard({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const navItems = [
    { id: "overview", icon: Home, label: "Overview" },
    { id: "calendar", icon: Calendar, label: "Calendar" },
    { id: "bookings", icon: BookOpen, label: "Bookings", badge: 3 },
    { id: "customers", icon: Users, label: "Customers" },
    { id: "staff", icon: Briefcase, label: "Staff" },
    { id: "services", icon: Scissors, label: "Services" },
    { id: "reports", icon: BarChart2, label: "Reports" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "calendar": return <OpsCalendar />;
      case "bookings": return <OpsBookings />;
      case "customers": return <OpsCustomers />;
      case "staff": return <OpsStaff />;
      case "services": return <OpsServices />;
      case "reports": return <OpsReports />;
      case "settings": return <OpsSettings />;
      default: return <OpsOverview />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-60 bg-sidebar border-r border-sidebar-border flex flex-col flex-shrink-0">
        <div className="px-4 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-sidebar-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-bold text-sidebar-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>The Grooming Lounge</p>
              <p className="text-xs text-sidebar-foreground/50">Dublin 2 Branch</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(item => (
            <NavItem key={item.id} {...item} active={activeTab === item.id} onClick={() => setActiveTab(item.id)} />
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-2.5 px-3 py-2">
            <Avatar name="James Rivera" size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground truncate">James Rivera</p>
              <p className="text-xs text-sidebar-foreground/50 truncate">Owner</p>
            </div>
            <button className="text-sidebar-foreground/40 hover:text-sidebar-foreground"><LogOut className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-lg font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {navItems.find(n => n.id === activeTab)?.label || "Overview"}
            </h1>
            <p className="text-xs text-muted-foreground">Tuesday, 2 July 2024</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input placeholder="Search..." className="h-9 pl-9 pr-4 w-48 rounded-lg bg-input-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-foreground placeholder:text-muted-foreground" />
            </div>
            <button className="w-9 h-9 bg-card border border-border rounded-lg flex items-center justify-center relative hover:border-primary/40 transition-colors">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <Avatar name="James Rivera" size="sm" />
          </div>
        </header>
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}

function OpsOverview() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's Revenue" value="$1,840" delta="+12%" trend="up" icon={DollarSign} />
        <StatCard label="Bookings Today" value="24" delta="+3" trend="up" icon={Calendar} />
        <StatCard label="Active Customers" value="318" delta="+8%" trend="up" icon={Users} />
        <StatCard label="Avg. Rating" value="4.9" delta="+0.1" trend="up" icon={Star} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <SectionHeader title="Revenue This Week" action={<Button variant="ghost" size="sm" icon={Download}>Export</Button>} />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1A56DB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#1A56DB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
              <Area type="monotone" dataKey="revenue" stroke="#1A56DB" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SectionHeader title="Bookings by Day" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekData} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
              <Bar dataKey="bookings" fill="#1A56DB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" padding={false}>
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold text-base text-foreground">Recent Bookings</h3>
            <Button variant="ghost" size="sm">View all</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Customer", "Service", "Staff", "Date", "Amount", "Status"].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3 first:pl-5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={b.customer} size="sm" />
                        <span className="font-medium text-foreground">{b.customer}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{b.service}</td>
                    <td className="px-5 py-3 text-muted-foreground">{b.staff}</td>
                    <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">{b.date}</td>
                    <td className="px-5 py-3 font-semibold text-foreground">{b.amount}</td>
                    <td className="px-5 py-3"><Badge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <SectionHeader title="Services Breakdown" />
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={serviceData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={2}>
                {serviceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-2 mt-2">
            {serviceData.map(s => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
                  <span className="text-muted-foreground">{s.name}</span>
                </div>
                <span className="font-semibold text-foreground">{s.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function OpsCalendar() {
  const hours = ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
  const days = ["Mon 1", "Tue 2", "Wed 3", "Thu 4", "Fri 5", "Sat 6", "Sun 7"];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 bg-card border border-border rounded-lg flex items-center justify-center hover:border-primary/40 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
          <h2 className="text-sm font-semibold px-2">July 1–7, 2024</h2>
          <button className="w-8 h-8 bg-card border border-border rounded-lg flex items-center justify-center hover:border-primary/40 transition-colors"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            {staff.slice(0, 3).map(s => (
              <div key={s.name} title={s.name} className="flex items-center gap-1.5 bg-card border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium">
                <Avatar name={s.name} size="sm" />
                <span className="hidden md:block text-foreground">{s.name.split(" ")[0]}</span>
              </div>
            ))}
          </div>
          <Button icon={Plus} size="sm">New Booking</Button>
        </div>
      </div>
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="grid border-b border-border" style={{ gridTemplateColumns: "64px repeat(7, 1fr)" }}>
          <div className="py-3" />
          {days.map(d => (
            <div key={d} className="py-3 text-center border-l border-border">
              <p className="text-xs font-semibold text-foreground">{d.split(" ")[0]}</p>
              <p className="text-xs text-muted-foreground">{d.split(" ")[1]}</p>
            </div>
          ))}
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: "520px" }}>
          {hours.map((h, hi) => (
            <div key={h} className="grid border-b border-border last:border-0" style={{ gridTemplateColumns: "64px repeat(7, 1fr)", minHeight: "64px" }}>
              <div className="px-3 py-3 text-xs text-muted-foreground font-mono flex-shrink-0 border-r border-border">{h}</div>
              {days.map((d, di) => {
                const event = hi < 2 && di === 0 ? calendarEvents[hi] :
                              hi === 1 && di === 1 ? calendarEvents[2] :
                              hi === 4 && di === 0 ? calendarEvents[3] :
                              hi === 5 && di === 2 ? calendarEvents[4] : null;
                return (
                  <div key={d} className="border-l border-border p-1 relative">
                    {event && (
                      <div className={cn("rounded-md border-l-2 px-2 py-1.5 text-xs leading-tight h-full", event.color)}>
                        <p className="font-semibold truncate">{event.customer}</p>
                        <p className="opacity-70 truncate">{event.service}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OpsBookings() {
  const [filter, setFilter] = useState("all");
  const filters = ["all", "confirmed", "pending", "completed", "cancelled", "noshow"];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => <Chip key={f} label={f === "all" ? "All" : STATUS[f as keyof typeof STATUS]?.label || f} active={filter === f} onClick={() => setFilter(f)} />)}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={Filter}>Filter</Button>
          <Button variant="outline" size="sm" icon={Download}>Export</Button>
          <Button size="sm" icon={Plus}>New Booking</Button>
        </div>
      </div>
      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["ID", "Customer", "Service", "Staff", "Date & Time", "Duration", "Amount", "Status", ""].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-muted-foreground px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.filter(b => filter === "all" || b.status === filter).map(b => (
                <tr key={b.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{b.id}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><Avatar name={b.customer} size="sm" /><span className="font-medium">{b.customer}</span></div></td>
                  <td className="px-4 py-3 text-muted-foreground">{b.service}</td>
                  <td className="px-4 py-3 text-muted-foreground">{b.staff}</td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{b.date}</td>
                  <td className="px-4 py-3 text-muted-foreground">{b.duration}</td>
                  <td className="px-4 py-3 font-semibold text-foreground">{b.amount}</td>
                  <td className="px-4 py-3"><Badge status={b.status} /></td>
                  <td className="px-4 py-3"><button className="text-muted-foreground hover:text-foreground"><MoreHorizontal className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function OpsCustomers() {
  const customers = [
    { name: "Sarah Mitchell", email: "sarah@email.com", phone: "+353 87 123 4567", visits: 12, spent: "$1,240", last: "Jul 2", loyal: true },
    { name: "David Chen",     email: "d.chen@email.com",phone: "+353 86 234 5678", visits: 8,  spent: "$640",  last: "Jun 28", loyal: false },
    { name: "Emma Thompson",  email: "emma@email.com",  phone: "+353 85 345 6789", visits: 24, spent: "$3,180", last: "Jul 2", loyal: true },
    { name: "Marcus Webb",    email: "marcus@email.com",phone: "+353 87 456 7890", visits: 4,  spent: "$310",  last: "Jun 15", loyal: false },
    { name: "Priya Sharma",   email: "priya@email.com", phone: "+353 86 567 8901", visits: 18, spent: "$2,050", last: "Jul 5", loyal: true },
  ];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input placeholder="Search customers..." className="h-9 pl-9 pr-4 w-64 rounded-lg bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-foreground placeholder:text-muted-foreground" />
        </div>
        <Button size="sm" icon={Plus}>Add Customer</Button>
      </div>
      <Card padding={false}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {["Customer", "Contact", "Visits", "Total Spent", "Last Visit", "Loyalty", ""].map(h => (
                <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.name} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-5 py-3"><div className="flex items-center gap-2.5"><Avatar name={c.name} size="sm" /><span className="font-medium text-foreground">{c.name}</span></div></td>
                <td className="px-5 py-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">{c.email}</span>
                    <span className="text-xs text-muted-foreground">{c.phone}</span>
                  </div>
                </td>
                <td className="px-5 py-3 font-medium text-foreground">{c.visits}</td>
                <td className="px-5 py-3 font-semibold text-foreground">{c.spent}</td>
                <td className="px-5 py-3 text-muted-foreground">{c.last}</td>
                <td className="px-5 py-3">{c.loyal && <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium"><Star className="w-2.5 h-2.5" />Loyal</span>}</td>
                <td className="px-5 py-3"><button className="text-muted-foreground hover:text-foreground"><MoreHorizontal className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function OpsStaff() {
  const statusColor = { available: "bg-emerald-500", "with-client": "bg-blue-500", break: "bg-amber-500" };
  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end"><Button size="sm" icon={Plus}>Add Staff</Button></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {staff.map(s => (
          <Card key={s.name} className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar name={s.name} size="lg" />
                <div className={cn("absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card", statusColor[s.status as keyof typeof statusColor] || "bg-muted")} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">{s.name}</p>
                <p className="text-sm text-muted-foreground">{s.role}</p>
                <div className="flex items-center gap-1 mt-0.5"><Star className="w-3 h-3 fill-amber-400 text-amber-400" /><span className="text-xs font-medium text-foreground">{s.rating}</span></div>
              </div>
              <button className="text-muted-foreground hover:text-foreground"><MoreHorizontal className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
              <div><p className="text-xs text-muted-foreground">Total Bookings</p><p className="text-base font-bold text-foreground mt-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.bookings}</p></div>
              <div><p className="text-xs text-muted-foreground">Revenue Generated</p><p className="text-base font-bold text-foreground mt-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.revenue}</p></div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function OpsServices() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end"><Button size="sm" icon={Plus}>Add Service</Button></div>
      <Card padding={false}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {["Service", "Category", "Duration", "Price", "Bookings", "Active", ""].map(h => (
                <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {services.map(s => (
              <tr key={s.name} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-5 py-3 font-medium text-foreground">{s.name}</td>
                <td className="px-5 py-3"><Chip label={s.category} /></td>
                <td className="px-5 py-3 text-muted-foreground">{s.duration}</td>
                <td className="px-5 py-3 font-semibold text-foreground">{s.price}</td>
                <td className="px-5 py-3 text-muted-foreground">{s.bookings}</td>
                <td className="px-5 py-3">
                  <div className={cn("w-10 h-5 rounded-full transition-colors relative cursor-pointer", s.active ? "bg-primary" : "bg-switch-background")}>
                    <div className={cn("w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm", s.active ? "left-[22px]" : "left-[2px]")} />
                  </div>
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-1">
                    <button className="text-muted-foreground hover:text-foreground p-1 rounded"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button className="text-muted-foreground hover:text-destructive p-1 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function OpsReports() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {["7D", "30D", "90D", "12M"].map(p => <Chip key={p} label={p} active={p === "30D"} />)}
        </div>
        <Button variant="outline" size="sm" icon={Download}>Export PDF</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value="$27,100" delta="+18%" trend="up" icon={DollarSign} />
        <StatCard label="Total Bookings" value="215" delta="+14%" trend="up" icon={Calendar} />
        <StatCard label="New Customers" value="43" delta="+22%" trend="up" icon={Users} />
        <StatCard label="Cancellation Rate" value="4.2%" delta="-0.8%" trend="up" icon={XCircle} />
      </div>
      <Card>
        <SectionHeader title="Revenue Trend" />
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
            <Line type="monotone" dataKey="revenue" stroke="#1A56DB" strokeWidth={2.5} dot={{ fill: "#1A56DB", r: 4, strokeWidth: 0 }} />
            <Line type="monotone" dataKey="bookings" stroke="#0EA5E9" strokeWidth={2} dot={false} strokeDasharray="4 4" />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function OpsSettings() {
  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <Card>
        <SectionHeader title="Business Information" />
        <div className="flex flex-col gap-4">
          <Input label="Business name" value="The Grooming Lounge" />
          <Input label="Email" type="email" value="hello@groominglounge.ie" icon={Mail} />
          <Input label="Phone" value="+353 1 234 5678" icon={Phone} />
          <Input label="Address" value="42 Bridge Street, Dublin 2" icon={MapPin} />
          <Button>Save changes</Button>
        </div>
      </Card>
      <Card>
        <SectionHeader title="Booking Settings" />
        <div className="flex flex-col gap-4">
          {[
            { label: "Online booking", desc: "Allow customers to book online" },
            { label: "Auto-confirm bookings", desc: "Automatically confirm new bookings" },
            { label: "Email reminders", desc: "Send reminders 24h before appointment" },
            { label: "SMS reminders", desc: "Send SMS reminders to customers" },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <p className="text-sm font-medium text-foreground">{s.label}</p>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
              <div className="w-10 h-5.5 rounded-full bg-primary relative cursor-pointer" style={{ height: "22px" }}>
                <div className="w-4 h-4 bg-white rounded-full absolute top-[3px] left-[22px] shadow-sm" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── SCREEN: BI Dashboard ─────────────────────────────────────────────────────
function BIDashboard({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const navItems = [
    { id: "bi-overview", icon: BarChart2, label: "Overview" },
    { id: "bi-revenue", icon: DollarSign, label: "Revenue" },
    { id: "bi-reports", icon: BookOpen, label: "Reports" },
    { id: "bi-forecast", icon: TrendingUp, label: "Forecast" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "bi-revenue": return <BIRevenue />;
      case "bi-reports": return <BIReports />;
      default: return <BIOverview />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-56 bg-sidebar border-r border-sidebar-border flex flex-col flex-shrink-0">
        <div className="px-4 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-sidebar-primary rounded-lg flex items-center justify-center">
              <BarChart2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-sidebar-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Analytics</span>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(item => (
            <NavItem key={item.id} {...item} active={activeTab === item.id} onClick={() => setActiveTab(item.id)} />
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-lg font-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Business Intelligence</h1>
          <div className="flex gap-2">
            {["7D", "30D", "90D", "12M"].map(p => <Chip key={p} label={p} active={p === "30D"} />)}
          </div>
        </header>
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}

function BIOverview() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="MRR" value="$31,200" delta="+16%" trend="up" icon={DollarSign} />
        <StatCard label="Bookings" value="247" delta="+12%" trend="up" icon={Calendar} />
        <StatCard label="Retention Rate" value="78%" delta="+3%" trend="up" icon={Users} />
        <StatCard label="Avg. Ticket" value="$126" delta="-$4" trend="down" icon={TrendingDown} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionHeader title="Revenue by Month" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={revenueData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
              <Bar dataKey="revenue" fill="#1A56DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SectionHeader title="Service Mix" />
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={serviceData} cx="50%" cy="50%" outerRadius={80} dataKey="value" paddingAngle={2} label={({ name, value }) => `${name} ${value}%`} labelLine={false}>
                {serviceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card>
        <SectionHeader title="Top Performing Staff" />
        <div className="flex flex-col gap-3">
          {staff.map((s, i) => (
            <div key={s.name} className="flex items-center gap-4">
              <span className="text-xs font-bold text-muted-foreground w-4">{i + 1}</span>
              <Avatar name={s.name} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-foreground">{s.name}</span>
                  <span className="text-sm font-semibold text-foreground">{s.revenue}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(i === 0 ? 85 : i === 1 ? 63 : i === 2 ? 77 : 30)}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function BIRevenue() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="This Month" value="$31,200" delta="+16%" trend="up" icon={DollarSign} />
        <StatCard label="Avg. Daily Revenue" value="$1,007" delta="+9%" trend="up" icon={TrendingUp} />
        <StatCard label="Projected (Month)" value="$34,800" delta="+12%" trend="up" icon={Activity} />
      </div>
      <Card>
        <SectionHeader title="Revenue Forecast" action={<Button variant="outline" size="sm" icon={Download}>Export</Button>} />
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={[...revenueData, { month: "Aug", revenue: 33400, bookings: 264 }, { month: "Sep", revenue: 35100, bookings: 278 }]}>
            <defs>
              <linearGradient id="revBI" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1A56DB" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#1A56DB" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#6B7A99" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "12px" }} />
            <Area type="monotone" dataKey="revenue" stroke="#1A56DB" strokeWidth={2.5} fill="url(#revBI)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function BIReports() {
  const reports = [
    { name: "Monthly Revenue Summary", date: "Jun 2024", size: "2.1 MB", type: "PDF" },
    { name: "Customer Retention Report", date: "Q2 2024", size: "1.4 MB", type: "PDF" },
    { name: "Staff Performance Analysis", date: "Jun 2024", size: "890 KB", type: "XLSX" },
    { name: "Service Popularity Breakdown", date: "Jun 2024", size: "1.1 MB", type: "PDF" },
  ];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end"><Button size="sm" icon={Plus}>Generate Report</Button></div>
      <Card padding={false}>
        {reports.map((r, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{r.name}</p>
              <p className="text-xs text-muted-foreground">{r.date} · {r.size}</p>
            </div>
            <span className="text-xs font-mono bg-muted px-2 py-1 rounded-md text-muted-foreground">{r.type}</span>
            <button className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"><Download className="w-3.5 h-3.5" />Download</button>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── SCREEN: Platform Admin ───────────────────────────────────────────────────
function AdminDashboard({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (t: string) => void }) {
  const navItems = [
    { id: "admin-tenants", icon: Building2, label: "Tenants" },
    { id: "admin-subscriptions", icon: CreditCard, label: "Subscriptions" },
    { id: "admin-monitoring", icon: Activity, label: "Monitoring" },
    { id: "admin-audit", icon: Shield, label: "Audit Log" },
    { id: "admin-platform", icon: Settings, label: "Platform Settings" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "admin-subscriptions": return <AdminSubscriptions />;
      case "admin-monitoring": return <AdminMonitoring />;
      case "admin-audit": return <AdminAudit />;
      default: return <AdminTenants />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-56 bg-sidebar border-r border-sidebar-border flex flex-col flex-shrink-0">
        <div className="px-4 py-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-foreground rounded-lg flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-background" />
            </div>
            <div>
              <p className="text-xs font-bold text-sidebar-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Platform Admin</p>
              <p className="text-xs text-sidebar-foreground/40">IE Platform</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(item => (
            <NavItem key={item.id} {...item} active={activeTab === item.id} onClick={() => setActiveTab(item.id)} />
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-lg font-bold" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {navItems.find(n => n.id === activeTab)?.label || "Platform Admin"}
          </h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-medium px-3 py-1.5 rounded-full">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              All systems operational
            </div>
            <Avatar name="Admin User" size="sm" />
          </div>
        </header>
        <div className="p-6">{renderContent()}</div>
      </main>
    </div>
  );
}

function AdminTenants() {
  const planColors = {
    Enterprise: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
    Professional: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    Starter: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  };
  const statusColors = {
    active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    trial: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    suspended: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Tenants" value="48" delta="+3" trend="up" icon={Building2} />
        <StatCard label="Active" value="44" delta="+2" trend="up" icon={CheckCircle2} />
        <StatCard label="Platform MRR" value="$62,400" delta="+11%" trend="up" icon={DollarSign} />
        <StatCard label="Total Bookings" value="18.4K" delta="+19%" trend="up" icon={Calendar} />
      </div>
      <div className="flex items-center justify-between">
        <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input placeholder="Search tenants..." className="h-9 pl-9 pr-4 w-64 rounded-lg bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-foreground placeholder:text-muted-foreground" />
        </div>
        <Button size="sm" icon={Plus}>Add Tenant</Button>
      </div>
      <Card padding={false}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {["Tenant", "Plan", "Locations", "Bookings", "MRR", "Status", "Since", ""].map(h => (
                <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tenants.map(t => (
              <tr key={t.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={t.name} size="sm" />
                    <div>
                      <p className="font-medium text-foreground">{t.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{t.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", planColors[t.plan as keyof typeof planColors])}>{t.plan}</span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{t.locations}</td>
                <td className="px-5 py-3 text-muted-foreground">{t.bookings.toLocaleString()}</td>
                <td className="px-5 py-3 font-semibold text-foreground">{t.mrr}</td>
                <td className="px-5 py-3">
                  <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full capitalize", statusColors[t.status as keyof typeof statusColors])}>{t.status}</span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{t.since}</td>
                <td className="px-5 py-3"><button className="text-muted-foreground hover:text-foreground"><MoreHorizontal className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function AdminSubscriptions() {
  const plans = [
    { name: "Starter", price: "$199/mo", tenants: 18, features: ["1 location", "Up to 3 staff", "500 bookings/mo", "Email support"], color: "border-border" },
    { name: "Professional", price: "$490/mo", tenants: 22, features: ["Up to 5 locations", "Up to 10 staff", "Unlimited bookings", "Priority support", "Analytics"], color: "border-primary" },
    { name: "Enterprise", price: "$2,400/mo", tenants: 8, features: ["Unlimited locations", "Unlimited staff", "Unlimited bookings", "Dedicated support", "Custom branding", "API access"], color: "border-violet-400" },
  ];
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-5">
        {plans.map(p => (
          <Card key={p.name} className={cn("border-2", p.color)}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{p.name}</p>
                <p className="text-2xl font-bold text-primary mt-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{p.price}</p>
              </div>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{p.tenants} tenants</span>
            </div>
            <div className="flex flex-col gap-2">
              {p.features.map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AdminMonitoring() {
  const metrics = [
    { label: "API Uptime", value: "99.97%", status: "healthy" },
    { label: "Avg Response Time", value: "142ms", status: "healthy" },
    { label: "Error Rate", value: "0.03%", status: "healthy" },
    { label: "Active Connections", value: "1,847", status: "healthy" },
  ];
  const services2 = [
    { name: "Booking API", status: "operational", latency: "138ms" },
    { name: "Auth Service", status: "operational", latency: "89ms" },
    { name: "Payment Gateway", status: "operational", latency: "212ms" },
    { name: "Notification Service", status: "degraded", latency: "890ms" },
    { name: "Analytics Pipeline", status: "operational", latency: "156ms" },
    { name: "File Storage", status: "operational", latency: "67ms" },
  ];
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map(m => (
          <Card key={m.label}>
            <p className="text-xs text-muted-foreground mb-2">{m.label}</p>
            <p className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{m.value}</p>
            <div className="flex items-center gap-1 mt-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-emerald-600 font-medium capitalize">{m.status}</span>
            </div>
          </Card>
        ))}
      </div>
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-border"><h3 className="font-semibold text-base">Service Health</h3></div>
        {services2.map(s => (
          <div key={s.name} className="flex items-center gap-4 px-5 py-3.5 border-b border-border last:border-0">
            <div className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0", s.status === "operational" ? "bg-emerald-500" : "bg-amber-500 animate-pulse")} />
            <span className="flex-1 text-sm font-medium text-foreground">{s.name}</span>
            <span className={cn("text-xs font-medium capitalize px-2 py-0.5 rounded-full",
              s.status === "operational" ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" : "text-amber-600 bg-amber-50 dark:bg-amber-900/20"
            )}>{s.status}</span>
            <span className="text-xs font-mono text-muted-foreground w-16 text-right">{s.latency}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

function AdminAudit() {
  const events = [
    { user: "Platform Admin", action: "Suspended tenant: Prestige Hair Studio", time: "Today, 3:42 PM", severity: "high" },
    { user: "System",         action: "Automated backup completed successfully", time: "Today, 2:00 PM", severity: "info" },
    { user: "Platform Admin", action: "Updated subscription: Executive Cuts → Enterprise", time: "Today, 11:15 AM", severity: "medium" },
    { user: "James Rivera",   action: "Login from new device (Dublin, IE)", time: "Today, 9:02 AM", severity: "medium" },
    { user: "System",         action: "New tenant registered: Cuts & Colors", time: "Yesterday, 4:30 PM", severity: "info" },
    { user: "Platform Admin", action: "Exported customer data report", time: "Yesterday, 2:14 PM", severity: "info" },
  ];
  const sevColor = { high: "text-red-600 bg-red-50 dark:bg-red-900/20", medium: "text-amber-600 bg-amber-50 dark:bg-amber-900/20", info: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" };
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {["All", "High", "Medium", "Info"].map(s => <Chip key={s} label={s} active={s === "All"} />)}
        </div>
        <Button variant="outline" size="sm" icon={Download}>Export Log</Button>
      </div>
      <Card padding={false}>
        {events.map((e, i) => (
          <div key={i} className="flex items-start gap-4 px-5 py-4 border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
            <div className={cn("text-xs font-medium px-2 py-1 rounded-md capitalize flex-shrink-0 mt-0.5", sevColor[e.severity as keyof typeof sevColor])}>{e.severity}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground"><span className="font-semibold">{e.user}</span> — {e.action}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{e.time}</p>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── SCREEN: Design System ────────────────────────────────────────────────────
function DesignSystem() {
  return (
    <div className="max-w-4xl mx-auto py-10 px-6 flex flex-col gap-12">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AppointIE Design System</h1>
            <p className="text-sm text-muted-foreground">IE Platform · v1.0 · Production-ready</p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-lg font-bold mb-5 text-foreground border-b border-border pb-3">Color Palette</h2>
        <div className="flex flex-col gap-4">
          {[
            { label: "Primary", swatches: [{ name: "primary", cls: "bg-primary" }, { name: "primary/80", cls: "bg-primary/80" }, { name: "primary/40", cls: "bg-primary/40" }, { name: "primary/10", cls: "bg-primary/10" }] },
            { label: "Accent",  swatches: [{ name: "accent", cls: "bg-accent" }, { name: "accent/80", cls: "bg-accent/80" }, { name: "accent/40", cls: "bg-accent/40" }, { name: "accent/10", cls: "bg-accent/10" }] },
            { label: "Success", swatches: [{ name: "#059669", cls: "bg-emerald-600" }, { name: "#D1FAE5", cls: "bg-emerald-100" }] },
            { label: "Warning", swatches: [{ name: "#D97706", cls: "bg-amber-600" }, { name: "#FEF3C7", cls: "bg-amber-100" }] },
            { label: "Danger",  swatches: [{ name: "destructive", cls: "bg-destructive" }, { name: "destructive/10", cls: "bg-destructive/10" }] },
            { label: "Neutral", swatches: [{ name: "foreground", cls: "bg-foreground" }, { name: "muted-fg", cls: "bg-muted-foreground" }, { name: "border", cls: "bg-border" }, { name: "muted", cls: "bg-muted" }, { name: "card", cls: "bg-card border border-border" }, { name: "background", cls: "bg-background border border-border" }] },
          ].map(row => (
            <div key={row.label} className="flex items-center gap-4">
              <span className="text-xs font-medium text-muted-foreground w-16 flex-shrink-0">{row.label}</span>
              <div className="flex gap-2 flex-wrap">
                {row.swatches.map(s => (
                  <div key={s.name} className="flex flex-col items-center gap-1">
                    <div className={cn("w-12 h-8 rounded-lg", s.cls)} />
                    <span className="text-xs text-muted-foreground font-mono leading-none">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold mb-5 text-foreground border-b border-border pb-3">Typography</h2>
        <div className="flex flex-col gap-4">
          {[
            { sample: "Display Heading", cls: "text-4xl font-bold", ff: "'Plus Jakarta Sans'", label: "Display / H1 — Plus Jakarta Sans 700" },
            { sample: "Section Heading", cls: "text-2xl font-bold", ff: "'Plus Jakarta Sans'", label: "H2 — Plus Jakarta Sans 700" },
            { sample: "Card Title", cls: "text-lg font-semibold", ff: "'Plus Jakarta Sans'", label: "H3 — Plus Jakarta Sans 600" },
            { sample: "Body copy goes here and flows across lines.", cls: "text-base font-normal", ff: "Inter", label: "Body — Inter 400" },
            { sample: "Label / Subtext", cls: "text-sm font-medium", ff: "Inter", label: "Label — Inter 500" },
            { sample: "Caption · Metadata", cls: "text-xs text-muted-foreground", ff: "Inter", label: "Caption — Inter 400" },
            { sample: "API-KEY-8F3A2 · 142ms · #1042", cls: "text-sm font-mono", ff: "JetBrains Mono", label: "Mono — JetBrains Mono 400" },
          ].map(t => (
            <div key={t.label} className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">{t.label}</p>
              <p className={t.cls} style={{ fontFamily: t.ff }}>{t.sample}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold mb-5 text-foreground border-b border-border pb-3">Components</h2>
        <div className="flex flex-col gap-8">
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Buttons</p>
            <div className="flex flex-wrap gap-3 items-center">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button disabled>Disabled</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
              <Button icon={Plus}>With Icon</Button>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Badges & Status</p>
            <div className="flex flex-wrap gap-2 items-center">
              <Badge status="confirmed" />
              <Badge status="pending" />
              <Badge status="cancelled" />
              <Badge status="completed" />
              <Badge status="noshow" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Chips</p>
            <div className="flex flex-wrap gap-2">
              <Chip label="All" active />
              <Chip label="Cuts" />
              <Chip label="Color" />
              <Chip label="Beard" />
              <Chip label="Styling" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Form Inputs</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
              <Input label="Default input" placeholder="Enter value..." />
              <Input label="With icon" placeholder="you@example.com" icon={Mail} type="email" />
              <Input label="With error" placeholder="Enter value..." error="This field is required" />
              <Input label="With hint" placeholder="Min. 8 characters" type="password" hint="Must include uppercase and a number" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Toast Notifications</p>
            <div className="flex flex-col gap-2 max-w-sm">
              <Toast type="success" message="Booking confirmed successfully." />
              <Toast type="error" message="Failed to save changes. Try again." />
              <Toast type="warning" message="Payment method will expire soon." />
              <Toast type="info" message="New version available. Refresh to update." />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Avatars</p>
            <div className="flex items-end gap-3">
              <Avatar name="Sarah Mitchell" size="sm" />
              <Avatar name="James Rivera" size="md" />
              <Avatar name="Keiko Tanaka" size="lg" />
              <Avatar name="Marcus Brown" size="xl" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Skeleton Loaders</p>
            <div className="flex flex-col gap-3 max-w-sm">
              <Skeleton className="h-10 w-full" />
              <div className="flex gap-3">
                <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                <div className="flex-1 flex flex-col gap-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Empty State</p>
            <div className="border border-border rounded-xl overflow-hidden">
              <EmptyState icon={Calendar} title="No bookings yet" description="Once you have bookings, they will appear here. Share your booking link to get started." action={<Button icon={Plus}>Create booking</Button>} />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Stat Cards</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Revenue" value="$31.2K" delta="+16%" trend="up" icon={DollarSign} />
              <StatCard label="Bookings" value="247" delta="+12%" trend="up" icon={Calendar} />
              <StatCard label="Customers" value="318" delta="+8%" trend="up" icon={Users} />
              <StatCard label="Rating" value="4.9★" trend="neutral" icon={Star} />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Spacing Scale (8pt grid)</p>
            <div className="flex items-end gap-4 flex-wrap">
              {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24].map(n => (
                <div key={n} className="flex flex-col items-center gap-1">
                  <div className="bg-primary/20 border border-primary/40 rounded-sm" style={{ width: `${n * 4}px`, height: `${n * 4}px`, minWidth: "4px" }} />
                  <span className="text-xs font-mono text-muted-foreground">{n * 4}px</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-muted-foreground mb-3">Radius Scale</p>
            <div className="flex gap-4 flex-wrap items-end">
              {[{ name: "sm", cls: "rounded-sm" }, { name: "md", cls: "rounded-md" }, { name: "lg", cls: "rounded-lg" }, { name: "xl", cls: "rounded-xl" }, { name: "2xl", cls: "rounded-2xl" }, { name: "full", cls: "rounded-full" }].map(r => (
                <div key={r.name} className="flex flex-col items-center gap-1">
                  <div className={cn("w-12 h-12 bg-primary/20 border-2 border-primary/40", r.cls)} />
                  <span className="text-xs font-mono text-muted-foreground">{r.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ─── App Shell & Navigation ───────────────────────────────────────────────────
const SURFACES: { id: Surface; label: string; group: string }[] = [
  { id: "design-system",     label: "Design System",       group: "Foundation" },
  { id: "auth-login",        label: "Login",               group: "Auth" },
  { id: "auth-register",     label: "Register",            group: "Auth" },
  { id: "auth-otp",          label: "OTP Verify",          group: "Auth" },
  { id: "auth-reset",        label: "Password Reset",      group: "Auth" },
  { id: "mobile-home",       label: "Customer App",        group: "Mobile" },
  { id: "ops-dashboard",     label: "Operations",          group: "Ops Dashboard" },
  { id: "bi-dashboard",      label: "Analytics BI",        group: "Business Intelligence" },
  { id: "admin-tenants",     label: "Platform Admin",      group: "Admin" },
];

export default function App() {
  const [surface, setSurface] = useState<Surface>("design-system");
  const [opsTab, setOpsTab] = useState("overview");
  const [biTab, setBiTab] = useState("bi-overview");
  const [adminTab, setAdminTab] = useState("admin-tenants");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);

  const handleNavigate = useCallback((s: Surface) => {
    setSurface(s);
    setMenuOpen(false);
  }, []);

  const grouped = SURFACES.reduce<Record<string, typeof SURFACES>>((acc, s) => {
    if (!acc[s.group]) acc[s.group] = [];
    acc[s.group].push(s);
    return acc;
  }, {});

  const renderSurface = () => {
    switch (surface) {
      case "auth-login":    return <AuthLogin onNavigate={handleNavigate} />;
      case "auth-register": return <AuthRegister onNavigate={handleNavigate} />;
      case "auth-otp":      return <AuthOTP onNavigate={handleNavigate} />;
      case "auth-reset":    return <AuthReset onNavigate={handleNavigate} />;
      case "mobile-home":   return <MobileHome onNavigate={handleNavigate} />;
      case "ops-dashboard": return <OpsDashboard activeTab={opsTab} setActiveTab={setOpsTab} />;
      case "bi-dashboard":  return <BIDashboard activeTab={biTab} setActiveTab={setBiTab} />;
      case "admin-tenants": return <AdminDashboard activeTab={adminTab} setActiveTab={setAdminTab} />;
      case "design-system": return <DesignSystem />;
      default:              return <DesignSystem />;
    }
  };

  const fullScreenSurfaces = ["auth-login", "auth-register", "auth-otp", "auth-reset", "mobile-home", "ops-dashboard", "bi-dashboard", "admin-tenants"];
  const isFullScreen = fullScreenSurfaces.includes(surface);

  return (
    <div className={dark ? "dark" : ""} style={{ minHeight: "100vh" }}>
      <div className="bg-background min-h-screen flex flex-col">
        {/* Top Nav */}
        <div className="bg-card border-b border-border px-4 py-2 flex items-center justify-between z-50 relative">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                <Calendar className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-bold text-sm text-foreground" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>AppointIE</span>
              <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded font-mono">Design Spec</span>
            </div>
            <div className="hidden md:flex items-center gap-1">
              {Object.entries(grouped).map(([group, items]) => (
                <div key={group} className="relative group">
                  <button className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                    items.some(i => i.id === surface) ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}>
                    {group}
                  </button>
                  <div className="absolute top-full left-0 pt-1 hidden group-hover:block z-50">
                    <div className="bg-card border border-border rounded-xl shadow-lg py-1 min-w-36 overflow-hidden">
                      {items.map(item => (
                        <button key={item.id} onClick={() => handleNavigate(item.id)}
                          className={cn("w-full text-left px-4 py-2 text-sm transition-colors",
                            surface === item.id ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"
                          )}>
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark(!dark)}
              className="w-8 h-8 rounded-lg bg-muted hover:bg-muted-foreground/10 flex items-center justify-center transition-colors">
              {dark ? <Sun className="w-4 h-4 text-foreground" /> : <Moon className="w-4 h-4 text-foreground" />}
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
              <Menu className="w-4 h-4 text-foreground" />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-card border-b border-border px-4 py-3 z-40">
            <div className="flex flex-col gap-1">
              {SURFACES.map(item => (
                <button key={item.id} onClick={() => handleNavigate(item.id)}
                  className={cn("text-left px-3 py-2 rounded-lg text-sm transition-colors",
                    surface === item.id ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"
                  )}>
                  {item.group} → {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Surface */}
        <div className={cn("flex-1", isFullScreen ? "overflow-hidden" : "overflow-auto")}>
          {renderSurface()}
        </div>
      </div>
    </div>
  );
}
