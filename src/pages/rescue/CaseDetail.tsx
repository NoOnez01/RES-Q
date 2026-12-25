import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, Check, MapPin, Phone, Users, AlertTriangle, Navigation as NavigationIcon, FileDown } from 'lucide-react'
import clsx from 'clsx'
import { AppShell } from '@/components/layout/AppShell'
import { AnimatedBackground } from '@/components/backgrounds/AnimatedBackground'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/StatusBadge'
import { SeverityBadge } from '@/components/SeverityBadge'
import { MapPanel } from '@/components/MapPanel'
import type { MapPin as MapPinT } from '@/components/MapPanel'
import { CaseTimeline } from '@/components/CaseTimeline'
import { ConfirmationModal } from '@/components/ConfirmationModal'
import { PatientInformationCard } from '@/components/PatientInformationCard'
import { CaseMediaGallery } from '@/components/CaseMediaGallery'
import { RelativeContacts } from '@/components/RelativeContacts'
import { SpeechToTextPanel } from '@/components/SpeechToTextPanel'
import { RadioCard } from '@/components/ui/RadioCard'
import { ErrorState } from '@/components/States'
import { Input } from '@/components/ui/Field'
import { VehicleLevelBadge } from '@/components/VehicleLevelBadge'
import { useStore } from '@/lib/store'
import { toast } from '@/lib/toast'
import { formatDateTime } from '@/lib/utils'
import type { CaseStatus } from '@/lib/types'
import { Truck } from 'lucide-react'
import { useT, registerTranslations } from '@/lib/i18n'
import { revealMissingField } from '@/lib/formErrors'
import { HospitalDecisionCard } from '@/components/HospitalRisk'

