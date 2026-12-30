
<script setup>
import {
    ChevronLeft,
    ChevronRight
} from "lucide-vue-next";

const props = defineProps({
    page: {
        type: Number,
        default: 0
    },
    totalPages: {
        type: Number,
        default: 0
    },
    totalElements: {
        type: Number,
        default: 0
    },
    size: {
        type: Number,
        default: 10
    },
    first: {
        type: Boolean,
        default: true
    },
    last: {
        type: Boolean,
        default: true
    }
});

const emit = defineEmits([
    "change",
    "update:size"
]);

// Calcule les positions des éléments affichés.
const startItem = () => {
    if (props.totalElements === 0) return 0;
    return props.page * props.size + 1;
};

const endItem = () => {
    return Math.min(
        (props.page + 1) * props.size,
        props.totalElements
    );
};
</script>

<template>
    <div class="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">

        <!-- Informations sur les résultats -->
        <div class="text-sm text-gray-500">
            Affichage de
            <span class="font-semibold text-gray-800">{{ startItem() }}</span>
            à
            <span class="font-semibold text-gray-800">{{ endItem() }}</span>
            sur
            <span class="font-semibold text-gray-800">{{ totalElements }}</span>
            utilisateurs
        </div>

        <div class="flex flex-wrap items-center gap-3">

            <!-- Nombre d'éléments par page -->
            <div class="flex items-center gap-2">
                <label for="user-page-size" class="text-sm text-gray-500">
                    Par page :
                </label>

                <select
                    id="user-page-size"
                    :value="size"
                    @change="emit('update:size', Number($event.target.value))"
                    class="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-blue-500"
                >
                    <option :value="5">5</option>
                    <option :value="10">10</option>
                    <option :value="20">20</option>
                    <option :value="50">50</option>
                </select>
            </div>

            <!-- Navigation -->
            <div class="flex items-center gap-2">

                <button
                    type="button"
                    :disabled="first"
                    @click="emit('change', page - 1)"
                    class="rounded-lg border border-gray-300 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    title="Page précédente"
                >
                    <ChevronLeft :size="18" />
                </button>

                <span class="min-w-24 text-center text-sm text-gray-600">
                    Page
                    <strong>{{ totalPages === 0 ? 0 : page + 1 }}</strong>
                    /
                    <strong>{{ totalPages }}</strong>
                </span>

                <button
                    type="button"
                    :disabled="last || totalPages === 0"
                    @click="emit('change', page + 1)"
                    class="rounded-lg border border-gray-300 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    title="Page suivante"
                >
                    <ChevronRight :size="18" />
                </button>

            </div>
        </div>
    </div>
</template>
