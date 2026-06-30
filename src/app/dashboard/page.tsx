'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isSupabaseConfigured, supabase } from '@/lib/supabaseClient'

type Member = {
  id: string
  created_at?: string
  first_name: string
  last_name: string
  nickname?: string
  role?: string
  status?: string
  phone?: string
  identity_number?: string
  birth_date?: string
  nationality?: string
  address?: string
  city?: string
  recruited_by?: string
  entry_date?: string
  trust_level?: string
  personal_balance?: number
  debts?: number
  observations?: string
  face_photo_url?: string
  full_body_photo_url?: string
  id_front_url?: string
  id_back_url?: string
  fingerprint_code?: string
  criminal_status?: string
}

type Vehicle = {
  id: string
  member_id: string
  model: string
  plate?: string
  color?: string
  image_url?: string
}

type Activity = {
  id: string
  member_id: string
  activity_date?: string
  type: string
  description: string
  amount?: number
  responsible?: string
}

const fallbackMembers: Member[] = [
  {
    id: 'demo-1',
    first_name: 'Gabriel',
    last_name: 'Ferreira',
    nickname: 'GB',
    role: 'Soldado',
    status: 'Ativo',
    phone: '(11) 98765-4321',
    identity_number: '258',
    birth_date: '1998-04-12',
    nationality: 'Brasileiro',
    address: 'Mirror Park Blvd, Nº 1287',
    city: 'Los Santos',
    recruited_by: 'Don Corleone',
    entry_date: '2025-06-05',
    trust_level: 'Alto',
    personal_balance: 45750,
    debts: 0,
    observations: 'Membro dedicado e leal. Sempre cumpre suas missões sem questionar. Tem potencial para futuras promoções.',
    fingerprint_code: 'MAF025820250605',
    criminal_status: 'Limpa'
  }
]

const fallbackVehicles: Vehicle[] = [
  { id: 'v1', member_id: 'demo-1', model: 'Sultan RS', plate: 'MAF-0258', color: 'Preto' },
  { id: 'v2', member_id: 'demo-1', model: 'GTR R35', plate: 'MAF-258R', color: 'Cinza' },
  { id: 'v3', member_id: 'demo-1', model: 'Bati 801', plate: 'MAF-801R', color: 'Vermelho' }
]

const fallbackActivities: Activity[] = [
  { id: 'a1', member_id: 'demo-1', activity_date: '2025-06-28T22:47:00', type: 'Atividade', description: 'Participou de ação no banco central', responsible: 'Don Corleone' },
  { id: 'a2', member_id: 'demo-1', activity_date: '2025-06-26T21:15:00', type: 'Caixa', description: 'Recebeu doação para o caixa da organização', amount: 5000, responsible: 'Vittorio' },
  { id: 'a3', member_id: 'demo-1', activity_date: '2025-06-24T19:33:00', type: 'Veículo', description: 'Adicionado veículo: Sultan RS (MAF-0258)', responsible: 'Don Corleone' },
  { id: 'a4', member_id: 'demo-1', activity_date: '2025-06-22T17:40:00', type: 'Reunião', description: 'Presente na reunião geral', responsible: 'Don Corleone' }
]

function money(value?: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)
}

function dateBR(value?: string) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('pt-BR')
}

function dateTimeBR(value?: string) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

function initials(member?: Member) {
  if (!member) return 'M'
  return `${member.first_name?.[0] || ''}${member.last_name?.[0] || ''}`.toUpperCase() || 'M'
}

