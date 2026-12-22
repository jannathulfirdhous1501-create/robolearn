import { supabase, isSupabaseConfigured } from './supabaseClient';
import { normalizeCertificate } from './certificateService';

export const adminService = {
  /**
   * Admin Login using Supabase Authentication & Role Verification
   */
  async login({ email, password, username }) {
    const adminEmail = (email || username || '').trim();
    if (!adminEmail) {
      throw new Error('Admin email is required.');
    }
    if (!password) {
      throw new Error('Password is required.');
    }

    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase is not configured. Please define VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
      );
    }

    // 1. Authenticate with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password,
    });

    if (authError) {
      throw new Error(authError.message || 'Authentication failed. Invalid admin credentials.');
    }

    const user = authData?.user;
    if (!user) {
      throw new Error('Unable to retrieve authenticated admin user.');
    }

    // 2. Verify admin role in `admins` table
    const { data: adminRecord, error: adminErr } = await supabase
      .from('admins')
      .select('*')
      .eq('id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (adminErr || !adminRecord) {
      // User has a Supabase account but lacks administrator authorization
      await supabase.auth.signOut();
      sessionStorage.removeItem('robolearn_admin_user');
      throw new Error('Access denied. This account does not have verified administrator privileges.');
    }

    const adminUser = {
      id: user.id,
      email: user.email,
      role: adminRecord.role,
      lastLogin: new Date().toISOString(),
    };

    sessionStorage.setItem('robolearn_admin_user', JSON.stringify(adminUser));

    return {
      user,
      admin: adminUser,
      session: authData.session,
    };
  },

  /**
   * Secure Admin Logout
   */
  async logout() {
    try {
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
    } catch (e) {
      console.warn('Logout warning:', e);
    } finally {
      sessionStorage.removeItem('robolearn_admin_user');
    }
  },

  /**
   * Verify session with Supabase and check admin role
   */
  async verifySession() {
    if (!isSupabaseConfigured()) return null;

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.user) {
        sessionStorage.removeItem('robolearn_admin_user');
        return null;
      }

      // Verify that user still exists in admins table
      const { data: adminRecord, error: adminErr } = await supabase
        .from('admins')
        .select('*')
        .eq('id', session.user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (adminErr || !adminRecord) {
        await supabase.auth.signOut();
        sessionStorage.removeItem('robolearn_admin_user');
        return null;
      }

      const adminUser = {
        id: session.user.id,
        email: session.user.email,
        role: adminRecord.role,
      };
      sessionStorage.setItem('robolearn_admin_user', JSON.stringify(adminUser));
      return adminUser;
    } catch {
      return null;
    }
  },

  /**
   * Synchronously get cached admin user from sessionStorage
   */
  getAdminUser() {
    try {
      const stored = sessionStorage.getItem('robolearn_admin_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  /**
   * Check if current user is logged in
   */
  isAuthenticated() {
    return !!sessionStorage.getItem('robolearn_admin_user');
  },

  /**
   * Fetch paginated and filtered certificates from Supabase
   */
  async getCertificates({ search = '', project = 'All', date = '', page = 1, limit = 10 } = {}) {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase is not configured. Please define VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
      );
    }

    let query = supabase
      .from('certificates')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    // Filter by project
    if (project && project !== 'All') {
      query = query.ilike('project_name', `%${project.trim()}%`);
    }

    // Filter by generation date
    if (date && date.trim()) {
      query = query.ilike('generation_date', `%${date.trim()}%`);
    }

    // Multi-field search: Student Name, Student Email, Certificate ID, Institution
    if (search && search.trim()) {
      const term = search.trim();
      query = query.or(
        `student_name.ilike.%${term}%,student_email.ilike.%${term}%,certificate_id.ilike.%${term}%,institution.ilike.%${term}%`
      );
    }

    // Pagination
    if (limit > 0) {
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to);
    }

    const { data, count, error } = await query;

    if (error) {
      throw new Error(`Failed to load certificates from Supabase: ${error.message}`);
    }

    const totalCount = count || 0;
    const totalPages = limit > 0 ? Math.max(1, Math.ceil(totalCount / limit)) : 1;

    return {
      certificates: (data || []).map(normalizeCertificate),
      totalCount,
      page,
      limit,
      totalPages,
    };
  },

  /**
   * Fetch aggregate statistics directly from Supabase
   */
  async getStats() {
    if (!isSupabaseConfigured()) {
      return { totalCerts: 0, uniqueStudents: 0, uniqueSchools: 0, totalProjects: 0 };
    }

    const { data, error } = await supabase
      .from('certificates')
      .select('student_email, institution, project_name, certificate_id');

    if (error) {
      throw new Error(`Failed to calculate certificate analytics: ${error.message}`);
    }

    const records = data || [];
    const totalCerts = records.length;
    const uniqueStudents = new Set(
      records.map((r) => r.student_email?.trim().toLowerCase()).filter(Boolean)
    ).size;
    const uniqueSchools = new Set(
      records.map((r) => r.institution?.trim().toLowerCase()).filter(Boolean)
    ).size;
    const uniqueProjects = new Set(
      records.map((r) => r.project_name?.trim().toLowerCase()).filter(Boolean)
    ).size;

    return {
      totalCerts,
      uniqueStudents,
      uniqueSchools,
      totalProjects: uniqueProjects,
    };
  },

  /**
   * Fetch all certificates associated with a student email ID
   * for multi-project completion inspection
   */
  async getCertificatesByStudentEmail(studentEmail) {
    if (!isSupabaseConfigured() || !studentEmail) return [];

    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .ilike('student_email', studentEmail.trim().toLowerCase())
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Failed to fetch certificates by student email:', error.message);
      return [];
    }

    return (data || []).map(normalizeCertificate);
  },
};

export default adminService;
