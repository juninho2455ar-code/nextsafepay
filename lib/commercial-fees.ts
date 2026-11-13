'use client'
import { useEffect, useSyncExternalStore } from 'react'
import { apiGet } from '@/lib/api'

export type PixOperation = 'receipt' | 'withdrawal'
export type FeePart = { fixedCents: number; basisPoints: number }
export type CommercialTiers = { above20: Record<PixOperation, FeePart>; below20: Record<PixOperation, FeePart> }
export const DEFAULT_COMMERCIAL_TIERS: CommercialTiers = {
  above20:{receipt:{fixedCents:55,basisPoints:150},withdrawal:{fixedCents:55,basisPoints:100}},
  below20:{receipt:{fixedCents:35,basisPoints:25},withdrawal:{fixedCents:60,basisPoints:25}},
}
let current: CommercialTiers = DEFAULT_COMMERCIAL_TIERS
let loadingPromise: Promise<void> | null = null
let lastLoaded = 0
const subscribers = new Set<()=>void>()
function emit() {for(const notify of subscribers) notify()}
function subscribe(callback:()=>void){subscribers.add(callback);return ()=>{subscribers.delete(callback)}}
function getSnapshot(){return current}
function getServerSnapshot(){return DEFAULT_COMMERCIAL_TIERS}
function validate(tiers:any): tiers is CommercialTiers {
 return !!tiers && ['above20','below20'].every(tier=>['receipt','withdrawal'].every(op =>
    Number.isSafeInteger(tiers?.[tier]?.[op]?.fixedCents) && tiers[tier][op].fixedCents>=0 &&
    Number.isSafeInteger(tiers?.[tier]?.[op]?.basisPoints) && tiers[tier][op].basisPoints>=0))
}
export async function refreshCommercialFees(force=false){
  if (!force && Date.now()-lastLoaded < 60000) return
  if (loadingPromise) return loadingPromise
  loadingPromise = apiGet<{data:{tiers:CommercialTiers}}>('/v1/public-config/fees')
    .then(response => {if(!validate(response.data?.tiers)) throw Error('Tabela de tarifas inválida');current=response.data.tiers;lastLoaded=Date.now();emit()})
    .finally(()=>{loadingPromise=null})
  return loadingPromise
}
export function useCommercialFeeTiers(): CommercialTiers {
  const tiers=useSyncExternalStore(subscribe,getSnapshot,getServerSnapshot)
  useEffect(()=>{
    refreshCommercialFees().catch(()=>{})
    const onFocus=()=>refreshCommercialFees().catch(()=>{})
    window.addEventListener('focus',onFocus)
    return ()=>window.removeEventListener('focus',onFocus)
  },[])
  return tiers
}
export function getCommercialFeeCents(operation: PixOperation, amountCents: number, tiers:CommercialTiers=current):number|null {
  if (!Number.isSafeInteger(amountCents) || amountCents<=0 || amountCents===2000) return null
  const part=tiers[amountCents>2000?'above20':'below20'][operation]
  return part.fixedCents + Math.floor((amountCents*part.basisPoints+5000)/10000)
}
export function getCommercialFeeLabel(operation: PixOperation, amountCents:number, tiers:CommercialTiers=current):string {
  if (amountCents===2000) return 'Taxa não definida para R$ 20,00'
  const part=tiers[amountCents>2000?'above20':'below20'][operation]
  const fixed=(part.fixedCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
  const percent=(part.basisPoints/100).toLocaleString('pt-BR',{maximumFractionDigits:2})
  return `${fixed} + ${percent}%`
}
