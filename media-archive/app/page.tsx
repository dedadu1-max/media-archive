'use client';
import { useEffect, useMemo, useState } from 'react';
import exifr from 'exifr';
import { supabase } from '@/lib/supabase';

type Media = { id: string; name: string; path: string; type: 'image'|'video'; taken_at: string; created_at: string };
const BUCKET = 'archive';

export default function Home() {
  const [items, setItems] = useState<Media[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Media|null>(null);
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    const { data } = await supabase.from('media').select('*').order('taken_at', { ascending: false });
    setItems((data || []) as Media[]);
  }
  useEffect(() => {
    supabase.auth.getUser().then(({data}) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    load(); return () => listener.subscription.unsubscribe();
  }, []);

  const filtered = useMemo(() => items.filter(x => (x.name + x.taken_at).toLowerCase().includes(query.toLowerCase())), [items, query]);
  const groups = useMemo(() => filtered.reduce((acc, item) => {
    const key = new Date(item.taken_at).toLocaleDateString('ko-KR', {year:'numeric', month:'long'});
    (acc[key] ||= []).push(item); return acc;
  }, {} as Record<string, Media[]>), [filtered]);

  async function signIn() {
    setBusy(true); setMessage('');
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setMessage(error ? error.message : '로그인 링크를 이메일로 보냈습니다. 메일함을 확인하세요.'); setBusy(false);
  }
  async function upload(files: FileList|null) {
    if (!files?.length) return;
    setBusy(true); setMessage('파일을 업로드하고 있습니다…');
    for (const file of Array.from(files)) {
      const isVideo = file.type.startsWith('video/');
      let taken = new Date(file.lastModified);
      if (!isVideo) {
        try { const meta:any = await exifr.parse(file); if (meta?.DateTimeOriginal) taken = new Date(meta.DateTimeOriginal); } catch {}
      }
      const safeName = file.name.replace(/[^\p{L}\p{N}._-]/gu, '_');
      const path = `${crypto.randomUUID()}-${safeName}`;
      const { error: upError } = await supabase.storage.from(BUCKET).upload(path, file, { upsert:false, contentType:file.type });
      if (upError) { setMessage(`업로드 실패: ${file.name} — ${upError.message}`); continue; }
      const { error: dbError } = await supabase.from('media').insert({ name:file.name, path, type:isVideo?'video':'image', taken_at:taken.toISOString() });
      if (dbError) setMessage(`정보 저장 실패: ${file.name} — ${dbError.message}`);
    }
    await load(); setBusy(false); setMessage('업로드가 완료되었습니다.');
  }
  async function remove(item: Media) {
    if (!confirm(`'${item.name}' 파일을 삭제할까요?`)) return;
    await supabase.storage.from(BUCKET).remove([item.path]);
    await supabase.from('media').delete().eq('id', item.id);
    setSelected(null); await load();
  }
  function url(path:string) { return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl; }

  return <main className="wrap">
    <header><div><div className="eyebrow">PERSONAL MEDIA LIBRARY</div><h1>나의 미디어 아카이브</h1><p>소중한 순간을 촬영한 날짜별로 모아보세요.</p></div><div className="auth">{user ? <><span>{user.email}</span><button className="ghost" onClick={() => supabase.auth.signOut()}>로그아웃</button></> : <span className="public">PUBLIC GALLERY</span>}</div></header>
    <section className="toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="파일명 또는 날짜 검색"/><span>{filtered.length}개 파일</span></section>
    {!user && <section className="admin"><div><b>관리자 업로드</b><p>관리자 이메일로 로그인 링크를 받아 업로드할 수 있습니다.</p></div><div className="login"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="관리자 이메일"/><button onClick={signIn} disabled={busy || !email}>로그인 링크 받기</button></div></section>}
    {user && <section className="upload"><label className="uploadBtn">＋ 사진·동영상 추가<input type="file" accept="image/*,video/*" multiple onChange={e=>upload(e.target.files)} /></label><span>PC·스마트폰 지원 · 사진 촬영일(EXIF) 우선</span></section>}
    {message && <p className="message">{message}</p>}
    {Object.keys(groups).length===0 ? <div className="empty">아직 등록된 사진과 동영상이 없습니다.</div> : Object.entries(groups).map(([month, list])=><section className="month" key={month}><h2>{month}<small>{list.length}개</small></h2><div className="grid">{list.map(item=><button className="tile" key={item.id} onClick={()=>setSelected(item)}><div className="thumb">{item.type==='image' ? <img src={url(item.path)} alt={item.name} loading="lazy"/> : <><video src={url(item.path)} muted preload="metadata"/><span className="play">▶</span></>}</div><div className="tileText"><b>{item.name}</b><small>{new Date(item.taken_at).toLocaleDateString('ko-KR')}</small></div></button>)}</div></section>)}
    {selected && <div className="modal" onClick={()=>setSelected(null)}><div className="viewer" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}>×</button>{selected.type==='image' ? <img src={url(selected.path)} alt={selected.name}/> : <video src={url(selected.path)} controls autoPlay/>}<div className="viewerInfo"><div><b>{selected.name}</b><p>{new Date(selected.taken_at).toLocaleString('ko-KR')}</p></div>{user && <button className="danger" onClick={()=>remove(selected)}>삭제</button>}</div></div></div>}
    <footer>나의 미디어 아카이브 · 사진과 동영상은 촬영 날짜 기준으로 정렬됩니다.</footer>
  </main>;
}
