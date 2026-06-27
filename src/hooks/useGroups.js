import { useState, useEffect } from 'react'

const STORAGE_KEY = 'fb_leadgen_groups'

export function useGroups() {
  const [groups, setGroups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(groups))
  }, [groups])

  const addGroup = (url) => {
    const trimmed = url.trim()
    setGroups((prev) => {
      if (prev.some((g) => g.url === trimmed)) return prev
      return [...prev, { url: trimmed, id: crypto.randomUUID(), addedAt: Date.now() }]
    })
  }

  const addGroups = (urls) => {
    urls.forEach((u) => addGroup(u))
  }

  const removeGroup = (id) => {
    setGroups((prev) => prev.filter((g) => g.id !== id))
  }

  return { groups, addGroup, addGroups, removeGroup }
}
