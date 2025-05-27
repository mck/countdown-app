"use client"

import { useState, useEffect } from "react"
import { SlidingNumber } from '@/components/animate-ui/text/sliding-number'

interface AgendaItem {
  title: string
  date: Date
}

interface AgendaData {
  events: Array<{
    title: string
    datetime: string
  }>
}

export default function CountdownApp() {
  const [nextEvent, setNextEvent] = useState<AgendaItem | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<string>("")
  const [loading, setLoading] = useState(true)

  const parseAgenda = (agendaData: AgendaData): AgendaItem[] => {
    const events: AgendaItem[] = []

    agendaData.events.forEach((event) => {
      console.log("Processing event:", event)
      const eventDate = new Date(event.datetime)
      console.log("Parsed event date:", eventDate)

      events.push({
        title: event.title,
        date: eventDate,
      })
    })

    return events.sort((a, b) => a.date.getTime() - b.date.getTime())
  }

  const findNextEvent = (events: AgendaItem[]): AgendaItem | null => {
    const now = new Date()
    return events.find((event) => event.date > now) || null
  }

  const formatTimeRemaining = (targetDate: Date): string => {
    const now = new Date()
    const diff = targetDate.getTime() - now.getTime()

    if (diff <= 0) return "00:00:00"

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  }

  const loadAgenda = async () => {
    try {
      const response = await fetch("/agenda.json")
      const agendaData: AgendaData = await response.json()
      console.log("Loaded agenda data:", agendaData)

      const events = parseAgenda(agendaData)
      console.log("Parsed events:", events)
      const next = findNextEvent(events)
      console.log("Next event:", next)
      setNextEvent(next)
      setLoading(false)
    } catch (error) {
      console.error("Error loading agenda:", error)
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAgenda()
  }, [])

  useEffect(() => {
    if (!nextEvent) return

    const updateCountdown = () => {
      const remaining = formatTimeRemaining(nextEvent.date)
      setTimeRemaining(remaining)

      // If countdown reaches zero, reload agenda to find next event
      if (remaining === "00:00:00") {
        setTimeout(loadAgenda, 1000)
      }
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [nextEvent])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-2xl font-mono">Loading...</div>
      </div>
    )
  }

  if (!nextEvent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-2xl font-mono">No events</div>
      </div>
    )
  }

  // Parse the time remaining into individual components as numbers
  const timeParts = timeRemaining.split(':')
  const hours = parseInt(timeParts[0] || '0', 10)
  const minutes = parseInt(timeParts[1] || '0', 10)
  const seconds = parseInt(timeParts[2] || '0', 10)

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-white text-6xl md:text-8xl font-mono font-bold tracking-wider flex items-center">
        <SlidingNumber
          number={hours}
          padStart={true}
          className="text-6xl md:text-8xl font-mono font-bold"
        />
        <span className="mx-2">:</span>
        <SlidingNumber
          number={minutes}
          padStart={true}
          className="text-6xl md:text-8xl font-mono font-bold"
        />
        <span className="mx-2">:</span>
        <SlidingNumber
          number={seconds}
          padStart={true}
          className="text-6xl md:text-8xl font-mono font-bold"
        />
      </div>
    </div>
  )
}
