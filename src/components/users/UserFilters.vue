
<script setup>
import { Search, Filter, RotateCcw } from "lucide-vue-next";

defineProps({
    search: {
        type: String,
        default: ""
    },
    role: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        default: ""
    }
});

const emit = defineEmits([
    "update:search",
    "update:role",
    "update:status",
    "reset"
]);
</script>

<template>
    <div class="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

        <div class="mb-4 flex items-center gap-2">
            <Filter :size="18" class="text-gray-500" />
            <h3 class="font-semibold text-gray-800">Filtres utilisateurs</h3>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

            <!-- Recherche par nom ou e-mail -->
            <div class="relative xl:col-span-2">
                <Search
                    :size="18"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    :value="search"
                    @input="emit('update:search', $event.target.value)"
                    type="text"
                    placeholder="Rechercher par nom ou e-mail..."
                    class="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
            </div>

            <!-- Filtre par rôle -->
            <select
                :value="role"
                @change="emit('update:role', $event.target.value)"
                class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
                <option value="">Tous les rôles</option>
                <option value="TEACHER">Enseignant</option>
                <option value="MANAGER">Gestionnaire</option>
            </select>

            <!-- Filtre par statut -->
            <select
                :value="status"
                @change="emit('update:status', $event.target.value)"
                class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
                <option value="">Tous les statuts</option>
                <option value="true">Actif</option>
                <option value="false">Inactif</option>
            </select>

        </div>

        <div class="mt-4 flex justify-end">
            <button
                type="button"
                @click="emit('reset')"
                class="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
                <RotateCcw :size="15" />
                Réinitialiser
            </button>
        </div>

    </div>
</template>
