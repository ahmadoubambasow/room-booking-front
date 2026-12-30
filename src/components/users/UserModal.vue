
<script setup>
import { X } from "lucide-vue-next";

defineProps({
    show: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: "Utilisateur"
    }
});

const emit = defineEmits(["close"]);
</script>

<template>
    <Teleport to="body">
        <div
            v-if="show"
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            @click.self="emit('close')"
        >
            <div class="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl">

                <!-- En-tête -->
                <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <h2 class="text-lg font-semibold text-gray-800">
                        {{ title }}
                    </h2>

                    <button
                        type="button"
                        @click="emit('close')"
                        class="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                        aria-label="Fermer"
                    >
                        <X :size="20" />
                    </button>
                </div>

                <!-- Contenu dynamique -->
                <div class="max-h-[80vh] overflow-y-auto p-6">
                    <slot />
                </div>

            </div>
        </div>
    </Teleport>
</template>
