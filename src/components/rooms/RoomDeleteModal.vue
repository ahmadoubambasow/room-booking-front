
<script setup>
import { computed } from 'vue'
import {
  X,
  AlertTriangle,
  Trash2,
  LoaderCircle,
  DoorOpen,
  MapPin,
  Users
} from 'lucide-vue-next'

const props = defineProps({
  room: {
    type: Object,
    required: true
  },
  deleting: {
    type: Boolean,
    default: false
  },
  errorMessage: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['confirm', 'cancel'])

const roomName = computed(() => props.room?.name || 'Salle')
</script>

<template>
  <div
    class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
    @click.self="!deleting && emit('cancel')"
  >
    <div
      class="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-room-title"
      aria-describedby="delete-room-description"
    >
      <!-- En-tête -->
      <div class="flex items-start justify-between border-b border-gray-100 px-6 py-5">
        <div class="flex items-center gap-3">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
            <Trash2 class="h-5 w-5 text-red-600" />
          </div>

          <div>
            <h2 id="delete-room-title" class="text-lg font-semibold text-gray-900">
              Supprimer la salle
            </h2>
            <p class="mt-0.5 text-sm text-gray-500">
              Confirmation de suppression
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Fermer"
          :disabled="deleting"
          class="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          @click="emit('cancel')"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <!-- Contenu -->
      <div class="space-y-4 px-6 py-5">
        <div class="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle class="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

          <p id="delete-room-description" class="text-sm leading-5 text-amber-800">
            Vous êtes sur le point de supprimer définitivement cette salle.
            Cette opération ne pourra pas être annulée.
          </p>
        </div>

        <!-- Informations de la salle -->
        <div class="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div class="mb-3 flex items-center gap-2">
            <DoorOpen class="h-5 w-5 text-gray-500" />
            <p class="font-semibold text-gray-900">
              {{ roomName }}
            </p>
          </div>

          <div class="space-y-2 text-sm text-gray-600">
            <div class="flex items-center justify-between gap-3">
              <span class="text-gray-500">Code</span>
              <span class="font-medium text-gray-800">
                {{ room.code }}
              </span>
            </div>

            <div class="flex items-center justify-between gap-3">
              <span class="flex items-center gap-2 text-gray-500">
                <MapPin class="h-4 w-4" />
                Localisation
              </span>
              <span class="text-right font-medium text-gray-800">
                {{ room.location }}
              </span>
            </div>

            <div class="flex items-center justify-between gap-3">
              <span class="flex items-center gap-2 text-gray-500">
                <Users class="h-4 w-4" />
                Capacité
              </span>
              <span class="font-medium text-gray-800">
                {{ room.capacity }} places
              </span>
            </div>
          </div>
        </div>

        <!-- Erreur renvoyée par le backend -->
        <div
          v-if="errorMessage"
          class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {{ errorMessage }}
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          :disabled="deleting"
          class="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          @click="emit('cancel')"
        >
          Annuler
        </button>

        <button
          type="button"
          :disabled="deleting"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          @click="emit('confirm')"
        >
          <LoaderCircle v-if="deleting" class="h-4 w-4 animate-spin" />
          <Trash2 v-else class="h-4 w-4" />

          {{ deleting ? 'Suppression...' : 'Confirmer la suppression' }}
        </button>
      </div>
    </div>
  </div>
</template>