export default function DashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [members, setMembers] = useState<Member[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [query, setQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState('informacoes')

  useEffect(() => {
    async function start() {
      if (!isSupabaseConfigured) {
        setNotice('Faltam as chaves do Supabase no arquivo .env.local ou nas variáveis da Vercel. O painel está em modo demonstração.')
        setMembers(fallbackMembers)
        setVehicles(fallbackVehicles)
        setActivities(fallbackActivities)
        setSelectedId('demo-1')
        setLoading(false)
        return
      }

      const { data: authData } = await supabase.auth.getSession()
      if (!authData.session) {
        router.push('/login')
        return
      }

      setUserEmail(authData.session.user.email || '')

      const [membersRes, vehiclesRes, activitiesRes] = await Promise.all([
        supabase.from('members').select('*').order('created_at', { ascending: false }),
        supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
        supabase.from('activities').select('*').order('activity_date', { ascending: false })
      ])

      if (membersRes.error) {
        setNotice('Não consegui carregar o banco. Rode o arquivo supabase/schema.sql no Supabase SQL Editor.')
        setMembers(fallbackMembers)
        setVehicles(fallbackVehicles)
        setActivities(fallbackActivities)
        setSelectedId('demo-1')
      } else {
        const loadedMembers = membersRes.data || []
        setMembers(loadedMembers)
        setVehicles(vehiclesRes.data || [])
        setActivities(activitiesRes.data || [])
        setSelectedId(loadedMembers[0]?.id || '')
      }

      setLoading(false)
    }

    start()
  }, [router])

  const filteredMembers = useMemo(() => {
    const text = query.trim().toLowerCase()
    if (!text) return members
    return members.filter((member) => {
      const full = `${member.first_name} ${member.last_name} ${member.nickname || ''} ${member.identity_number || ''} ${member.phone || ''}`.toLowerCase()
      return full.includes(text)
    })
  }, [members, query])

  const selectedMember = members.find((member) => member.id === selectedId) || filteredMembers[0] || members[0]
  const selectedVehicles = vehicles.filter((vehicle) => vehicle.member_id === selectedMember?.id)
  const selectedActivities = activities.filter((activity) => activity.member_id === selectedMember?.id)

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  async function handleCreateMember(formData: any, files: Record<string, File | null>) {
    if (!isSupabaseConfigured) {
      setNotice('Configure o Supabase primeiro para salvar membros reais. Agora você está vendo apenas a demonstração.')
      return
    }

    setLoading(true)
    setNotice('')

    const uploaded: Record<string, string> = {}
    for (const key of Object.keys(files)) {
      const file = files[key]
      if (!file) continue
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '-')
      const path = `${crypto.randomUUID()}-${safeName}`
      const { error: uploadError } = await supabase.storage.from('member-files').upload(path, file, { upsert: true })
      if (uploadError) {
        setLoading(false)
        setNotice(`Erro ao enviar imagem: ${uploadError.message}`)
        return
      }
      const { data } = supabase.storage.from('member-files').getPublicUrl(path)
      uploaded[key] = data.publicUrl
    }

    const payload = {
      first_name: formData.first_name,
      last_name: formData.last_name,
      nickname: formData.nickname,
      role: formData.role,
      status: formData.status,
      phone: formData.phone,
      identity_number: formData.identity_number,
      birth_date: formData.birth_date || null,
      nationality: formData.nationality,
      address: formData.address,
      city: formData.city,
      recruited_by: formData.recruited_by,
      entry_date: formData.entry_date || null,
      trust_level: formData.trust_level,
      personal_balance: Number(formData.personal_balance || 0),
      debts: Number(formData.debts || 0),
      observations: formData.observations,
      criminal_status: formData.criminal_status,
      fingerprint_code: formData.fingerprint_code,
      face_photo_url: uploaded.face_photo_url || null,
      full_body_photo_url: uploaded.full_body_photo_url || null,
      id_front_url: uploaded.id_front_url || null,
      id_back_url: uploaded.id_back_url || null
    }

    const { data: member, error } = await supabase.from('members').insert(payload).select().single()
    if (error) {
      setLoading(false)
      setNotice(error.message)
      return
    }

    if (formData.vehicle_model) {
      const { data: vehicle } = await supabase.from('vehicles').insert({
        member_id: member.id,
        model: formData.vehicle_model,
        plate: formData.vehicle_plate,
        color: formData.vehicle_color
      }).select().single()
      if (vehicle) setVehicles((current) => [vehicle, ...current])
    }

    await supabase.from('activities').insert({
      member_id: member.id,
      type: 'Cadastro',
      description: 'Membro cadastrado no painel',
      responsible: userEmail || 'Sistema'
    })

    setMembers((current) => [member, ...current])
    setSelectedId(member.id)
    setShowModal(false)
    setLoading(false)
  }

  if (loading && !members.length) {
    return <main className="login-page"><div className="login-card"><h1>Carregando painel...</h1><p>Aguarde alguns segundos.</p></div></main>
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <div className="brand-mark">M</div>
          <div className="logo-text"><strong>A MÁFIA</strong><span>FIVEM RP</span></div>
        </div>
        <div className="menu-title">MENU PRINCIPAL</div>
        <nav className="nav">
          {['Painel Principal', 'Membros', 'Veículos', 'Caixa da Organização', 'Armas & Equipamentos', 'Estoque', 'Imóveis', 'Reuniões', 'Atividades', 'Relatórios', 'Configurações'].map((item, index) => (
            <button key={item} className={`nav-btn ${index === 1 ? 'active' : ''}`}><span>{['⌂','♙','▰','◈','⚒','▣','⌂','☷','◷','▤','⚙'][index]}</span>{item}</button>
          ))}
        </nav>
        <div className="quote"><b>“</b> Na organização nós não temos amigos, temos irmãos. <b>”</b><small>— RP</small></div>
        <div className="footer">© 2026 PAINEL FIVEM</div>
      </aside>

      <section className="main">
        <header className="topbar">
          <button className="btn btn-dark mobile-menu">☰</button>
          <div className="search"><span>⌕</span><input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar membro..." /></div>
          <div className="user">
            <div><strong>{userEmail || 'Administrador'}</strong><span>Líder Supremo</span></div>
            <div className="avatar">DC</div>
            <button className="btn btn-dark" onClick={logout}>Sair</button>
          </div>
        </header>

        <div className="content">
          {notice && <div className="alert" style={{ marginBottom: 14 }}>{notice}</div>}

          <div className="breadcrumb">MEMBROS / FICHA DO MEMBRO</div>
          <div className="page-head">
            <h1>FICHA DO MEMBRO</h1>
            <div className="head-actions">
              <button className="btn btn-dark" onClick={() => window.print()}>⇩ Exportar PDF</button>
              <button className="btn btn-red" onClick={() => setShowModal(true)}>＋ Novo Membro</button>
            </div>
          </div>

          {!selectedMember ? (
            <div className="empty">Nenhum membro cadastrado ainda. Clique em “Novo Membro” para começar.</div>
          ) : (
            <>
              <div className="dashboard-grid">
                <aside className="card profile-card">
                  <div className="poster">
                    <div className="status-pill">{selectedMember.status || 'Ativo'}</div>
                    {selectedMember.face_photo_url ? <img src={selectedMember.face_photo_url} alt="Foto do membro" /> : <div className="placeholder-face">{initials(selectedMember)}</div>}
                    <div className="poster-name">{selectedMember.first_name}<span>{selectedMember.last_name}</span></div>
                    <div className="member-id">ID: {selectedMember.identity_number || selectedMember.id.slice(0, 8)}</div>
                  </div>
                  <div className="meta-list">
                    <div className="meta-row"><span>Cargo</span><strong>{selectedMember.role || '-'}</strong></div>
                    <div className="meta-row"><span>Data de entrada</span><strong>{dateBR(selectedMember.entry_date)}</strong></div>
                    <div className="meta-row"><span>Recrutado por</span><strong>{selectedMember.recruited_by || '-'}</strong></div>
                    <div className="meta-row"><span>Status</span><strong className="green">{selectedMember.status || 'Ativo'}</strong></div>
                    <div className="meta-row"><span>Confiança</span><strong className="green">{selectedMember.trust_level || '-'}</strong></div>
                  </div>
                </aside>

                <section className="card">
                  <div className="tabs">
                    {[
                      ['informacoes', '▤ Informações'],
                      ['documentos', '▣ Documentos'],
                      ['veiculos', '▰ Veículos'],
                      ['historico', '↶ Histórico'],
                      ['observacoes', '☰ Observações']
                    ].map(([key, label]) => <button key={key} onClick={() => setActiveTab(key)} className={`tab ${activeTab === key ? 'active' : ''}`}>{label}</button>)}
                  </div>

                  <div className="section-grid">
                    <MediaTile title="Rosto" image={selectedMember.face_photo_url} fallback={initials(selectedMember)} />
                    <MediaTile title="Corpo inteiro" image={selectedMember.full_body_photo_url} fallback="👤" />
                    <div className="media-tile"><label>Identidade</label><div className="media-body">{selectedMember.id_front_url ? <img src={selectedMember.id_front_url} alt="Documento" /> : <div className="id-card"><h3>SAN ANDREAS</h3><div>NOME</div><strong>{selectedMember.first_name} {selectedMember.last_name}</strong><div className="id-line" /><div className="id-line" /><small>ID {selectedMember.identity_number || '-'}</small></div>}</div></div>
                    <div className="media-tile"><label>Digital</label><div className="media-body"><div><div className="fingerprint">☝</div><small>{selectedMember.fingerprint_code || 'SEM REGISTRO'}</small></div></div></div>
                    <div className="media-tile"><label>Registro Criminal</label><div className="media-body"><div className="clear-card">✓<br />NADA CONSTA<br /><small>Situação: {selectedMember.criminal_status || 'Limpa'}</small></div></div></div>
                  </div>

                  <div className="lower-grid">
                    <div className="card small-card">
                      <h3 className="card-title">Dados pessoais</h3>
                      <div className="card-pad">
                        <DataRow label="Nome" value={selectedMember.first_name} />
                        <DataRow label="Sobrenome" value={selectedMember.last_name} />
                        <DataRow label="Apelido" value={selectedMember.nickname || '-'} />
                        <DataRow label="Nascimento" value={dateBR(selectedMember.birth_date)} />
                        <DataRow label="Nacionalidade" value={selectedMember.nationality || '-'} />
                        <DataRow label="Telefone" value={selectedMember.phone || '-'} />
                        <DataRow label="Identidade" value={selectedMember.identity_number || '-'} />
                        <DataRow label="Endereço" value={selectedMember.address || '-'} />
                        <DataRow label="Cidade" value={selectedMember.city || '-'} />
                      </div>
                    </div>

                    <div className="card small-card">
                      <h3 className="card-title">Veículos</h3>
                      <div className="card-pad">
                        {selectedVehicles.length ? selectedVehicles.map((vehicle) => (
                          <div className="vehicle-row" key={vehicle.id}>
                            <div className="car-img">🏎️</div>
                            <div><div className="vehicle-name">{vehicle.model}</div><div className="vehicle-small">Placa {vehicle.plate || '-'}</div></div>
                            <div><div className="vehicle-small">Cor</div><div className="vehicle-name">{vehicle.color || '-'}</div></div>
                          </div>
                        )) : <div className="empty">Nenhum veículo cadastrado.</div>}
                      </div>
                    </div>

                    <div className="stack">
                      <div className="card small-card">
                        <h3 className="card-title">Equipamentos</h3>
                        <div className="card-pad"><ul className="clean"><li>1x Pistola Glock 17</li><li>2x Carregador Estendido</li><li>1x Colete Balístico</li><li>1x Rádio Comunicador</li></ul></div>
                      </div>
                      <div className="card small-card" style={{ marginTop: 10 }}>
                        <h3 className="card-title">Informações financeiras</h3>
                        <div className="card-pad">
                          <div className="finance-line"><span>Saldo pessoal</span><strong className="green">{money(selectedMember.personal_balance)}</strong></div>
                          <div className="finance-line"><span>Dívidas</span><strong className={selectedMember.debts ? 'red' : 'green'}>{money(selectedMember.debts)}</strong></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              <div className="history-grid">
                <div className="card">
                  <h3 className="card-title">Histórico de atividades</h3>
                  <div className="card-pad">
                    <table>
                      <thead><tr><th>Data/Hora</th><th>Tipo</th><th>Descrição</th><th>Valor</th><th>Responsável</th></tr></thead>
                      <tbody>
                        {selectedActivities.length ? selectedActivities.map((activity) => (
                          <tr key={activity.id}>
                            <td>{dateTimeBR(activity.activity_date)}</td>
                            <td className={activity.type === 'Caixa' ? 'blue' : activity.type === 'Veículo' ? 'yellow' : activity.type === 'Reunião' ? 'purple' : 'green'}>{activity.type}</td>
                            <td>{activity.description}</td>
                            <td>{activity.amount ? money(activity.amount) : '-'}</td>
                            <td>{activity.responsible || '-'}</td>
                          </tr>
                        )) : <tr><td colSpan={5}>Nenhuma atividade cadastrada.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="card">
                  <h3 className="card-title">Observações</h3>
                  <div className="obs">{selectedMember.observations || 'Sem observações cadastradas.'}</div>
                  <div className="meta-list" style={{ margin: '0 18px 18px' }}>
                    <div className="meta-row"><span>Registrado por</span><strong>{selectedMember.recruited_by || '-'}</strong></div>
                    <div className="meta-row"><span>Data</span><strong>{dateTimeBR(selectedMember.created_at || selectedMember.entry_date)}</strong></div>
                  </div>
                </div>
              </div>

              <h2 style={{ marginTop: 24 }}>Todos os membros</h2>
              <div className="member-list">
                {filteredMembers.map((member) => (
                  <button key={member.id} className={`card card-pad member-mini ${member.id === selectedMember.id ? 'active' : ''}`} onClick={() => setSelectedId(member.id)}>
                    <div className="member-mini-top">
                      <div className="member-mini-avatar">{member.face_photo_url ? <img src={member.face_photo_url} alt="" /> : initials(member)}</div>
                      <div><strong>{member.first_name} {member.last_name}</strong><span>{member.role || 'Sem cargo'} • {member.status || 'Ativo'}</span></div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {showModal && <NewMemberModal onClose={() => setShowModal(false)} onSave={handleCreateMember} saving={loading} />}
    </main>
  )
}

function MediaTile({ title, image, fallback }: { title: string; image?: string; fallback: string }) {
  return <div className="media-tile"><label>{title}</label><div className="media-body">{image ? <img src={image} alt={title} /> : <div className="placeholder-face" style={{ width: 84, height: 84, fontSize: 32 }}>{fallback}</div>}</div></div>
}

function DataRow({ label, value }: { label: string; value: string }) {
  return <div className="data-row"><span>{label}</span><strong>{value}</strong></div>
}

function NewMemberModal({ onClose, onSave, saving }: { onClose: () => void; onSave: (formData: any, files: Record<string, File | null>) => Promise<void>; saving: boolean }) {
  const [files, setFiles] = useState<Record<string, File | null>>({
    face_photo_url: null,
    full_body_photo_url: null,
    id_front_url: null,
    id_back_url: null
  })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values = Object.fromEntries(data.entries())
    await onSave(values, files)
  }

  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={submit}>
        <div className="modal-head"><h2>Novo membro</h2><button className="btn btn-dark" type="button" onClick={onClose}>Fechar</button></div>
        <div className="modal-body">
          <div className="form-3">
            <Field name="first_name" label="Nome" required />
            <Field name="last_name" label="Sobrenome" required />
            <Field name="nickname" label="Apelido" />
            <Field name="role" label="Cargo" placeholder="Soldado" />
            <Field name="status" label="Status" defaultValue="Ativo" />
            <Field name="entry_date" label="Data de entrada" type="date" />
            <Field name="phone" label="Telefone" />
            <Field name="identity_number" label="Nº de identidade" />
            <Field name="birth_date" label="Nascimento" type="date" />
            <Field name="nationality" label="Nacionalidade" defaultValue="Brasileiro" />
            <Field name="recruited_by" label="Recrutado por" />
            <Field name="trust_level" label="Confiança" placeholder="Alto / Médio / Baixo" />
            <Field name="address" label="Endereço" />
            <Field name="city" label="Cidade" defaultValue="Los Santos" />
            <Field name="fingerprint_code" label="Código da digital" />
            <Field name="personal_balance" label="Saldo pessoal" type="number" defaultValue="0" />
            <Field name="debts" label="Dívidas" type="number" defaultValue="0" />
            <Field name="criminal_status" label="Registro criminal" defaultValue="Limpa" />
            <Field name="vehicle_model" label="Veículo inicial" placeholder="Sultan RS" />
            <Field name="vehicle_plate" label="Placa" placeholder="MAF-0001" />
            <Field name="vehicle_color" label="Cor" />
          </div>

          <div className="form-2" style={{ marginTop: 14 }}>
            <FileField label="Foto de rosto" onChange={(file) => setFiles((old) => ({ ...old, face_photo_url: file }))} />
            <FileField label="Foto corpo inteiro" onChange={(file) => setFiles((old) => ({ ...old, full_body_photo_url: file }))} />
            <FileField label="Identidade frente" onChange={(file) => setFiles((old) => ({ ...old, id_front_url: file }))} />
            <FileField label="Identidade verso" onChange={(file) => setFiles((old) => ({ ...old, id_back_url: file }))} />
          </div>

          <div className="field full" style={{ marginTop: 14 }}>
            <label>Observações</label>
            <textarea className="textarea" name="observations" placeholder="Observações sobre o membro" />
          </div>

          <div className="modal-actions">
            <button className="btn btn-dark" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-red" type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar membro'}</button>
          </div>
        </div>
      </form>
    </div>
  )
}

function Field({ label, name, type = 'text', required = false, placeholder = '', defaultValue = '' }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; defaultValue?: string }) {
  return <div className="field"><label>{label}</label><input className="input" name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue} /></div>
}

function FileField({ label, onChange }: { label: string; onChange: (file: File | null) => void }) {
  return <div className="field"><label>{label}</label><input className="input" type="file" accept="image/*" onChange={(event) => onChange(event.target.files?.[0] || null)} /></div>
}
