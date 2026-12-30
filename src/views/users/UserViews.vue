
<script setup>
import { ref, computed, onMounted } from "vue";
import {
    Users,
    UserPlus,
    AlertCircle,
    CheckCircle
} from "lucide-vue-next";

import DashboardLayout from "@/layouts/DashboardLayout.vue";
import { useAuthStore } from "@/stores/auth";
import { userService } from "@/services/userService";

import UserStats from "@/components/users/UserStats.vue";
import UserFilters from "@/components/users/UserFilters.vue";
import UserTable from "@/components/users/UserTable.vue";
import UserPagination from "@/components/users/UserPagination.vue";
import UserModal from "@/components/users/UserModal.vue";
import UserForm from "@/components/users/UserForm.vue";

// Store d'authentification : la gestion des utilisateurs est réservée au manager.
const authStore = useAuthStore();

// Données reçues du backend.
const users = ref([]);
const loading = ref(false);
const submitting = ref(false);

// Métadonnées de pagination.
const pagination = ref({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true
});

// Critères de recherche et de filtrage.
const filters = ref({
    search: "",
    role: "",
    status: ""
});

// Gestion de la fenêtre modale.
const showModal = ref(false);
const modalMode = ref("create");
const selectedUser = ref(null);

// Notifications.
const successMessage = ref("");
const errorMessage = ref("");

// Filtrage local des utilisateurs actuellement chargés.
const filteredUsers = computed(() => {
    let result = [...users.value];

    const search = filters.value.search.trim().toLowerCase();

    if (search) {
        result = result.filter(user => {
            const fullName =
                `${user.firstName} ${user.lastName}`.toLowerCase();

            return (
                fullName.includes(search) ||
                user.email?.toLowerCase().includes(search)
            );
        });
    }

    if (filters.value.role) {
        result = result.filter(
            user => user.role === filters.value.role
        );
    }

    if (filters.value.status !== "") {
        const active = filters.value.status === "true";

        result = result.filter(
            user => user.active === active
        );
    }

    return result;
});

// Efface les notifications précédentes.
const clearMessages = () => {
    successMessage.value = "";
    errorMessage.value = "";
};

/**
 * Charge une page d'utilisateurs depuis le backend.
 */
const loadUsers = async () => {
    loading.value = true;
    clearMessages();

    try {
        const response = await userService.getAllUsers({
            page: pagination.value.page,
            size: pagination.value.size,
            sortBy: "id",
            direction: "asc"
        });

        users.value = response.content || [];

        pagination.value = {
            page: response.page ?? 0,
            size: response.size ?? 10,
            totalElements: response.totalElements ?? 0,
            totalPages: response.totalPages ?? 0,
            first: response.first ?? true,
            last: response.last ?? true
        };

    } catch (error) {
        console.error(
            "Erreur lors du chargement des utilisateurs :",
            error
        );

        errorMessage.value =
            error.response?.data?.message ||
            "Impossible de charger les utilisateurs.";

    } finally {
        loading.value = false;
    }
};

/**
 * Change de page.
 */
const changePage = async (page) => {
    if (
        page < 0 ||
        page >= pagination.value.totalPages ||
        page === pagination.value.page
    ) {
        return;
    }

    pagination.value.page = page;
    await loadUsers();
};

/**
 * Modifie le nombre d'utilisateurs affichés par page.
 */
const changePageSize = async (size) => {
    pagination.value.size = size;
    pagination.value.page = 0;

    await loadUsers();
};

/**
 * Réinitialise les filtres.
 */
const resetFilters = () => {
    filters.value = {
        search: "",
        role: "",
        status: ""
    };
};

/**
 * Ouvre la fenêtre de création.
 */
const openCreateModal = () => {
    selectedUser.value = null;
    modalMode.value = "create";
    showModal.value = true;
};

/**
 * Affiche les informations détaillées d'un utilisateur.
 */