registerTranslations({
  กรุณาระบุอาการของผู้ป่วยก่อนบันทึก: "Describe the patient's condition before saving",
  'กรุณาระบุจำนวนเจ้าหน้าที่อย่างน้อย 1 คน': 'Enter at least 1 crew member',
  ยังไม่ระบุเบอร์ติดต่อกลับ: 'No callback number provided',
  เดินทาง: 'En route',
  ถึงจุดเกิดเหตุ: 'Arrived at scene',
  บันทึกข้อมูล: 'Record data',
  เลือกโรงพยาบาล: 'Select a hospital',
  นำส่ง: 'Transport',
  เสร็จสิ้น: 'Completed',
  ความคืบหน้าการช่วยเหลือ: 'Case progress',
  ความคืบหน้าการปฏิบัติงาน: 'Response progress',
  'ผู้ป่วย {n} คน': '{n} patient(s)',
  รายละเอียดเหตุ: 'Case details',
  ไม่พบเหตุนี้: 'Case not found',
  เหตุนี้อาจถูกลบหรือไม่มีอยู่ในระบบ: 'This case may have been deleted or does not exist',
  กลับไปหน้าภาพรวม: 'Back to overview',
  รับเหตุแล้ว: 'Case accepted',
  เริ่มเดินทางไปยังจุดเกิดเหตุได้ทันที: 'You can start heading to the scene right away',
  ปฏิเสธการรับผู้ป่วยแล้ว: 'Patient declined',
  ระบบกำลังค้นหาหน่วยกู้ชีพใหม่: 'Now finding a new rescue team',
  เริ่มนำส่งโรงพยาบาล: 'Started transport to hospital',
  กำลังนำทางไปยังโรงพยาบาลที่เลือก: 'Now navigating to the selected hospital',
  'เลือกรถ/ทีมที่รับผิดชอบแล้ว': 'Responding vehicle/crew selected',
  '{unit} · {n} คน': '{unit} · {n} people',
  สร้างใบสรุปเหตุไม่สำเร็จ: 'Failed to generate the case sheet',
  'กรุณาลองใหม่อีกครั้ง (การใช้งานครั้งแรกต้องเชื่อมต่ออินเทอร์เน็ต)': 'Please try again (an internet connection is needed the first time)',
  บันทึกอาการล่าสุดแล้ว: 'Condition update saved',
  ศูนย์สั่งการและโรงพยาบาลจะได้รับข้อมูลนี้ทันที: 'The dispatch center and hospital will see this update right away',
  จุดเกิดเหตุ: 'Incident location',
  รอรายละเอียดเหตุการณ์: 'Awaiting incident details',
  'ติดต่อศูนย์สั่งการ 1669': 'Contact Dispatch Center 1669',
  โทรหาผู้แจ้งเหตุ: 'Call the reporter',
  'ออกใบสรุปเหตุ (PDF)': 'Export case sheet (PDF)',
  รายละเอียดเหตุการณ์: 'Incident details',
  '{n} คน': '{n} people',
  หน่วยกู้ชีพที่รับผิดชอบ: 'Assigned rescue team',
  '{vehicle} · {n} คน': '{vehicle} · {n} people',
  'ทะเบียน {plate}': 'plate {plate}',
  'คนขับ: {name}': 'Driver: {name}',
  'เลือกรถ/ทีมที่รับผิดชอบ': 'Choose the responding vehicle/crew',
  จำนวนเจ้าหน้าที่ที่ออกปฏิบัติงานจริง: 'Actual crew size deployed',
  'ยืนยันการเลือกรถ/ทีม': 'Confirm vehicle/crew selection',
  ยกเลิก: 'Cancel',
  รายงานอาการผู้ป่วย: 'Patient condition update',
  'มีการเปลี่ยนแปลงอาการหรือไม่ (พิมพ์หรือพูด)': 'Any change in condition? (type or speak)',
  บันทึกอาการ: 'Save update',
  โรงพยาบาลที่เลือก: 'Selected hospital',
  ลำดับเหตุการณ์: 'Case timeline',
  รับเหตุ: 'Accept case',
  ปฏิเสธเหตุ: 'Reject case',
  เริ่มนำทางไปยังจุดเกิดเหตุ: 'Start navigating to the scene',
  ถึงจุดเกิดเหตุแล้ว: 'Arrived at the scene',
  บันทึกข้อมูลผู้ป่วย: 'Record patient data',
  'กำลังนำส่ง (ดูเส้นทาง)': 'In transit — view route',
  ส่งมอบผู้ป่วยให้โรงพยาบาลเรียบร้อยแล้ว: 'Patient handed off to the hospital',
  'ปรับปรุงล่าสุด {date}': 'Last updated {date}',
  ยืนยันการรับเหตุ: 'Confirm accepting case',
  'ต้องการรับเหตุหมายเลข {caseNumber} และเริ่มเดินทางไปยังจุดเกิดเหตุหรือไม่': 'Accept case {caseNumber} and start heading to the scene?',
  ยืนยันรับเหตุ: 'Confirm accept',
  ยืนยันการปฏิเสธการรับผู้ป่วย: 'Confirm declining this patient',
  'ต้องการปฏิเสธเหตุหมายเลข {caseNumber} หรือไม่ ระบบจะค้นหาหน่วยกู้ชีพอื่นแทน': 'Reject case {caseNumber}? The system will find another rescue team instead.',
  ยืนยันการปฏิเสธ: 'Confirm rejection',
})

const WORKFLOW_STEPS = ['เดินทาง', 'ถึงจุดเกิดเหตุ', 'บันทึกข้อมูล', 'เลือกโรงพยาบาล', 'นำส่ง', 'เสร็จสิ้น']

function workflowStepIndex(status: CaseStatus, hasHospital: boolean): number {
  switch (status) {
    case 'rescue-assigned':
    case 'rescue-en-route':
      return 0
    case 'rescue-arrived':
      return 2
    case 'assisted':
      return hasHospital ? 4 : 3
    case 'transporting':
      return 4
    case 'hospital-arrived':
    case 'hospital-received':
    case 'completed':
      return 5
    default:
      return 0
  }
}

