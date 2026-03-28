"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type Inquiry = { id: string; name: string; email: string; message: string; status: string; created_at: string };
type Project = { id: string; title: string; description: string; featured: boolean; order_index: number; created_at: string };

export default function AdminDashboard() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch inquiries
      const resInq = await fetch("/api/inquiries");
      if (resInq.ok) {
        const data = await resInq.json();
        setInquiries(data.inquiries || []);
      }

      // Fetch projects
      const resProj = await fetch("/api/projects");
      if (resProj.ok) {
        const data = await resProj.json();
        setProjects(data.projects || []);
      }

    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const updateInquiryStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
      if (error) throw error;
      fetchData(); // Refresh list
    } catch (err: any) {
      alert("Error updating status: " + err.message);
    }
  };

  const deleteProject = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchData();
    } catch (err: any) {
      alert("Error deleting project: " + err.message);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/admin/login";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-dark text-white font-ui">
        INITIALIZING DASHBOARD...
      </div>
    );
  }

  return (
    <div className="min-h-[100vh] bg-base-dark text-white font-ui p-8 md:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
          <h1 className="font-headings text-3xl font-bold tracking-widest uppercase text-white">
            Command Center
          </h1>
          <button 
            onClick={handleSignOut}
            className="border border-white/20 hover:bg-white/10 px-6 py-2 font-headings tracking-widest text-sm uppercase transition-colors"
          >
            DISCONNECT
          </button>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-accent-metal/20 border border-accent-metal text-white">
            ERROR: {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* INQUIRIES */}
          <section>
            <h2 className="font-headings text-xl tracking-widest uppercase mb-6 text-white/70">
              Incoming Transmissions ({inquiries.length})
            </h2>
            <div className="space-y-4">
              {inquiries.length === 0 ? (
                <p className="text-white/40">No incoming transmissions.</p>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="bg-neutral-carbon p-6 border border-white/5 relative">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{inq.name}</h3>
                        <a href={`mailto:${inq.email}`} className="text-white/50 text-sm hover:text-white transition-colors">{inq.email}</a>
                      </div>
                      <select 
                        value={inq.status}
                        onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                        className="bg-base-dark border border-white/10 text-xs px-2 py-1 outline-none focus:border-accent-metal uppercase"
                      >
                        <option value="new">NEW</option>
                        <option value="read">READ</option>
                        <option value="replied">REPLIED</option>
                      </select>
                    </div>
                    <p className="text-white/80 whitespace-pre-wrap text-sm leading-relaxed mb-4">{inq.message}</p>
                    <div className="text-xs text-white/30 truncate">
                      T: {new Date(inq.created_at).toISOString()} / ID: {inq.id}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* PROJECTS & ANALYTICS */}
          <div className="space-y-12">
            <section>
              <h2 className="font-headings text-xl tracking-widest uppercase mb-6 text-white/70">
                Analytics Overview
              </h2>
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-neutral-carbon p-6 border border-white/5">
                   <div className="text-xs text-white/50 uppercase tracking-widest mb-2">Total Page Views</div>
                   <div className="font-headings text-4xl text-white">---</div>
                 </div>
                 <div className="bg-neutral-carbon p-6 border border-white/5">
                   <div className="text-xs text-white/50 uppercase tracking-widest mb-2">Completion Rate</div>
                   <div className="font-headings text-4xl text-white">---</div>
                 </div>
              </div>
            </section>

            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-headings text-xl tracking-widest uppercase text-white/70">
                  Project Directives ({projects.length})
                </h2>
                <button className="text-accent-metal hover:text-white text-sm tracking-widest uppercase">
                  + Add New
                </button>
              </div>
              
              <div className="space-y-4">
                {projects.length === 0 ? (
                  <p className="text-white/40">No existing projects found in database.</p>
                ) : (
                  projects.map((proj) => (
                    <div key={proj.id} className="bg-neutral-carbon p-4 border border-white/5 flex justify-between items-center">
                      <div>
                        <div className="font-bold flex items-center gap-2">
                          {proj.title}
                          {proj.featured && <span className="text-[10px] bg-accent-metal/20 text-accent-metal px-1">FEATURED</span>}
                        </div>
                        <div className="text-xs text-white/50 truncate max-w-sm">{proj.description}</div>
                      </div>
                      <div className="flex gap-4">
                        <button className="text-xs text-white/50 hover:text-white uppercase transition-colors">EDIT</button>
                        <button onClick={() => deleteProject(proj.id)} className="text-xs text-accent-metal hover:text-white uppercase transition-colors">DEL</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