const viewUser = async (user) => {
    clearMessages();

    try {
        selectedUser.value = await userService.getUserById(user.id);
        modalMode.value = "view";
        showModal.value = true;

    } catch (error) {
        console.error(
            "Erreur lors de la consultation de l'utilisateur :",
            error
        );

        errorMessage.value =
            error.response?.data?.message ||
            "Impossible de récupérer les informations de cet utilisateur.";
    }
};

/**
 * Ferme la fenêtre modale.
 */
const closeModal = () => {
    showModal.value = false;
    selectedUser.value = null;
};

/**
 * Crée un nouvel utilisateur.
 */
const createUser = async (userData) => {
    submitting.value = true;
    clearMessages();

    try {
        await userService.createUser(userData);

        closeModal();

        successMessage.value =
            "Le compte utilisateur a été créé avec succès.";

        // Après création, on revient à la première page.
        pagination.value.page = 0;
        await loadUsers();

        // Réaffiche le message de succès après le chargement.
        successMessage.value =
            "Le compte utilisateur a été créé avec succès.";

    } catch (error) {
        console.error(
            "Erreur lors de la création de l'utilisateur :",
            error
        );

        errorMessage.value =
            error.response?.data?.message ||
            "Impossible de créer cet utilisateur.";

    } finally {
        submitting.value = false;
    }
};

/**
 * Active un compte utilisateur après confirmation.
 */
const activateUser = async (user) => {
    const confirmed = window.confirm(
        `Voulez-vous vraiment activer le compte de ${user.firstName} ${user.lastName} ?`
    );

    if (!confirmed) return;

    clearMessages();

    try {
        await userService.activateUser(user.id);

        successMessage.value =
            "Le compte utilisateur a été activé avec succès.";

        await loadUsers();

        successMessage.value =
            "Le compte utilisateur a été activé avec succès.";

    } catch (error) {
        console.error(
            "Erreur lors de l'activation du compte :",
            error
        );

        errorMessage.value =
            error.response?.data?.message ||
            "Impossible d'activer ce compte.";
    }
};

/**
 * Désactive un compte utilisateur après confirmation.
 */
const deactivateUser = async (user) => {
    const confirmed = window.confirm(
        `Voulez-vous vraiment désactiver le compte de ${user.firstName} ${user.lastName} ?`
    );

    if (!confirmed) return;

    clearMessages();

    try {
        await userService.deactivateUser(user.id);

        successMessage.value =
            "Le compte utilisateur a été désactivé avec succès.";

        await loadUsers();

        successMessage.value =
            "Le compte utilisateur a été désactivé avec succès.";

    } catch (error) {
        console.error(
            "Erreur lors de la désactivation du compte :",
            error
        );

        errorMessage.value =
            error.response?.data?.message ||
            "Impossible de désactiver ce compte.";
    }
};

onMounted(() => {
    if (authStore.isManager) {
        loadUsers();
    }
});
</script>

