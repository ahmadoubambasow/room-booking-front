
<script setup>
import { reactive, ref } from "vue";
import { UserPlus, Eye, EyeOff } from "lucide-vue-next";

const emit = defineEmits(["submit", "cancel"]);

const loading = ref(false);
const showPassword = ref(false);

const form = reactive({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
});

const errors = reactive({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
});

// Vérifie les champs avant de transmettre les données au parent.
const validateForm = () => {
    Object.keys(errors).forEach(key => {
        errors[key] = "";
    });

    if (!form.firstName.trim()) {
        errors.firstName = "Le prénom est obligatoire.";
    }

    if (!form.lastName.trim()) {
        errors.lastName = "Le nom est obligatoire.";
    }

    if (!form.email.trim()) {
        errors.email = "L'adresse e-mail est obligatoire.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errors.email = "Adresse e-mail invalide.";
    }

    if (!form.password) {
        errors.password = "Le mot de passe est obligatoire.";
    } else if (form.password.length < 8) {
        errors.password = "8 caractères minimum.";
    }

    return !Object.values(errors).some(error => error !== "");
};

const submitForm = () => {
    if (!validateForm()) return;

    emit("submit", {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password
    });
};
</script>

<template>
    <form @submit.prevent="submitForm" class="space-y-5">

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <!-- Prénom -->
            <div>
                <label class="mb-1.5 block text-sm font-medium text-gray-700">
                    Prénom *
                </label>

                <input
                    v-model="form.firstName"
                    type="text"
                    placeholder="Ex : Amadou"
                    autocomplete="given-name"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    :class="{ 'border-red-500': errors.firstName }"
                />

                <p v-if="errors.firstName" class="mt-1 text-xs text-red-600">
                    {{ errors.firstName }}
                </p>
            </div>

            <!-- Nom -->
            <div>
                <label class="mb-1.5 block text-sm font-medium text-gray-700">
                    Nom *
                </label>

                <input
                    v-model="form.lastName"
                    type="text"
                    placeholder="Ex : Diallo"
                    autocomplete="family-name"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    :class="{ 'border-red-500': errors.lastName }"
                />

                <p v-if="errors.lastName" class="mt-1 text-xs text-red-600">
                    {{ errors.lastName }}
                </p>
            </div>

        </div>

        <!-- Adresse e-mail -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700">
                Adresse e-mail *
            </label>

            <input
                v-model="form.email"
                type="email"
                placeholder="exemple@universite.sn"
                autocomplete="email"
                class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                :class="{ 'border-red-500': errors.email }"
            />

            <p v-if="errors.email" class="mt-1 text-xs text-red-600">
                {{ errors.email }}
            </p>
        </div>

        <!-- Mot de passe -->
        <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700">
                Mot de passe *
            </label>

            <div class="relative">
                <input
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="8 caractères minimum"
                    autocomplete="new-password"
                    class="w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    :class="{ 'border-red-500': errors.password }"
                />

                <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                >
                    <EyeOff v-if="showPassword" :size="18" />
                    <Eye v-else :size="18" />
                </button>
            </div>

            <p v-if="errors.password" class="mt-1 text-xs text-red-600">
                {{ errors.password }}
            </p>
        </div>

        <!-- Information sur le rôle -->
        <div class="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            <div class="flex items-center gap-2">
                <UserPlus :size="18" />
                <span class="font-medium">Rôle attribué automatiquement : Enseignant</span>
            </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
                type="button"
                @click="emit('cancel')"
                class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
                Annuler
            </button>

            <button
                type="submit"
                :disabled="loading"
                class="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                Créer l'utilisateur
            </button>
        </div>

    </form>
</template>
