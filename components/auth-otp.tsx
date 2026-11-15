'use client'
import CodeSlots from '@/components/react-bits/CodeSlots'
export function AuthOTP({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return <div className="ns-auth-otp"><CodeSlots length={6} value={value} onChange={onChange} disabled={disabled} ariaLabel="Código de seis dígitos" accentColor="#f5f5f5" inkColor="#f5f5f5" slotColor="#27272a" digitColor="#18181b" dangerColor="#ff3b30" slotSize={44} gap={8} radius={12} bounce={0.2} settle={0.3} rise={8} cascade={20}/></div>
}