<template>
    <DashboardLayout>
        <div class="space-y-6">

            <!-- En-tête de la page -->
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div class="flex items-center gap-2">
                        <Users :size="25" class="text-blue-600" />

                        <h1 class="text-2xl font-bold text-gray-900">
                            Gestion des utilisateurs
                        </h1>
                    </div>

                    <p class="mt-1 text-sm text-gray-500">
                        Consultez et gérez les comptes de la plateforme.
                    </p>
                </div>

                <button
                    v-if="authStore.isManager"
                    type="button"
                    @click="openCreateModal"
                    class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                    <UserPlus :size="18" />
                    Nouvel utilisateur
                </button>
            </div>

            <!-- Accès réservé au gestionnaire -->
            <div
                v-if="!authStore.isManager"
                class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
            >
                Vous n'avez pas les autorisations nécessaires pour accéder
                à la gestion des utilisateurs.
            </div>

            <template v-else>

                <!-- Notifications -->
                <div
                    v-if="successMessage"
                    class="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                >
                    <CheckCircle :size="18" />
                    {{ successMessage }}
                </div>

                <div
                    v-if="errorMessage"
                    class="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    <AlertCircle :size="18" />
                    {{ errorMessage }}
                </div>

                <!-- Statistiques -->
                <UserStats :users="users" />

                <!-- Recherche et filtres -->
                <UserFilters
                    v-model:search="filters.search"
                    v-model:role="filters.role"
                    v-model:status="filters.status"
                    @reset="resetFilters"
                />

                <!-- Tableau -->
                <UserTable
                    :users="filteredUsers"
                    :loading="loading"
                    @view="viewUser"
                    @activate="activateUser"
                    @deactivate="deactivateUser"
                />

                <!-- Pagination -->
                <UserPagination
                    :page="pagination.page"
                    :size="pagination.size"
                    :total-pages="pagination.totalPages"
                    :total-elements="pagination.totalElements"
                    :first="pagination.first"
                    :last="pagination.last"
                    @change="changePage"
                    @update:size="changePageSize"
                />

            </template>

            <!-- Fenêtre de création -->
            <UserModal
                :show="showModal && modalMode === 'create'"
                title="Créer un utilisateur"
                @close="closeModal"
            >
                <UserForm
                    :loading="submitting"
                    @submit="createUser"
                    @cancel="closeModal"
                />
            </UserModal>

            <!-- Fenêtre de consultation -->
            <UserModal
                :show="showModal && modalMode === 'view'"
                title="Détails de l'utilisateur"
                @close="closeModal"
            >
                <div v-if="selectedUser" class="space-y-5">

                    <div class="flex items-center gap-4">
                        <div class="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                            {{ selectedUser.firstName?.charAt(0) }}
                            {{ selectedUser.lastName?.charAt(0) }}
                        </div>

                        <div>
                            <h3 class="text-lg font-semibold text-gray-900">
                                {{ selectedUser.firstName }}
                                {{ selectedUser.lastName }}
                            </h3>

                            <p class="text-sm text-gray-500">
                                Utilisateur n°{{ selectedUser.id }}
                            </p>
                        </div>
                    </div>

                    <div class="divide-y divide-gray-100 rounded-lg border border-gray-200">

                        <div class="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between">
                            <span class="text-sm text-gray-500">Prénom</span>
                            <span class="text-sm font-medium text-gray-800">
                                {{ selectedUser.firstName }}
                            </span>
                        </div>

                        <div class="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between">
                            <span class="text-sm text-gray-500">Nom</span>
                            <span class="text-sm font-medium text-gray-800">
                                {{ selectedUser.lastName }}
                            </span>
                        </div>

                        <div class="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between">
                            <span class="text-sm text-gray-500">Adresse e-mail</span>
                            <span class="break-all text-sm font-medium text-gray-800">
                                {{ selectedUser.email }}
                            </span>
                        </div>

                        <div class="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between">
                            <span class="text-sm text-gray-500">Rôle</span>
                            <span class="text-sm font-medium text-gray-800">
                                {{ selectedUser.role === "MANAGER"
                                    ? "Gestionnaire"
                                    : "Enseignant" }}
                            </span>
                        </div>

                        <div class="flex flex-col gap-1 p-4 sm:flex-row sm:justify-between">
                            <span class="text-sm text-gray-500">Statut du compte</span>

                            <span
                                class="w-fit rounded-full px-3 py-1 text-xs font-medium"
                                :class="selectedUser.active
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-red-100 text-red-700'"
                            >
                                {{ selectedUser.active ? "Actif" : "Inactif" }}
                            </span>
                        </div>

                    </div>

                    <div class="flex justify-end border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            @click="closeModal"
                            class="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200"
                        >
                            Fermer
                        </button>
                    </div>

                </div>
            </UserModal>

        </div>
    </DashboardLayout>
</template>
