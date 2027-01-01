
<template>
  <div
    class="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center"
    role="status"
    aria-live="polite"
  >
    <div
      class="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"
    ></div>

    <p class="mt-4 text-sm font-medium text-slate-600">
      Chargement des statistiques...
    </p>

    <span class="sr-only">Veuillez patienter.</span>
  </div>
</template>
