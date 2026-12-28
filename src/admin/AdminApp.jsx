import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import "./admin.css";
import { configured } from "./supabase";
import { SessionProvider, useSession } from "./session";
import { Spinner, ToastProvider } from "./ui";
import { NoAccess, NotConfigured, SetPassword, SignIn } from "./SignIn";
import Shell from "./Shell";
import Dashboard from "./pages/Dashboard";
import { CaseStudyList, CaseStudyEditor } from "./pages/CaseStudies";
import { ServiceList, ServiceEditor } from "./pages/Services";
import Team from "./pages/Team";
import Testimonials from "./pages/Testimonials";
import Faq from "./pages/Faq";
import Media from "./pages/Media";
import BrandKit from "./pages/BrandKit";
import Enquiries from "./pages/Enquiries";
import Settings from "./pages/Settings";

function Gate() {
  const { loading, session, profile, recovery } = useSession();
  if (loading) return <div className="min-h-screen bg-paper"><Spinner className="pt-40" /></div>;
  if (recovery) return <SetPassword />;
  if (!session) return <SignIn />;
  if (!profile) return <NoAccess />;
  return (
    <Shell>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="case-studies" element={<CaseStudyList />} />
        <Route path="case-studies/:id" element={<CaseStudyEditor />} />
        <Route path="services" element={<ServiceList />} />
        <Route path="services/:id" element={<ServiceEditor />} />
        <Route path="team" element={<Team />} />
        <Route path="testimonials" element={<Testimonials />} />
        <Route path="faq" element={<Faq />} />
        <Route path="media" element={<Media />} />
        <Route path="brand-kit" element={<BrandKit />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Shell>
  );
}

export default function AdminApp() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Content manager | Goju Design";
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex, nofollow";
    document.head.appendChild(m);
    return () => {
      document.title = prev;
      m.remove();
    };
  }, []);
  if (!configured) return <NotConfigured />;
  return (
    <ToastProvider>
      <SessionProvider>
        <Gate />
      </SessionProvider>
    </ToastProvider>
  );
}
