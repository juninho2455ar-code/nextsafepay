import { apiGet } from './api'
import { faRocket, faBug, faGem, faShieldAlt, faWrench, faPalette, IconDefinition } from '@fortawesome/free-solid-svg-icons'

export type ChangelogType = 'feature' | 'fix' | 'improvement' | 'security' | 'style'

export interface Changelog {
    version: string
    date: string
    title: string
    description: string
    banner?: string
    type: ChangelogType | 'rocket'
    changes: string[]
}

/** Changelogs são gerenciados no painel admin e lidos da API pública. */
export async function fetchChangelogs(): Promise<Changelog[]> {
    const res = await apiGet<{ success: boolean; data: Changelog[] }>('/v1/public-config/changelogs')
    return res?.data || []
}

export async function fetchChangelog(version: string): Promise<Changelog | null> {
    try {
        const res = await apiGet<{ success: boolean; data: Changelog }>(`/v1/public-config/changelogs/${encodeURIComponent(version)}`)
        return res?.data || null
    } catch {
        return null
    }
}

export const getTypeIcon = (type: ChangelogType | 'rocket'): IconDefinition => {
    switch (type) {
        case 'feature': return faGem
        case 'fix': return faBug
        case 'improvement': return faWrench
        case 'security': return faShieldAlt
        case 'style': return faPalette
        case 'rocket': return faRocket
        default: return faGem
    }
}

export const getTypeColor = (type: ChangelogType | 'rocket'): string => {
    switch (type) {
        case 'feature': return 'text-purple-500 bg-purple-500/10 border-purple-500/20'
        case 'fix': return 'text-red-500 bg-red-500/10 border-red-500/20'
        case 'improvement': return 'text-blue-500 bg-blue-500/10 border-blue-500/20'
        case 'security': return 'text-green-500 bg-green-500/10 border-green-500/20'
        case 'style': return 'text-pink-500 bg-pink-500/10 border-pink-500/20'
        case 'rocket': return 'text-primary bg-primary/10 border-primary/20'
        default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20'
    }
}

export const getTypeLabel = (type: ChangelogType | 'rocket'): string => {
    switch (type) {
        case 'feature': return 'Nova Funcionalidade'
        case 'fix': return 'Correção'
        case 'improvement': return 'Melhoria'
        case 'security': return 'Segurança'
        case 'style': return 'Visual'
        case 'rocket': return 'Lançamento'
        default: return 'Update'
    }
}

export const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
        timeZone: 'UTC',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    })
}
