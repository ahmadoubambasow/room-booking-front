
<script setup>
import {
    Eye,
    UserCheck,
    UserX,
    Users
} from "lucide-vue-next";

defineProps({
    users: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits([
    "view",
    "activate",
    "deactivate"
]);

// Traduit les rôles techniques en libellés lisibles.
const getRoleLabel = (role) => {
    const roles = {
        TEACHER: "Enseignant",
        MANAGER: "Gestionnaire"
    };

    return roles[role] || role;
};
</script>

<template>
    <div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div>
                <h3 class="font-semibold text-gray-800">Liste des utilisateurs</h3>
                <p class="mt-1 text-sm text-gray-500">
                    Gestion des comptes utilisateurs
                </p>
            </div>

            <Users :size="21" class="text-gray-400" />
        </div>

        <div class="overflow-x-auto">

            <table class="w-full min-w-[750px] text-left text-sm">

                <thead class="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                        <th class="px-5 py-4 font-semibold">Utilisateur</th>
                        <th class="px-5 py-4 font-semibold">E-mail</th>
                        <th class="px-5 py-4 font-semibold">Rôle</th>
                        <th class="px-5 py-4 font-semibold">Statut</th>
                        <th class="px-5 py-4 text-right font-semibold">Actions</th>
                    </tr>
                </thead>

                <tbody class="divide-y divide-gray-100">

                    <!-- Chargement -->
                    <tr v-if="loading">
                        <td colspan="5" class="px-5 py-10 text-center text-gray-500">
                            Chargement des utilisateurs...
                        </td>
                    </tr>

                    <!-- Aucun résultat -->
                    <tr v-else-if="users.length === 0">
                        <td colspan="5" class="px-5 py-10 text-center text-gray-500">
                            Aucun utilisateur trouvé.
                        </td>
                    </tr>

                    <!-- Liste des utilisateurs -->
                    <tr
                        v-for="user in users"
                        :key="user.id"
                        class="transition hover:bg-gray-50"
                    >
                        <td class="px-5 py-4">
                            <div class="flex items-center gap-3">
                                <div class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                                    {{ user.firstName?.charAt(0) }}{{ user.lastName?.charAt(0) }}
                                </div>

                                <div>
                                    <p class="font-medium text-gray-800">
                                        {{ user.firstName }} {{ user.lastName }}
                                    </p>
                                    <p class="text-xs text-gray-400">
                                        ID : {{ user.id }}
                                    </p>
                                </div>
                            </div>
                        </td>

                        <td class="px-5 py-4 text-gray-600">
                            {{ user.email }}
                        </td>

                        <td class="px-5 py-4">
                            <span
                                class="rounded-full px-3 py-1 text-xs font-medium"
                                :class="user.role === 'MANAGER'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-blue-100 text-blue-700'"
                            >
                                {{ getRoleLabel(user.role) }}
                            </span>
                        </td>

                        <td class="px-5 py-4">
                            <span
                                class="rounded-full px-3 py-1 text-xs font-medium"
                                :class="user.active
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'"
                            >
                                {{ user.active ? "Actif" : "Inactif" }}
                            </span>
                        </td>

                        <td class="px-5 py-4">
                            <div class="flex items-center justify-end gap-2">

                                <!-- Consulter -->
                                <button
                                    type="button"
                                    @click="emit('view', user)"
                                    title="Consulter"
                                    class="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                >
                                    <Eye :size="17" />
                                </button>

                                <!-- Activer -->
                                <button
                                    v-if="!user.active"
                                    type="button"
                                    @click="emit('activate', user)"
                                    title="Activer le compte"
                                    class="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                                >
                                    <UserCheck :size="17" />
                                </button>

                                <!-- Désactiver -->
                                <button
                                    v-else
                                    type="button"
                                    @click="emit('deactivate', user)"
                                    title="Désactiver le compte"
                                    class="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                                >
                                    <UserX :size="17" />
                                </button>

                            </div>
                        </td>
                    </tr>

                </tbody>
            </table>
        </div>
    </div>
</template>
