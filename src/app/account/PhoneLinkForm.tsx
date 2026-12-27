import { useEffect, useRef, useState } from 'react'
import { AuthClient } from '@supabase/supabase-js'
import { verifyPhoneChange } from './phoneVerification'
import { supabase } from '@/lib/supabase'

type Props = {
  actor: string
  savedPhone?: string
  support: string
  link: (phone: string) => Promise<'linked' | 'otp'>
}

const button = 'w-full rounded-2xl bg-brand-700 px-4 py-4 font-bold text-white disabled:opacity-50'
const input = 'h-14 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-lg font-bold focus:ring-4 focus:ring-brand-100'
const mismatch = 'Phiên đăng nhập đã thay đổi. Vui lòng tải lại trang.'

export default function PhoneLinkForm({ actor, savedPhone, support, link }: Props) {
  const [stage, setStage] = useState<'phone' | 'offer' | 'code' | 'finish'>('phone')
  const [raw, setRaw] = useState(savedPhone || '')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const verifier = useRef<InstanceType<typeof AuthClient> | null>(null)
  const [retryAt, setRetryAt] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const phone = raw.replace(/[\s.-]/g, '').replace(/^\+?84/, '0')
  const international = '+84' + phone.slice(1)
  const masked = phone.slice(0, 2) + '•• ••• ' + phone.slice(-3)
  const blocked = attempts >= 5

  useEffect(() => {
    if (!retryAt) return
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))
      setSeconds(left)
      if (!left) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [retryAt])

  async function run(action: 'link' | 'send' | 'verify') {
    if (lock.current || (action === 'send' && Date.now() < retryAt)) return
    if (!/^0[35789]\d{8}$/.test(phone)) return setMessage('Vui lòng nhập số di động Việt Nam hợp lệ.')
    if (action === 'verify' && (blocked || !/^\d{6}$/.test(code))) return
    lock.current = true
    setBusy(true)
    setMessage('')
    try {
      const { data } = await supabase.auth.getSession()
      if (data.session?.user.id !== actor) return setMessage(mismatch)
      if (action === 'send') {
        const { data: sent, error } = await supabase.auth.updateUser({ phone: international })
        if (error) {
          setMessage(error.status === 429 ? 'Bạn đã yêu cầu mã nhiều lần. Vui lòng thử lại sau.' :
            'Chưa gửi được SMS. Vui lòng thử lại sau hoặc liên hệ Car Match.')
          if (error.status !== 429) return
        } else {
          if (sent.user?.id !== actor) return setMessage(mismatch)
          setStage('code')
          setAttempts(0)
          setCode('')
        }
        setRetryAt(Date.now() + 60000)
        setSeconds(60)
        return
      }
      if (action === 'verify') {
        // verifyOtp can replace the active browser session before we can check the returned user.
        // Keep its session in memory only. The server will re-check the original Google session.
        verifier.current ??= new AuthClient({
          url: new URL('/auth/v1', import.meta.env.VITE_SUPABASE_URL).href,
          headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
          storageKey: 'cm-phone-verification',
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        })
        setCode('')
        const { user, error } = await verifyPhoneChange(verifier.current, international, code)
        if (error) {
          const stop = attempts >= 4 || error.status === 429
          setAttempts(stop ? 5 : attempts + 1)
          return setMessage(stop ? 'Đã hết lượt thử. Hãy yêu cầu mã mới sau thời gian chờ.' :
            'Mã chưa đúng hoặc đã hết hạn. Vui lòng kiểm tra lại SMS.')
        }
        verifier.current = null
        if (user?.id !== actor || !user.phone_confirmed_at ||
            user.phone?.replace(/^\+?84/, '0') !== phone) return setMessage(mismatch)
        setStage('finish')
      }
      // The server reads the Auth record again. Never send OTPs to the CRM.
      const result = await link(phone)
      if (result === 'otp') {
        if (action === 'verify' || stage === 'finish') return setMessage('Chưa nhận được xác nhận từ hệ thống. Vui lòng kiểm tra lại.')
        setStage('offer')
      }
    } catch (error) {
      setMessage(action === 'link' && error instanceof Error ? error.message :
        'Chưa hoàn tất xác minh. Vui lòng kiểm tra kết nối và thử lại.')
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return (
    <form className="mt-5 space-y-3" onSubmit={event => {
      event.preventDefault()
      void run(stage === 'offer' ? 'send' : stage === 'code' ? 'verify' : 'link')
    }}>
      {stage === 'phone' && !savedPhone ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <label htmlFor="account-phone" className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Số điện thoại của bạn</label>
          <input id="account-phone" type="tel" autoComplete="tel" disabled={busy} value={raw} maxLength={20}
            onChange={e => { setRaw(e.target.value); setMessage('') }} placeholder="09xx xxx xxx" className={input} />
        </div>
      ) : stage === 'offer' || stage === 'code' ? (
        <div className="space-y-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
          <p role="status">{stage === 'code' ? 'Đã gửi mã đến ' : 'Xác minh số '}<b>{masked}</b>{stage === 'offer' && ' bằng SMS để liên kết với tài khoản Google này.'}</p>
          {stage === 'code' && <>
            <label htmlFor="account-otp" className="block font-bold">Mã xác minh 6 chữ số</label>
            <input autoFocus id="account-otp" inputMode="numeric" autoComplete="one-time-code" value={code}
              disabled={busy || blocked} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className={input + ' tracking-widest'} />
            <p>Không chia sẻ mã này với bất kỳ ai, kể cả nhân viên Car Match.</p>
          </>}
        </div>
      ) : null}
      {message && <p role="alert" className="text-sm text-red-700">{message}{' '}
        <a className="underline" target="_blank" rel="noopener noreferrer" href={support}>Hỗ trợ qua Zalo</a></p>}
      <button type="submit" className={button} disabled={busy || !raw.trim() ||
        (stage === 'code' && (code.length !== 6 || blocked)) || (stage === 'offer' && seconds > 0)}>
        {busy ? 'Đang xử lý…' : stage === 'offer' ? (seconds ? 'Gửi mã sau ' + seconds + ' giây' : 'Gửi mã qua SMS') :
          stage === 'code' ? 'Xác nhận mã' : stage === 'finish' ? 'Thử lại liên kết' :
            savedPhone ? 'Kiểm tra số đã liên kết' : 'Tiếp tục với số này'}
      </button>
      {stage === 'code' && <button className="w-full py-2 text-sm font-bold disabled:text-slate-500" type="button"
        disabled={busy || seconds > 0} onClick={() => void run('send')}>
        {seconds ? 'Gửi lại sau ' + seconds + ' giây' : 'Gửi lại mã'}
      </button>}
      {!savedPhone && (stage === 'code' || stage === 'offer') &&
        <button type="button" disabled={busy} className="w-full py-2 text-sm font-bold"
          onClick={() => { setStage('phone'); setCode(''); setMessage('') }}>Nhập lại số điện thoại</button>}
    </form>
  )
}
