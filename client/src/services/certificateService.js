import api from './api';

/**
 * Normalizes certificate record format so both camelCase and snake_case
 * accessors are guaranteed to work smoothly across all components.
 */
export function normalizeCertificate(raw) {
  if (!raw) return null;
  const issueDate =
    raw.generation_date ||
    raw.generationDate ||
    (raw.completionDate ? new Date(raw.completionDate).toLocaleDateString('en-GB') : '') ||
    (raw.createdAt ? new Date(raw.createdAt).toLocaleDateString('en-GB') : '');
  return {
    _id: raw.id || raw._id || raw.certificateId,
    id: raw.id || raw._id || raw.certificateId,
    certificateId: raw.certificate_id || raw.certificateId,
    certificate_id: raw.certificate_id || raw.certificateId,
    studentName: raw.student_name || raw.studentName,
    student_name: raw.student_name || raw.studentName,
    studentEmail: raw.student_email || raw.studentEmail || raw.email,
    student_email: raw.student_email || raw.studentEmail || raw.email,
    email: raw.student_email || raw.studentEmail || raw.email,
    institution: raw.institution,
    grade: raw.grade || raw.course || '',
    projectTitle: raw.project_name || raw.projectTitle,
    projectName: raw.project_name || raw.projectTitle,
    project_name: raw.project_name || raw.projectTitle,
    projectSlug: raw.project_slug || raw.projectSlug || '',
    project_slug: raw.project_slug || raw.projectSlug || '',
    generationDate: issueDate,
    generation_date: issueDate,
    generationTime: raw.generation_time || raw.generationTime || '',
    generation_time: raw.generation_time || raw.generationTime || '',
    createdAt: raw.created_at || raw.createdAt || raw.completionDate,
    created_at: raw.created_at || raw.createdAt || raw.completionDate,
  };
}

export const certificateService = {
  /**
   * Save a newly generated certificate directly to MongoDB via the Express backend.
   * Associated with the authenticated student's database ID; duplicates are prevented server-side.
   */
  async saveCertificate(certificateData) {
    const payload = {
      certificateId: certificateData.certificateId || certificateData.certificate_id,
      studentName: (certificateData.studentName || certificateData.student_name || '').trim(),
      email: (certificateData.email || certificateData.studentEmail || certificateData.student_email || '')
        .toLowerCase()
        .trim(),
      institution: (certificateData.institution || '').trim(),
      grade: (certificateData.grade || '').trim(),
      projectTitle: (
        certificateData.projectTitle ||
        certificateData.projectName ||
        certificateData.project_name ||
        ''
      ).trim(),
      projectSlug: (certificateData.projectSlug || certificateData.project_slug || '').trim(),
      generationDate: certificateData.generationDate || certificateData.generation_date || '',
      generationTime: certificateData.generationTime || certificateData.generation_time || '',
    };

    if (!payload.certificateId) throw new Error('Certificate ID is required.');
    if (!payload.studentName) throw new Error('Student Name is required.');
    if (!payload.email) throw new Error('Student Email ID is required.');
    if (!payload.institution) throw new Error('Institution name is required.');
    if (!payload.grade) throw new Error('Class/Grade is required.');
    if (!payload.projectTitle) throw new Error('Project name is required.');

    const res = await api.post('/certificates/record', payload);
    const normalized = normalizeCertificate(res?.certificate || payload);

    // Cache locally for fast client preview history
    try {
      const localCerts = JSON.parse(localStorage.getItem('robolearn_certificates') || '[]');
      const filtered = localCerts.filter(
        (c) =>
          c.certificateId !== normalized.certificateId &&
          (!normalized.projectSlug || c.projectSlug !== normalized.projectSlug),
      );
      filtered.unshift(normalized);
      localStorage.setItem('robolearn_certificates', JSON.stringify(filtered));
    } catch {
      // Ignore local storage quota errors
    }

    return {
      success: true,
      existing: !!res?.existing,
      certificate: normalized,
    };
  },

  /**
   * Fetch the logged-in student's certificates directly from MongoDB.
   */
  async getCertificates() {
    const res = await api.get('/certificates/mine');
    return (res?.certificates || []).map(normalizeCertificate);
  },
};

export default certificateService;
