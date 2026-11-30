import { act, type Result, useStore } from './store';
import type { OrgRole } from '../domain/types';
import { uid } from '../workflows/workflows';

export const sha256 = async (s: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
};
const ROLE_TITLE: Record<string, string> = { executive: 'مدير الجمعية', projectManager: 'مدير المشروع', executor: 'عضو الفريق التنفيذي', funderExecutive: 'المدير التنفيذي', funderObserver: 'مسؤول المتابعة' };

export async function login(email: string, password: string): Promise<Result> {
  const h = await sha256(password);
  const u = useStore.getState().users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || u.passHash !== h) return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
  return act((d) => { d.currentUserId = u.id; });
}
export function loginAs(id: string) { return act((d) => { d.currentUserId = id; }); }
export const logout = () => act((d) => { d.currentUserId = ''; });

export interface SignupForm { name: string; email: string; password: string; kind: 'association' | 'funder'; orgId: string; newOrgName: string; role: OrgRole }
export async function signup(f: SignupForm): Promise<Result> {
  if (f.name.trim().split(/\s+/).length < 2) return { ok: false, error: 'اكتب الاسم الثنائي على الأقل' };
  if (!/^\S+@\S+\.\S+$/.test(f.email)) return { ok: false, error: 'البريد الإلكتروني غير صحيح' };
  if (f.password.length < 6) return { ok: false, error: 'كلمة المرور 6 أحرف على الأقل' };
  const hash = await sha256(f.password);
  return act((d) => {
    if (d.users.some((u) => u.email.toLowerCase() === f.email.trim().toLowerCase())) throw new Error('هذا البريد مسجل مسبقًا');
    let orgId = f.orgId;
    if (orgId === 'new') {
      if (!f.newOrgName.trim()) throw new Error('اكتب اسم الجهة');
      orgId = uid('o-'); d.orgs.push({ id: orgId, name: f.newOrgName.trim(), kind: f.kind, description: '', isFictional: true, color: f.kind === 'association' ? '#6984ED' : '#20CBDD' });
    }
    const id = uid('u');
    d.users.push({ id, email: f.email.trim(), passHash: hash, displayName: f.name.trim(), title: ROLE_TITLE[f.role] ?? '', orgId, orgRole: f.role, assignedProjectIds: [], persona: ROLE_TITLE[f.role] ?? 'مستخدم' });
    d.currentUserId = id;
  });
}
