import { supabase, isSupabaseConfigured } from './supabaseClient';

/**
 * Normalizes certificate record format so both camelCase and snake_case
 * accessors are guaranteed to work smoothly across all components.
 */
export function normalizeCertificate(raw) {
  if (!raw) return null;
  return {
    _id: raw.id || raw._id,
    id: raw.id || raw._id,
    certificateId: raw.certificate_id || raw.certificateId,
    certificate_id: raw.certificate_id || raw.certificateId,
    studentName: raw.student_name || raw.studentName,
    student_name: raw.student_name || raw.studentName,
    studentEmail: raw.student_email || raw.studentEmail || raw.email,
    student_email: raw.student_email || raw.studentEmail || raw.email,
    email: raw.student_email || raw.studentEmail || raw.email,
    institution: raw.institution,
    grade: raw.grade,
    projectTitle: raw.project_name || raw.projectTitle,
    projectName: raw.project_name || raw.projectTitle,
    project_name: raw.project_name || raw.projectTitle,
    projectSlug: raw.project_slug || raw.projectSlug,
    project_slug: raw.project_slug || raw.projectSlug,
    generationDate: raw.generation_date || raw.generationDate,
    generation_date: raw.generation_date || raw.generationDate,
    generationTime: raw.generation_time || raw.generationTime,
    generation_time: raw.generation_time || raw.generationTime,
    createdAt: raw.created_at || raw.createdAt,
    created_at: raw.created_at || raw.createdAt,
  };
}

export const certificateService = {
  /**
   * Save a newly generated certificate directly to Supabase
   */
  async saveCertificate(certificateData) {
    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
    }

    const payload = {
      certificate_id: certificateData.certificateId || certificateData.certificate_id,
      student_name: certificateData.studentName || certificateData.student_name,
      student_email: (certificateData.email || certificateData.studentEmail || certificateData.student_email || '').toLowerCase().trim(),
      institution: certificateData.institution?.trim(),
      grade: certificateData.grade?.trim(),
      project_name: certificateData.projectTitle || certificateData.projectName || certificateData.project_name,
      project_slug: certificateData.projectSlug || certificateData.project_slug || '',
      generation_date: certificateData.generationDate || certificateData.generation_date,
      generation_time: certificateData.generationTime || certificateData.generation_time,
    };

    if (!payload.certificate_id) throw new Error('Certificate ID is required.');
    if (!payload.student_name) throw new Error('Student Name is required.');
    if (!payload.student_email) throw new Error('Student Email ID is required.');
    if (!payload.institution) throw new Error('Institution name is required.');
    if (!payload.grade) throw new Error('Class/Grade is required.');
    if (!payload.project_name) throw new Error('Project name is required.');

    let savedRecord = null;
    let savedViaEdge = false;

    // 1. Attempt to invoke the secure Supabase Edge Function
    try {
      const { data, error } = await supabase.functions.invoke('save-certificate', {
        body: payload,
      });

      if (!error && data?.success && data?.certificate) {
        savedRecord = data.certificate;
        savedViaEdge = true;
      } else if (error) {
        // Edge function returned an error response or function is not deployed
        console.warn('Edge function returned:', error.message || error);
      }
    } catch (edgeError) {
      // Network failure or edge function not deployed yet
      console.warn('Edge function call failed, proceeding to direct table insert:', edgeError.message);
    }

    // 2. Direct Supabase insert fallback if edge function was not available
    if (!savedViaEdge) {
      const { data, error } = await supabase
        .from('certificates')
        .insert([payload])
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error(`A certificate with ID "${payload.certificate_id}" already exists.`);
        }
        throw new Error(`Supabase error saving certificate: ${error.message}`);
      }
      savedRecord = data;
    }

    const normalized = normalizeCertificate(savedRecord || payload);

    // Cache locally solely for student's client-side browser history
    try {
      const localCerts = JSON.parse(localStorage.getItem('robolearn_certificates') || '[]');
      const filtered = localCerts.filter((c) => c.certificateId !== normalized.certificateId);
      filtered.unshift(normalized);
      localStorage.setItem('robolearn_certificates', JSON.stringify(filtered));
    } catch {
      // Ignore local storage quota errors
    }

    return {
      success: true,
      certificate: normalized,
    };
  },

  /**
   * Fetch certificates directly from Supabase database
   */
  async getCertificates() {
    if (!isSupabaseConfigured()) {
      return [];
    }

    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch certificates from Supabase: ${error.message}`);
    }

    return (data || []).map(normalizeCertificate);
  },
};

export default certificateService;
