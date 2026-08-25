export function calculateWaitingMinutes(arrivalTime, currentTime = new Date()) {
  const arrival = new Date(arrivalTime)
  const diffMs = currentTime - arrival
  return Math.floor(diffMs / 60000)
}

export function formatWaitingTime(minutes) {
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`
}

export function calculateEffectivePriority(originalPriority, waitingMinutes) {
  if (originalPriority === 'Emergency') {
    return 'Emergency'
  }

  if (originalPriority === 'Priority') {
    return waitingMinutes >= 45 ? 'Emergency' : 'Priority'
  }

  if (originalPriority === 'Normal') {
    if (waitingMinutes >= 90) return 'Emergency'
    if (waitingMinutes >= 60) return 'Priority'
    return 'Normal'
  }

  return originalPriority
}

export function calculateQueuePositions(customers, currentTime) {
  const enrichedCustomers = customers.map((customer) => {
    const waitingMinutes = calculateWaitingMinutes(
      customer.arrival_time,
      currentTime
    )
    const effectivePriority = calculateEffectivePriority(
      customer.original_priority,
      waitingMinutes
    )
    const waitingTime = formatWaitingTime(waitingMinutes)

    return {
      ...customer,
      waitingMinutes,
      effectivePriority,
      waitingTime,
    }
  })

  const waitingCustomers = enrichedCustomers.filter(
    (c) => c.status === 'Waiting'
  )

  const sortedQueue = waitingCustomers.sort((a, b) => {
    const priorityOrder = { Emergency: 3, Priority: 2, Normal: 1 }

    const priorityDiff =
      priorityOrder[b.effectivePriority] - priorityOrder[a.effectivePriority]
    if (priorityDiff !== 0) return priorityDiff

    const arrivalDiff =
      new Date(a.arrival_time).getTime() - new Date(b.arrival_time).getTime()
    if (arrivalDiff !== 0) return arrivalDiff

    return a.id - b.id
  })

  const queueWithPositions = sortedQueue.map((customer, index) => ({
    ...customer,
    position: index + 1,
  }))

  const nonWaitingCustomers = enrichedCustomers
    .filter((c) => c.status !== 'Waiting')
    .map((c) => ({ ...c, position: null }))

  return [...queueWithPositions, ...nonWaitingCustomers]
}
