import { useAuthStore } from '../store/authStore';
 
/** Downloads a protected file (PDF, CSV). A normal <a href> cannot send the JWT header. */
export async function downloadFile(apiPath: string, fallbackName: string) {
  const token = useAuthStore.getState().token;
  const res = await fetch(`/api${apiPath}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Download failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fallbackName;
  a.click();
  URL.revokeObjectURL(url);
}
