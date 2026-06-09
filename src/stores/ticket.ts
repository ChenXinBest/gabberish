import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  submitTicket,
} from '@/api/ticket'
import type {
  Ticket,
  TicketType,
  TicketStatus,
  CreateTicketRequest,
  UpdateTicketRequest,
} from '@/types/api'

export const useTicketStore = defineStore('ticket', () => {
  const tickets = ref<Ticket[]>([])
  const total = ref(0)
  const offset = ref(0)
  const limit = ref(20)
  const filters = ref<{ type?: TicketType; status?: TicketStatus }>({})
  const currentTicket = ref<Ticket | null>(null)
  const loading = ref(false)

  async function fetchTickets() {
    loading.value = true
    try {
      const res = await getTickets({
        offset: offset.value,
        limit: limit.value,
        ...filters.value,
      })
      tickets.value = res.tickets
      total.value = res.total
    } finally {
      loading.value = false
    }
  }

  async function fetchTicket(id: number) {
    loading.value = true
    try {
      const res = await getTicket(id)
      currentTicket.value = res
    } finally {
      loading.value = false
    }
  }

  async function create(data: CreateTicketRequest) {
    const res = await createTicket(data)
    return res
  }

  async function update(id: number, data: UpdateTicketRequest) {
    const res = await updateTicket(id, data)
    if (currentTicket.value?.id === id) {
      currentTicket.value = res
    }
    return res
  }

  async function remove(id: number) {
    await deleteTicket(id)
    tickets.value = tickets.value.filter((t) => t.id !== id)
  }

  async function submit(id: number) {
    const res = await submitTicket(id)
    if (currentTicket.value?.id === id) {
      currentTicket.value = res.ticket
    }
    return res
  }

  function setFilters(newFilters: { type?: TicketType; status?: TicketStatus }) {
    filters.value = newFilters
    offset.value = 0
  }

  function setPagination(newOffset: number, newLimit: number) {
    offset.value = newOffset
    limit.value = newLimit
  }

  return {
    tickets,
    total,
    offset,
    limit,
    filters,
    currentTicket,
    loading,
    fetchTickets,
    fetchTicket,
    create,
    update,
    remove,
    submit,
    setFilters,
    setPagination,
  }
})
