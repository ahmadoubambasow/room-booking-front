
<script setup>
import { computed } from "vue";
import {
    Users,
    UserCheck,
    UserX,
    GraduationCap
} from "lucide-vue-next";

const props = defineProps({
    users: {
        type: Array,
        default: () => []
    }
});

// Calcul des statistiques à partir des utilisateurs chargés.
const totalUsers = computed(() => props.users.length);

const activeUsers = computed(() =>
    props.users.filter(user => user.active === true).length
);

const inactiveUsers = computed(() =>
    props.users.filter(user => user.active === false).length
);

const teachers = computed(() =>
    props.users.filter(user => user.role === "TEACHER").length
);
</script>

<template>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <!-- Nombre total d'utilisateurs -->
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-500">Total utilisateurs</p>
                    <p class="mt-2 text-2xl font-bold text-gray-900">
                        {{ totalUsers }}
                    </p>
                </div>

                <div class="rounded-lg bg-blue-100 p-3 text-blue-600">
                    <Users :size="22" />
                </div>
            </div>
        </div>

        <!-- Comptes actifs -->
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-500">Comptes actifs</p>
                    <p class="mt-2 text-2xl font-bold text-green-600">
                        {{ activeUsers }}
                    </p>
                </div>

                <div class="rounded-lg bg-green-100 p-3 text-green-600">
                    <UserCheck :size="22" />
                </div>
            </div>
        </div>

        <!-- Comptes inactifs -->
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-500">Comptes inactifs</p>
                    <p class="mt-2 text-2xl font-bold text-red-600">
                        {{ inactiveUsers }}
                    </p>
                </div>

                <div class="rounded-lg bg-red-100 p-3 text-red-600">
                    <UserX :size="22" />
                </div>
            </div>
        </div>

        <!-- Enseignants -->
        <div class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-500">Enseignants</p>
                    <p class="mt-2 text-2xl font-bold text-purple-600">
                        {{ teachers }}
                    </p>
                </div>

                <div class="rounded-lg bg-purple-100 p-3 text-purple-600">
                    <GraduationCap :size="22" />
                </div>
            </div>
        </div>

    </div>
</template>
