import { describe, it, expect, vi, beforeEach } from 'vitest';
import { normalizeCertificate, certificateService } from '../certificateService';
import adminService from '../adminService';

describe('normalizeCertificate', () => {
  it('correctly maps snake_case database records to camelCase and preserves fields', () => {
    const raw = {
      id: 'uuid-1234',
      certificate_id: 'RL-2026-99999',
      student_name: 'Jane Doe',
      student_email: 'jane@example.com',
      institution: 'Robotics Academy',
      grade: 'Grade 11',
      project_name: 'Line Follower',
      project_slug: 'line-follower',
      generation_date: '18/11/2026',
      generation_time: '07:30:00 PM',
      created_at: '2026-11-18T14:00:00Z',
    };

    const normalized = normalizeCertificate(raw);

    expect(normalized.certificateId).toBe('RL-2026-99999');
    expect(normalized.studentName).toBe('Jane Doe');
    expect(normalized.studentEmail).toBe('jane@example.com');
    expect(normalized.email).toBe('jane@example.com');
    expect(normalized.projectTitle).toBe('Line Follower');
    expect(normalized.institution).toBe('Robotics Academy');
    expect(normalized.grade).toBe('Grade 11');
    expect(normalized.generationDate).toBe('18/11/2026');
    expect(normalized.generationTime).toBe('07:30:00 PM');
  });

  it('handles null or undefined input gracefully', () => {
    expect(normalizeCertificate(null)).toBeNull();
    expect(normalizeCertificate(undefined)).toBeNull();
  });
});

describe('certificateService validations', () => {
  it('throws an error if required certificate fields are missing', async () => {
    await expect(
      certificateService.saveCertificate({
        certificateId: '',
        studentName: 'Test Student',
      })
    ).rejects.toThrow();
  });
});

describe('adminService credential validations', () => {
  it('rejects login when email or password is missing', async () => {
    await expect(
      adminService.login({ email: '', password: '' })
    ).rejects.toThrow();

    await expect(
      adminService.login({ email: 'admin@robolearn.com', password: '' })
    ).rejects.toThrow('Password is required.');
  });
});
