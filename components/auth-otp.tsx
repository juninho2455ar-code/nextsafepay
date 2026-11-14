'use client'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp'
export function AuthOTP({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return <div className="ns-auth-otp"><InputOTP aria-label="Código de seis dígitos" maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={value} onChange={onChange} disabled={disabled} autoComplete="one-time-code" containerClassName="justify-center gap-2"><InputOTPGroup className="gap-1.5">{[0,1,2].map(i=><InputOTPSlot key={i} index={i}/>)}</InputOTPGroup><InputOTPSeparator/><InputOTPGroup className="gap-1.5">{[3,4,5].map(i=><InputOTPSlot key={i} index={i}/>)}</InputOTPGroup></InputOTP></div>
}
