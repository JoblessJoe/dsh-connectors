// Sign-in attempts live outside React so "Add" can start one for a new row.
export const signIns = new Map<string, { url?: string; error?: string; loopback?: boolean }>()