function WorkflowStepper({ status, hasHospital }: { status: CaseStatus; hasHospital: boolean }) {
  const currentIndex = workflowStepIndex(status, hasHospital)
  const t = useT()
  return (
    <div className="flex items-start" role="list" aria-label={t('ความคืบหน้าการช่วยเหลือ')}>
      {WORKFLOW_STEPS.map((label, i) => {
        const done = i < currentIndex
        const current = i === currentIndex
        return (
          <div key={label} role="listitem" className={clsx('flex items-start', i < WORKFLOW_STEPS.length - 1 ? 'flex-1' : 'shrink-0')}>
            <div className="flex flex-col items-center gap-1">
              <span
                className={clsx(
                  'flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-colors',
                  done && 'border-primary bg-primary text-white',
                  current && !done && 'border-primary bg-surface text-primary animate-pulse-glow',
                  !done && !current && 'border-border bg-surface text-muted/50',
                )}
              >
                {done ? <Check className="size-3" strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={clsx(
                  'hidden max-w-[64px] text-center text-[10px] leading-tight sm:block',
                  current ? 'font-bold text-primary' : done ? 'text-ink' : 'text-muted/60',
                )}
              >
                {t(label)}
              </span>
            </div>
            {i < WORKFLOW_STEPS.length - 1 && (
              <span className={clsx('mt-3 h-0.5 flex-1', done ? 'bg-primary' : 'bg-border')} aria-hidden="true" />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function RescueCaseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const c = useStore((s) => (id ? s.cases[id] : undefined))
  const currentUser = useStore((s) => s.currentUser)
  const rescueTeams = useStore((s) => s.rescueTeams)
  const rescueAcceptCase = useStore((s) => s.rescueAcceptCase)
  const rescueRejectCase = useStore((s) => s.rescueRejectCase)
  const assignVehicle = useStore((s) => s.assignVehicle)
  const startTransport = useStore((s) => s.startTransport)
  const addPatientUpdate = useStore((s) => s.addPatientUpdate)
  const t = useT()

  const [confirmOpen, setConfirmOpen] = useState<'accept' | 'reject' | null>(null)
  const [loading, setLoading] = useState(false)
  const [updateNote, setUpdateNote] = useState('')
  const [updateLoading, setUpdateLoading] = useState(false)
  const [pendingVehicleId, setPendingVehicleId] = useState<string | null>(null)
  const [crewCount, setCrewCount] = useState('')
  // Which form here was just submitted with something missing.
  const [missing, setMissing] = useState<'crew' | 'update' | null>(null)
  const [exportingPdf, setExportingPdf] = useState(false)

  if (!id || !c) {
    return (
      <AppShell variant="dashboard" title={t('รายละเอียดเหตุ')}>
        <ErrorState
          title={t('ไม่พบเหตุนี้')}
          description={t('เหตุนี้อาจถูกลบหรือไม่มีอยู่ในระบบ')}
          onRetry={() => navigate('/rescue/dashboard')}
          retryLabel={t('กลับไปหน้าภาพรวม')}
        />
      </AppShell>
    )
  }

  function handleAccept() {
    setLoading(true)
    setTimeout(() => {
      rescueAcceptCase(c!.id)
      setLoading(false)
      setConfirmOpen(null)
      toast({ title: t('รับเหตุแล้ว'), message: t('เริ่มเดินทางไปยังจุดเกิดเหตุได้ทันที'), tone: 'success' })
    }, 500)
  }

  function handleReject() {
    setLoading(true)
    setTimeout(() => {
      rescueRejectCase(c!.id)
      setLoading(false)
      setConfirmOpen(null)
      toast({ title: t('ปฏิเสธการรับผู้ป่วยแล้ว'), message: t('ระบบกำลังค้นหาหน่วยกู้ชีพใหม่'), tone: 'info' })
      navigate('/rescue/dashboard')
    }, 500)
  }

  function handleStartTransport() {
    startTransport(c!.id)
    toast({ title: t('เริ่มนำส่งโรงพยาบาล'), message: t('กำลังนำทางไปยังโรงพยาบาลที่เลือก'), tone: 'info' })
    navigate(`/navigation/${c!.id}`)
  }

  function handlePickVehicle(vehicleId: string) {
    const vehicle = ownVehicles.find((v) => v.id === vehicleId)
    if (!vehicle) return
    setPendingVehicleId(vehicleId)
    setCrewCount(String(vehicle.members))
  }

  function handleConfirmVehicle() {
    const vehicle = ownVehicles.find((v) => v.id === pendingVehicleId)
    const count = Number(crewCount)
    if (!vehicle || !c) return
    if (!crewCount.trim() || Number.isNaN(count) || count < 1) {
      setMissing('crew')
      revealMissingField()
      return
    }
    assignVehicle(c.id, vehicle, count)
    setPendingVehicleId(null)
    toast({ title: t('เลือกรถ/ทีมที่รับผิดชอบแล้ว'), message: t('{unit} · {n} คน', { unit: vehicle.unitCode, n: count }), tone: 'success' })
  }

  async function handleExportPdf() {
    if (!c) return
    setExportingPdf(true)
    try {
      // jsPDF (~350 kB) loads only when a crew actually exports.
      const { generateCaseSheetPdf } = await import('@/lib/caseSheetPdf')
      await generateCaseSheetPdf(c)
    } catch {
      toast({ title: t('สร้างใบสรุปเหตุไม่สำเร็จ'), message: t('กรุณาลองใหม่อีกครั้ง (การใช้งานครั้งแรกต้องเชื่อมต่ออินเทอร์เน็ต)'), tone: 'error' })
    } finally {
      setExportingPdf(false)
    }
  }

  function handleAddUpdate() {
    if (!updateNote.trim()) {
      setMissing('update')
      revealMissingField()
      return
    }
    setUpdateLoading(true)
    setTimeout(() => {
      addPatientUpdate(c!.id, updateNote.trim())
      setUpdateNote('')
      setUpdateLoading(false)
      toast({ title: t('บันทึกอาการล่าสุดแล้ว'), message: t('ศูนย์สั่งการและโรงพยาบาลจะได้รับข้อมูลนี้ทันที'), tone: 'success' })
    }, 400)
  }

  const ownVehicles = rescueTeams.find((t) => t.id === currentUser?.rescueTeamId)?.vehicles ?? []

  const pins: MapPinT[] = []
  if (c.location) {
    pins.push({ id: 'incident', lat: c.location.lat, lng: c.location.lng, label: t('จุดเกิดเหตุ'), kind: 'incident' })
  }
  if (c.assignedRescueTeam) {
    pins.push({
      id: 'rescue',
      lat: c.assignedRescueTeam.base.lat,
      lng: c.assignedRescueTeam.base.lng,
      label: c.assignedRescueTeam.name,
      kind: 'rescue',
    })
  }

  return (
    <AppShell variant="dashboard" title={t('รายละเอียดเหตุ')}>
      <div className="relative">
        <AnimatedBackground variant="dashboard" />
        <div className="relative z-10 flex flex-col gap-5">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-bold text-primary">{c.caseNumber}</p>
              <p className="mt-1 text-lg font-bold text-ink">{c.incidentDetails?.incidentType ?? t('รอรายละเอียดเหตุการณ์')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {c.assessment && <SeverityBadge severity={c.assessment.severity} />}
              <StatusBadge status={c.status} />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {c.status !== 'completed' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Phone className="size-4" />}
                  onClick={() => navigate(`/contact-1669/${c.id}`)}
                >
                  {t('ติดต่อศูนย์สั่งการ 1669')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Phone className="size-4" />}
                  onClick={() => navigate(`/rescue/call-reporter/${c.id}`)}
                >
                  {t('โทรหาผู้แจ้งเหตุ')}
                </Button>
              </>
            )}
            <Button variant="outline" size="sm" icon={<FileDown className="size-4" />} loading={exportingPdf} onClick={handleExportPdf}>
              {t('ออกใบสรุปเหตุ (PDF)')}
            </Button>
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 text-sm font-bold text-ink">{t('ความคืบหน้าการปฏิบัติงาน')}</h3>
          <WorkflowStepper status={c.status} hasHospital={!!c.selectedHospital} />
        </Card>

        {c.incidentDetails && (
          <Card className="space-y-3">
            <h3 className="font-bold text-ink">{t('รายละเอียดเหตุการณ์')}</h3>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-ink">{c.location?.address ?? c.incidentDetails.location}</span>
              </div>
              <div className="flex items-start gap-2">
                <Users className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-ink">{t('ผู้ป่วย {n} คน', { n: c.incidentDetails.patientCount })}</span>
              </div>
              {c.assessment && (
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-ink">{c.assessment.injuryDescription}</span>
                </div>
              )}
              <div className="flex items-start gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-ink">{c.incidentDetails.callbackPhone || t('ยังไม่ระบุเบอร์ติดต่อกลับ')}</span>
              </div>
            </div>
            {c.incidentDetails.notes && (
              <p className="border-t border-border pt-3 text-sm text-muted">{c.incidentDetails.notes}</p>
            )}
          </Card>
        )}

        {c.status !== 'completed' && <CaseMediaGallery photos={c.photos} audioRecordings={c.audioRecordings} />}

        <RelativeContacts caseId={c.id} contacts={c.relativeContacts} />

        {pins.length > 0 && (
          <Card className="!p-0 overflow-hidden">
            <MapPanel pins={pins} height="280px" />
          </Card>
        )}

        {c.assignedRescueTeam && (
          <Card className="space-y-3">
            <h3 className="font-bold text-ink">{t('หน่วยกู้ชีพที่รับผิดชอบ')}</h3>
            <p className="text-sm text-ink">{c.assignedRescueTeam.name}</p>
            <p className="text-xs text-muted">{c.assignedRescueTeam.phone}</p>

            {c.assignedVehicle ? (
              <div className="rounded-xl border border-primary/20 bg-skyblue-pale p-3">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Truck className="size-4 text-primary" /> {c.assignedVehicle.unitCode}
                  <VehicleLevelBadge level={c.assignedVehicle.level} />
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {t('{vehicle} · {n} คน', { vehicle: c.assignedVehicle.vehicle, n: c.assignedVehicleCrewCount ?? c.assignedVehicle.members })}
                  {c.assignedVehicle.plateNumber && ` · ${t('ทะเบียน {plate}', { plate: c.assignedVehicle.plateNumber })}`}
                </p>
                {c.assignedVehicle.driverName && (
                  <p className="mt-0.5 text-xs text-muted">{t('คนขับ: {name}', { name: c.assignedVehicle.driverName })}</p>
                )}
              </div>
            ) : (
              c.status !== 'completed' &&
              ownVehicles.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-semibold text-ink">{t('เลือกรถ/ทีมที่รับผิดชอบ')}</p>
                  {ownVehicles.map((v) => (
                    <RadioCard
                      key={v.id}
                      selected={pendingVehicleId === v.id}
                      onClick={() => handlePickVehicle(v.id)}
                      icon={<Truck className="size-5 text-primary" />}
                      title={v.unitCode}
                      description={t('{vehicle} · {n} คน', { vehicle: v.vehicle, n: v.members })}
                      badge={<VehicleLevelBadge level={v.level} />}
                    />
                  ))}
                  {pendingVehicleId && (
                    <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-skyblue-pale p-3">
                      <Input
                        label={t('จำนวนเจ้าหน้าที่ที่ออกปฏิบัติงานจริง')}
                        type="number"
                        min={1}
                        required
                        value={crewCount}
                        onChange={(e) => setCrewCount(e.target.value)}
                        error={missing === 'crew' && !(Number(crewCount) >= 1) ? t('กรุณาระบุจำนวนเจ้าหน้าที่อย่างน้อย 1 คน') : undefined}
                      />
                      <div className="flex gap-2">
                        <Button fullWidth onClick={handleConfirmVehicle}>
                          {t('ยืนยันการเลือกรถ/ทีม')}
                        </Button>
                        <Button variant="outline" onClick={() => setPendingVehicleId(null)}>
                          {t('ยกเลิก')}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </Card>
        )}

        {c.patientInfo && (
          <>
            <PatientInformationCard patient={c.patientInfo} updates={c.patientUpdates} />
            {c.status !== 'completed' && (
              <Card className="space-y-3">
                <h3 className="font-bold text-ink">{t('รายงานอาการผู้ป่วย')}</h3>
                <SpeechToTextPanel
                  value={updateNote}
                  onChange={setUpdateNote}
                  label={t('มีการเปลี่ยนแปลงอาการหรือไม่ (พิมพ์หรือพูด)')}
                  error={missing === 'update' && !updateNote.trim() ? t('กรุณาระบุอาการของผู้ป่วยก่อนบันทึก') : undefined}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  loading={updateLoading}
                  onClick={handleAddUpdate}
                >
                  {t('บันทึกอาการ')}
                </Button>
              </Card>
            )}
          </>
        )}

        {c.selectedHospital && (
          <HospitalDecisionCard
            decision={c.hospitalDecision}
            hospitalName={c.selectedHospital.name}
            address={c.selectedHospital.location.address}
          />
        )}

        <Card>
          <h3 className="mb-3 font-bold text-ink">{t('ลำดับเหตุการณ์')}</h3>
          <CaseTimeline timeline={c.timeline} currentStatus={c.status} />
        </Card>

        <Card className="sticky bottom-4 space-y-3">
          {c.status === 'rescue-assigned' && (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button variant="primary" size="lg" fullWidth onClick={() => setConfirmOpen('accept')}>
                {t('รับเหตุ')}
              </Button>
              <Button variant="outline" fullWidth onClick={() => setConfirmOpen('reject')}>
                {t('ปฏิเสธเหตุ')}
              </Button>
            </div>
          )}

          {c.status === 'rescue-en-route' && (
            <Button variant="primary" fullWidth size="lg" icon={<NavigationIcon className="size-5" />} onClick={() => navigate(`/navigation/${c.id}`)}>
              {t('เริ่มนำทางไปยังจุดเกิดเหตุ')}
            </Button>
          )}

          {c.status === 'rescue-arrived' && (
            <div className="space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-success">
                <CheckCircle2 className="size-5" />
                <p className="font-semibold">{t('ถึงจุดเกิดเหตุแล้ว')}</p>
              </div>
              <Button variant="primary" fullWidth size="lg" onClick={() => navigate(`/rescue/patient-record/${c.id}`)}>
                {t('บันทึกข้อมูลผู้ป่วย')}
              </Button>
            </div>
          )}

          {c.status === 'assisted' && !c.selectedHospital && (
            <Button variant="primary" fullWidth size="lg" onClick={() => navigate(`/hospital-selection?caseId=${c.id}`)}>
              {t('เลือกโรงพยาบาล')}
            </Button>
          )}

          {c.status === 'assisted' && c.selectedHospital && (
            <Button variant="primary" fullWidth size="lg" icon={<NavigationIcon className="size-5" />} onClick={handleStartTransport}>
              {t('เริ่มนำส่งโรงพยาบาล')}
            </Button>
          )}

          {c.status === 'transporting' && (
            <Button variant="primary" fullWidth size="lg" icon={<NavigationIcon className="size-5" />} onClick={() => navigate(`/navigation/${c.id}`)}>
              {t('กำลังนำส่ง (ดูเส้นทาง)')}
            </Button>
          )}

          {(c.status === 'hospital-arrived' || c.status === 'hospital-received' || c.status === 'completed') && (
            <div className="flex items-center justify-center gap-2 py-2 text-center text-success">
              <CheckCircle2 className="size-5" />
              <p className="font-semibold">{t('ส่งมอบผู้ป่วยให้โรงพยาบาลเรียบร้อยแล้ว')}</p>
            </div>
          )}

          <p className="text-center text-xs text-muted">{t('ปรับปรุงล่าสุด {date}', { date: formatDateTime(c.updatedAt) })}</p>
        </Card>
        </div>
      </div>

      <ConfirmationModal
        open={confirmOpen === 'accept'}
        title={t('ยืนยันการรับเหตุ')}
        message={t('ต้องการรับเหตุหมายเลข {caseNumber} และเริ่มเดินทางไปยังจุดเกิดเหตุหรือไม่', { caseNumber: c.caseNumber })}
        confirmLabel={t('ยืนยันรับเหตุ')}
        onConfirm={handleAccept}
        onCancel={() => setConfirmOpen(null)}
        confirmLoading={loading}
      />
      <ConfirmationModal
        open={confirmOpen === 'reject'}
        title={t('ยืนยันการปฏิเสธการรับผู้ป่วย')}
        message={t('ต้องการปฏิเสธเหตุหมายเลข {caseNumber} หรือไม่ ระบบจะค้นหาหน่วยกู้ชีพอื่นแทน', { caseNumber: c.caseNumber })}
        confirmLabel={t('ยืนยันการปฏิเสธ')}
        tone="danger"
        onConfirm={handleReject}
        onCancel={() => setConfirmOpen(null)}
        confirmLoading={loading}
      />
    </AppShell>
  )
}
