<template>
   <div class="flex flex-col lg:flex-row min-h-screen bg-surface font-sans overflow-hidden">
      <!-- Left Side: Form Content -->
      <div class="flex-1 h-screen overflow-y-auto relative custom-scrollbar">
         <!-- Sticky Header Stepper -->
         <div class="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-border-subtle px-4 md:px-8 py-4 mb-8">
            <div class="max-w-5xl mx-auto">
               <div class="flex items-center justify-between mb-4">
                  <button @click="currentStep > 1 ? currentStep-- : router.back()" class="group flex items-center gap-3 text-ink-muted hover:text-ink transition-all font-bold text-xs uppercase tracking-widest">
                     <div class="w-8 h-8 rounded-full border border-border-subtle bg-white flex items-center justify-center group-hover:border-cobalt group-hover:text-cobalt transition-all shadow-xs">
                        <i class="fa-solid fa-chevron-left text-[10px]"></i>
                     </div>
                     <span class="hidden sm:inline">{{ currentStep > 1 ? 'Langkah ' + (currentStep - 1) : 'Batal' }}</span>
                  </button>

                  <div class="hidden sm:flex shrink-0">
                     <BrandLogo variant="light" size="sm" />
                  </div>

                  <div class="flex flex-col items-end">
                     <div class="flex items-center gap-2 mb-1">
                        <span class="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Progress</span>
                        <span class="text-xs font-black text-cobalt">{{ Math.round((currentStep / 4) * 100) }}%</span>
                     </div>
                     <div class="text-[9px] font-bold text-ink uppercase tracking-widest bg-cobalt/10 px-3 py-1 rounded-full border border-cobalt/10">
                        {{ ['Mempelai', 'Acara', 'Media', 'Ekstra'][currentStep-1] }}
                     </div>
                  </div>
               </div>

               <!-- Slim Progress Line -->
               <div class="relative h-1 w-full bg-slate-200/50 rounded-full overflow-hidden shadow-inner">
                  <div class="absolute inset-y-0 left-0 bg-gradient-to-r from-cobalt/80 to-cobalt-dark transition-all duration-700 ease-out shadow-[0_0_15px_rgba(37,99,235,0.25)]"
                     :style="{ width: (currentStep / 4 * 100) + '%' }">
                     <div class="absolute inset-0 bg-white/20 skew-x-12 animate-pulse"></div>
                  </div>
               </div>
            </div>
         </div>

         <div class="max-w-5xl mx-auto px-4 md:px-8 pb-32">
            <div class="text-center mb-10">
               <h1 class="text-2xl md:text-4xl font-display font-bold text-ink mb-3">
                  {{ ['Data Mempelai', 'Detail Acara', 'Galeri & Media', 'Informasi Tambahan'][currentStep-1] }}
               </h1>
               <p class="text-muted text-sm md:text-lg">
                  {{ [
                     'Isi informasi pasangan agar undangan terlihat personal.',
                     'Tentukan kapan dan di mana momen bahagiamu berlangsung.',
                     'Abadikan momen lewat foto, video, dan musik pilihan.',
                     'Lengkapi fitur pendukung agar tamu merasa nyaman.'
                  ][currentStep-1] }}
               </p>
            </div>

            <div class="bg-white rounded-[2.5rem] shadow-xl shadow-cobalt/5 border border-border-subtle overflow-hidden relative">
               <div class="p-6 md:p-12">

                  <!-- Step 1: Mempelai -->
                  <div v-if="currentStep === 1" class="space-y-12 animate-fade-in">
                     <section class="space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                           <!-- Wanita -->
                           <div class="space-y-6">
                              <h3 class="font-display font-bold text-lg text-cobalt flex items-center gap-2">
                                 <span class="w-8 h-8 rounded-full bg-rose-50 shadow-sm flex items-center justify-center text-sm border border-rose-100 text-rose-500">
                                    <i class="pi pi-heart text-xs" aria-hidden="true"></i>
                                 </span> 
                                 Mempelai Wanita
                              </h3>
                              <div class="space-y-5">
                                 <div data-field="brideName">
                                    <label class="form-label">Nama Lengkap <span class="text-red-500">*</span></label>
                                    <input v-model="formData.brideName" @input="validateField('brideName')" type="text" placeholder="Putri Diana" class="form-input" :class="{ 'border-red-500 bg-red-50/30': validationErrors.brideName }" />
                                    <p v-if="validationErrors.brideName" class="form-error">{{ validationErrors.brideName }}</p>
                                 </div>
                                 <div data-field="brideParents">
                                    <label class="form-label">Nama Orang Tua <span class="text-gray-400 font-normal">(opsional)</span></label>
                                    <input v-model="formData.brideParents" @input="validateField('brideParents')" type="text" placeholder="Bpk. ... & Ibu ..." class="form-input" :class="{ 'border-red-500': validationErrors.brideParents }" />
                                    <p v-if="validationErrors.brideParents" class="form-error">{{ validationErrors.brideParents }}</p>
                                 </div>
                                 <div data-field="bridePhoto">
                                    <label class="form-label">Foto Mempelai Wanita <span class="text-red-500">*</span></label>
                                    <div class="relative group max-w-[200px]">
                                       <input type="file" accept="image/*" @change="handleBridePhotoUpload" class="hidden" id="bridePhoto" />
                                       <label for="bridePhoto" class="flex flex-col items-center justify-center w-full aspect-[3/4] border-2 border-dashed border-gray-200 rounded-3xl cursor-pointer hover:border-cobalt hover:bg-cobalt-dark transition-all overflow-hidden relative bg-surface">
                                          <img v-if="formData.bridePhoto" :src="formData.bridePhoto" class="w-full h-full object-cover" />
                                          <div v-else class="flex flex-col items-center text-gray-400">
                                             <i class="pi pi-camera text-2xl mb-2" aria-hidden="true"></i>
                                             <span class="text-[10px] font-bold uppercase tracking-widest">Pilih Foto</span>
                                          </div>
                                          <div v-if="formData.bridePhoto" class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                             <span class="text-white text-[10px] font-bold uppercase tracking-widest">Ganti</span>
                                          </div>
                                       </label>
                                    </div>
                                    <p v-if="validationErrors.bridePhoto" class="form-error">{{ validationErrors.bridePhoto }}</p>
                                 </div>
                              </div>
                           </div>
                           <!-- Pria -->
                           <div class="space-y-6">
                              <h3 class="font-display font-bold text-lg text-cobalt flex items-center gap-2">
                                 <span class="w-8 h-8 rounded-full bg-blue-50 shadow-sm flex items-center justify-center text-sm border border-blue-100 text-blue-500">
                                    <i class="pi pi-user text-xs" aria-hidden="true"></i>
                                 </span> 
                                 Mempelai Pria
                              </h3>
                              <div class="space-y-5">
                                 <div data-field="groomName">
                                    <label class="form-label">Nama Lengkap <span class="text-red-500">*</span></label>
                                    <input v-model="formData.groomName" @input="validateField('groomName')" type="text" placeholder="Pangeran Charles" class="form-input" :class="{ 'border-red-500 bg-red-50/30': validationErrors.groomName }" />
                                    <p v-if="validationErrors.groomName" class="form-error">{{ validationErrors.groomName }}</p>
                                 </div>
                                 <div data-field="groomParents">
                                    <label class="form-label">Nama Orang Tua <span class="text-gray-400 font-normal">(opsional)</span></label>
                                    <input v-model="formData.groomParents" @input="validateField('groomParents')" type="text" placeholder="Bpk. ... & Ibu ..." class="form-input" :class="{ 'border-red-500': validationErrors.groomParents }" />
                                    <p v-if="validationErrors.groomParents" class="form-error">{{ validationErrors.groomParents }}</p>
                                 </div>
                                 <div data-field="groomPhoto">
                                    <label class="form-label">Foto Mempelai Pria <span class="text-red-500">*</span></label>
                                    <div class="relative group max-w-[200px]">
                                       <input type="file" accept="image/*" @change="handleGroomPhotoUpload" class="hidden" id="groomPhoto" />
                                       <label for="groomPhoto" class="flex flex-col items-center justify-center w-full aspect-[3/4] border-2 border-dashed border-gray-200 rounded-3xl cursor-pointer hover:border-cobalt hover:bg-cobalt-dark transition-all overflow-hidden relative bg-surface">
                                          <img v-if="formData.groomPhoto" :src="formData.groomPhoto" class="w-full h-full object-cover" />
                                          <div v-else class="flex flex-col items-center text-gray-400">
                                             <i class="pi pi-camera text-2xl mb-2" aria-hidden="true"></i>
                                             <span class="text-[10px] font-bold uppercase tracking-widest">Pilih Foto</span>
                                          </div>
                                          <div v-if="formData.groomPhoto" class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                             <span class="text-white text-[10px] font-bold uppercase tracking-widest">Ganti</span>
                                          </div>
                                       </label>
                                    </div>
                                    <p v-if="validationErrors.groomPhoto" class="form-error">{{ validationErrors.groomPhoto }}</p>
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div data-field="title" class="pt-6 border-t border-gray-50">
                           <label class="form-label">Judul Undangan (Slug) <span class="text-red-500">*</span></label>
                           <div class="flex flex-col sm:flex-row gap-3">
                              <div class="flex-1">
                                 <input v-model="formData.title" @input="validateField('title')" type="text" placeholder="Contoh: The Wedding of Putri & Pangeran" class="form-input font-bold" :class="{ 'border-red-500': validationErrors.title }" />
                                 <p v-if="validationErrors.title" class="form-error">{{ validationErrors.title }}</p>
                              </div>
                              <button v-if="suggestedTitle && formData.title !== suggestedTitle" @click="formData.title = suggestedTitle" class="px-4 py-3 bg-cobalt/5 text-cobalt rounded-xl font-bold text-xs hover:bg-cobalt-dark hover:text-white transition-all whitespace-nowrap">Gunakan Saran</button>
                           </div>
                        </div>
                     </section>
                     <!-- Always shown: the quote renders on every invitation, but no template config enables a "quote" section -->
                     <QuoteSection :formData="formData" :defaultQuote="DEFAULT_QUOTE" />
                  </div>

                  <!-- Step 2: Acara -->
                  <div v-if="currentStep === 2" class="space-y-12 animate-fade-in">
                     <section class="space-y-8">
                        <div data-field="isSingleEvent">
                           <label class="form-label mb-4 block">Format Acara <span class="text-red-500">*</span></label>
                           <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <label class="flex items-center gap-4 p-5 border-2 rounded-2xl cursor-pointer hover:bg-white hover:shadow-md transition-all group" :class="formData.isSingleEvent === true ? 'border-cobalt bg-cobalt/5' : 'border-gray-50 bg-surface/50'">
                                 <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all" :class="formData.isSingleEvent === true ? 'border-cobalt bg-cobalt text-white scale-110' : 'border-gray-300 bg-white group-hover:border-cobalt/30'"><i class="fa-solid fa-check text-[10px]" v-if="formData.isSingleEvent === true"></i></div>
                                 <input type="radio" :value="true" v-model="formData.isSingleEvent" class="hidden" />
                                 <div><span class="font-bold block text-ink text-sm">Satu Lokasi</span><span class="text-[10px] text-muted font-medium">Akad & Resepsi digabung</span></div>
                              </label>
                              <label class="flex items-center gap-4 p-5 border-2 rounded-2xl cursor-pointer hover:bg-white hover:shadow-md transition-all group" :class="formData.isSingleEvent === false ? 'border-cobalt bg-cobalt/5' : 'border-gray-50 bg-surface/50'">
                                 <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all" :class="formData.isSingleEvent === false ? 'border-cobalt bg-cobalt text-white scale-110' : 'border-gray-300 bg-white group-hover:border-cobalt/30'"><i class="fa-solid fa-check text-[10px]" v-if="formData.isSingleEvent === false"></i></div>
                                 <input type="radio" :value="false" v-model="formData.isSingleEvent" class="hidden" />
                                 <div><span class="font-bold block text-ink text-sm">Acara Terpisah</span><span class="text-[10px] text-muted font-medium">Akad & Resepsi beda tempat</span></div>
                              </label>
                           </div>
                           <p v-if="validationErrors.isSingleEvent" class="form-error mt-2">{{ validationErrors.isSingleEvent }}</p>
                        </div>

                        <div v-if="formData.isSingleEvent" class="bg-surface/50 p-6 md:p-8 rounded-3xl border border-border-subtle space-y-6 shadow-inner">
                           <div class="grid md:grid-cols-2 gap-6">
                              <div data-field="dateTime"><label class="form-label">Tanggal & Waktu <span class="text-red-500">*</span></label><input v-model="formData.dateTime" type="datetime-local" class="form-input" :class="{ 'border-red-500': validationErrors.dateTime }" /><p v-if="validationErrors.dateTime" class="form-error">{{ validationErrors.dateTime }}</p></div>
                              <div data-field="map"><label class="form-label">Link Google Maps <span class="text-red-500">*</span></label><input v-model="formData.map" @input="validateField('map')" type="text" placeholder="https://maps.app.goo.gl/..." class="form-input" /><p v-if="validationErrors.map" class="form-error">{{ validationErrors.map }}</p></div>
                           </div>
                           <div><label class="form-label">Alamat Lengkap Lokasi</label><textarea v-model="formData.mapDesc" placeholder="Gedung Serbaguna, Jl. Mawar No. 1" class="form-input h-24 resize-none"></textarea></div>
                        </div>

                        <div v-if="formData.isSingleEvent === false" class="grid md:grid-cols-2 gap-8">
                           <div class="bg-white p-6 md:p-8 rounded-3xl border-2 border-gray-50 shadow-sm relative group hover:border-cobalt/20 transition-all">
                              <div class="absolute -top-3 left-6 px-4 py-1 bg-sage text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg">Akad Nikah</div>
                              <div class="space-y-5 mt-4">
                                 <div data-field="akadDateTime"><label class="form-label">Waktu Akad <span class="text-red-500">*</span></label><input v-model="formData.akadDateTime" type="datetime-local" class="form-input" /><p v-if="validationErrors.akadDateTime" class="form-error">{{ validationErrors.akadDateTime }}</p></div>
                                 <div data-field="akadMap"><label class="form-label">Maps Akad <span class="text-red-500">*</span></label><input v-model="formData.akadMap" @input="validateField('akadMap')" type="text" class="form-input" /><p v-if="validationErrors.akadMap" class="form-error">{{ validationErrors.akadMap }}</p></div>
                                 <div><label class="form-label">Lokasi Akad</label><input v-model="formData.akadDesc" type="text" class="form-input" /></div>
                              </div>
                           </div>
                           <div class="bg-white p-6 md:p-8 rounded-3xl border-2 border-gray-50 shadow-sm relative group hover:border-cobalt/20 transition-all">
                              <div class="absolute -top-3 left-6 px-4 py-1 bg-cobalt text-white text-[10px] font-bold uppercase tracking-widest rounded-full shadow-lg">Resepsi</div>
                              <div class="space-y-5 mt-4">
                                 <div data-field="resepsiDateTime"><label class="form-label">Waktu Resepsi <span class="text-red-500">*</span></label><input v-model="formData.resepsiDateTime" type="datetime-local" class="form-input" /><p v-if="validationErrors.resepsiDateTime" class="form-error">{{ validationErrors.resepsiDateTime }}</p></div>
                                 <div data-field="resepsiMap"><label class="form-label">Maps Resepsi <span class="text-red-500">*</span></label><input v-model="formData.resepsiMap" @input="validateField('resepsiMap')" type="text" class="form-input" /><p v-if="validationErrors.resepsiMap" class="form-error">{{ validationErrors.resepsiMap }}</p></div>
                                 <div><label class="form-label">Lokasi Resepsi</label><input v-model="formData.resepsiDesc" type="text" class="form-input" /></div>
                              </div>
                           </div>
                        </div>
                     </section>
                  </div>

                  <!-- Step 3: Media -->
                  <div v-if="currentStep === 3" class="space-y-12 animate-fade-in">
                     <section class="space-y-8">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div data-field="photoCouple">
                              <label class="form-label">Foto Sampul Utama (Hero) <span class="text-red-500">*</span></label>
                              <div class="flex gap-4 items-end">
                                 <label class="w-32 h-32 flex-shrink-0 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-cobalt hover:bg-cobalt-dark bg-surface group">
                                    <input type="file" accept="image/*" @change="handleCouplePhotoUpload" class="hidden" /><i class="fa-solid fa-plus text-gray-300 group-hover:text-cobalt transition-colors"></i>
                                 </label>
                                 <div v-if="formData.photoCouple" class="relative group"><img :src="formData.photoCouple" class="w-32 h-40 object-cover rounded-2xl shadow-xl ring-4 ring-white" /><button @click="formData.photoCouple = ''; formData.photoCoupleFile = null" class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition shadow-lg">×</button></div>
                              </div>
                              <p v-if="validationErrors.photoCouple" class="form-error mt-2">{{ validationErrors.photoCouple }}</p>
                           </div>
                           <div v-if="sections.denah" data-field="denah">
                              <label class="form-label">Denah Lokasi / Ruangan</label>
                              <div class="flex gap-4 items-end">
                                 <label class="w-32 h-32 flex-shrink-0 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-cobalt hover:bg-cobalt-dark bg-surface group">
                                    <input type="file" accept="image/*" @change="handleDenahUpload" class="hidden" /><i class="fa-solid fa-map-location-dot text-gray-300 group-hover:text-cobalt transition-colors"></i>
                                 </label>
                                 <img v-if="formData.denah" :src="formData.denah" class="h-32 w-40 rounded-2xl object-cover shadow-lg ring-4 ring-white" />
                              </div>
                           </div>
                        </div>
                        <div data-field="gallery" class="pt-4">
                           <label class="form-label">Galeri Foto (Maksimal 10)</label>
                           <div class="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3">
                              <label class="aspect-square border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-cobalt hover:bg-cobalt-dark bg-surface transition-all group"><input type="file" accept="image/*" multiple @change="handleGalleryUpload" class="hidden" /><i class="fa-solid fa-plus text-gray-300 group-hover:text-cobalt"></i></label>
                              <div v-for="(img, i) in formData.gallery" :key="i" class="aspect-square relative group"><img :src="img.preview" class="w-full h-full object-cover rounded-2xl shadow-sm border border-white" /><button @click="removeGalleryImage(i)" class="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg text-[10px]">×</button></div>
                           </div>
                        </div>
                     </section>
                     <LoveStorySection v-if="sections['love-story']" :loveStories="formData.loveStories" @add="addLoveStory" @remove="removeLoveStory" @upload="handleLoveStoryUpload" />
                     
                     <section v-if="sections.video" class="space-y-5">
                        <div class="flex items-center gap-4 pb-4 border-b border-gray-50">
                           <div class="w-12 h-12 bg-cobalt/10 rounded-2xl flex items-center justify-center text-cobalt text-2xl">
                              <i class="fa-solid fa-clapperboard"></i>
                           </div>
                           <div>
                              <h2 class="text-xl font-bold text-ink">Video Prewedding</h2>
                              <p class="text-[10px] text-muted uppercase tracking-widest font-bold mt-1">Link YouTube</p>
                           </div>
                        </div>
                        <div>
                           <div class="flex items-center justify-between mb-1.5">
                              <label class="form-label mb-0">URL Video YouTube</label>
                              <span class="text-[11px] text-cobalt font-medium flex items-center gap-1">
                                 <i class="fa-brands fa-youtube"></i> Mendukung Link & Shorts
                              </span>
                           </div>
                           <input
                              v-model="formData.youtubeUrl"
                              type="text"
                              placeholder="Contoh: https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                              class="form-input"
                           />
                           <p class="text-xs text-gray-500 mt-1.5 leading-relaxed">
                              Sematkan video teaser / prewedding yang akan langsung dapat diputar oleh tamu di undangan digitalmu.
                           </p>
                        </div>

                        <!-- Tutorial YouTube Unlisted (Tidak Publik) -->
                        <div class="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-xs space-y-2.5">
                           <div class="flex items-center gap-2 font-bold text-amber-900">
                              <i class="fa-solid fa-circle-question text-amber-600 text-sm"></i>
                              <span>Ingin video hanya bisa ditonton di undangan (Privat)?</span>
                           </div>
                           <p class="text-amber-800 leading-relaxed text-[11px]">
                              Kamu bisa mengatur visibilitas video di YouTube menjadi <strong>"Tidak Publik" (Unlisted)</strong> agar video tidak bisa dicari oleh publik di YouTube, tapi tetap dapat ditonton di undangan:
                           </p>
                           <ol class="list-decimal list-inside space-y-1 text-amber-900/90 text-[11px] leading-relaxed pl-1 font-medium">
                              <li>Buka <strong>YouTube Studio</strong> (studio.youtube.com) atau aplikasi YouTube di HP.</li>
                              <li>Upload video prewedding kamu.</li>
                              <li>Pada tahap <strong>Visibilitas (Visibility)</strong>, pilih opsi <strong>"Tidak Publik" (Unlisted)</strong>.</li>
                              <li>Salin link video tersebut lalu tempel (paste) ke kolom URL di atas.</li>
                           </ol>
                        </div>
                     </section>

                     <!-- Unified Music Section -->
                     <section v-if="sections.music" class="space-y-6">
                        <div class="flex items-center gap-4 pb-4 border-b border-gray-50">
                           <div class="w-12 h-12 bg-cobalt/10 rounded-2xl flex items-center justify-center text-cobalt text-2xl">
                              <i class="fa-solid fa-music"></i>
                           </div>
                           <div>
                              <h2 class="text-xl font-bold text-ink">Musik Latar</h2>
                              <p class="text-[10px] text-muted uppercase tracking-widest font-bold mt-1">Lagu Undangan</p>
                           </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div class="space-y-4">
                              <label class="form-label">Pilih Sumber Musik</label>
                              <select v-model="formData.music" class="form-input font-semibold" @change="formData.musicPreview = ''">
                                 <option value="">Pilih Musik Preset</option>
                                 <option v-for="audio in audioList" :key="audio.id" :value="audio.url">
                                    {{ audio.title }}
                                 </option>
                                 <option value="custom" v-if="isPremiumTemplate">Upload Musik Sendiri (MP3)</option>
                                 <option value="custom" v-else disabled>Upload Musik Sendiri (Premium)</option>
                              </select>

                              <div v-if="formData.music === 'custom' && isPremiumTemplate" class="bg-surface p-6 rounded-3xl border-2 border-dashed border-gray-200 animate-fade-in mt-4">
                                 <div v-if="!formData.musicPreview" class="text-center">
                                    <input type="file" accept="audio/mp3,audio/mpeg" @change="handleMusicUpload" class="hidden" id="musicUpload" />
                                    <label for="musicUpload" class="cursor-pointer flex flex-col items-center">
                                       <div class="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-cobalt text-2xl mb-3">
                                          <i class="fa-solid fa-cloud-arrow-up"></i>
                                       </div>
                                       <p class="text-sm font-bold text-ink mb-1">Upload File MP3</p>
                                       <p class="text-[10px] text-gray-400 uppercase tracking-widest">Maksimal 10MB</p>
                                    </label>
                                 </div>

                                 <div v-else class="space-y-4">
                                    <div class="flex items-center justify-between">
                                       <div class="flex items-center gap-3">
                                          <div class="w-10 h-10 bg-cobalt text-white rounded-xl flex items-center justify-center">
                                             <i class="fa-solid fa-file-audio"></i>
                                          </div>
                                          <div>
                                             <p class="text-xs font-bold text-ink">Musik Terpilih</p>
                                             <p class="text-[10px] text-gray-500 truncate max-w-[200px]">{{ formData.musicFile?.name || 'File Musik' }}</p>
                                          </div>
                                       </div>
                                       <button @click="formData.musicPreview = ''; formData.musicFile = null" class="text-[10px] font-bold text-red-500 uppercase tracking-widest hover:text-red-700">Ganti File</button>
                                    </div>

                                    <AudioTrimmer
                                       :url="formData.musicPreview"
                                       :initialStart="formData.audioStart"
                                       :initialEnd="formData.audioEnd"
                                       @update:trim="({start, end}) => { formData.audioStart = start; formData.audioEnd = end }"
                                    />
                                 </div>
                              </div>

                              <div v-if="formData.music === 'custom' && !isPremiumTemplate" class="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex gap-3 mt-4">
                                 <i class="fa-solid fa-gem text-amber-500 mt-1"></i>
                                 <p class="text-xs text-amber-900 leading-relaxed">
                                    Fitur <strong>Upload Musik Sendiri</strong> hanya tersedia untuk <strong>Template Premium</strong>. Silakan ganti template atau pilih musik yang tersedia.
                                 </p>
                              </div>
                           </div>

                           <div v-if="formData.music && formData.music !== 'custom'" class="flex flex-col justify-center bg-surface/50 p-6 rounded-3xl border border-border-subtle animate-fade-in">
                              <span class="text-[10px] font-bold text-cobalt uppercase tracking-[0.2em] mb-3 block">Pratinjau Suara:</span>
                              <audio :src="formData.music" controls class="h-10 w-full rounded-full shadow-sm"></audio>
                           </div>
                        </div>
                     </section>
                  </div>

                  <!-- Step 4: Ekstra -->
                  <div v-if="currentStep === 4" class="space-y-12 animate-fade-in">
                     <GiftSection :sections="sections" :formData="formData" :foodList="formData.foodList" :giftAddresses="formData.giftAddresses" @add-food="addFood" @remove-food="removeFood" @add-gift="addGiftAddress" @remove-gift="removeGiftAddress" @add-wallet="addWallet" @remove-wallet="removeWallet" @wallet-upload="handleWalletUpload" @add-bank="addBank" @remove-bank="removeBank" @bank-upload="handleBankUpload" />
                     <SocialSection v-if="sections.socialMedia || sections['live-streaming']" :formData="formData" />
                     <section v-if="sections['dress-code'] || sections['extended-family'] || sections.likes" class="space-y-8">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div v-if="sections['dress-code']"><label class="form-label">Dress Code</label><input v-model="formData.dressCode" type="text" placeholder="Contoh: Putih / Batik" class="form-input" /></div>
                        </div>
                        <div v-if="sections['extended-family']"><label class="form-label">Turut Mengundang (Extended Family)</label><textarea v-model="formData.extendedFamilyText" placeholder="Pisahkan nama dengan koma atau baris baru" class="form-input h-24 resize-none"></textarea></div>
                     </section>
                     <section v-if="sections.footer" class="space-y-6">
                        <div><label class="form-label">Teks Penutup</label><textarea v-model="formData.footerText" placeholder="Terima kasih atas doa restu Anda..." class="form-input h-24 resize-none"></textarea></div>
                     </section>
                  </div>

                  <!-- Navigation Buttons -->
                  <div class="mt-12 pt-8 border-t border-gray-50 flex justify-between items-center">
                     <button v-if="currentStep > 1" @click="currentStep--" class="px-8 py-4 rounded-2xl font-bold text-gray-400 hover:text-ink transition-all">
                        <i class="fa-solid fa-arrow-left mr-2"></i> Sebelumnya
                     </button>
                     <div v-else></div>

                     <button v-if="currentStep < 4" @click="nextStep" class="bg-cobalt text-white font-bold py-4 px-12 rounded-2xl hover:bg-ink shadow-xl shadow-cobalt/20 transition-all flex items-center gap-3">
                        Lanjut Ke Step {{ currentStep + 1 }} <i class="fa-solid fa-arrow-right"></i>
                     </button>

                     <button v-else @click="saveAndPreview" :disabled="isUploading" class="bg-cobalt text-white font-bold py-4 px-12 rounded-2xl hover:bg-ink shadow-xl shadow-cobalt/20 transition-all disabled:opacity-50 flex items-center gap-3">
                        <span v-if="isUploading" class="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span>
                        <span>{{ route.params.id ? 'Simpan Perubahan' : 'Lanjut Preview' }}</span>
                        <i v-if="!isUploading" class="fa-solid fa-wand-magic-sparkles"></i>
                     </button>
                  </div>

               </div>
            </div>
         </div>
      </div>

      <!-- Right Side: Desktop Preview -->
      <div class="hidden lg:flex w-[480px] bg-slate-100 border-l border-gray-200 h-screen sticky top-0 flex-col items-center justify-center p-12">
         <div class="relative w-full max-w-[320px] aspect-[9/19] bg-ink rounded-[3.5rem] border-[14px] border-ink shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] overflow-hidden">
            <!-- Notch -->
            <div class="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-ink rounded-b-2xl z-20"></div>
            
            <iframe 
               ref="previewIframe"
               :src="previewUrl"
               class="w-full h-full bg-white"
               frameborder="0"
            ></iframe>

            <!-- Loading Overlay -->
            <Transition name="fade">
               <div v-if="isPreviewLoading" class="absolute inset-0 bg-white flex flex-col items-center justify-center z-10">
                  <div class="w-12 h-12 border-4 border-cobalt/20 border-t-cobalt rounded-full animate-spin mb-4"></div>
                  <p class="text-[10px] font-black text-cobalt uppercase tracking-widest">Sinkronisasi...</p>
               </div>
            </Transition>
         </div>

         <div class="mt-8 text-center">
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-cobalt/10 text-cobalt rounded-full mb-3">
               <span class="relative flex h-2 w-2">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-cobalt opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-cobalt"></span>
               </span>
               <span class="text-[10px] font-black uppercase tracking-widest">Live Preview Mode</span>
            </div>
            <p class="text-xs text-slate-500 max-w-[280px] font-medium leading-relaxed">
               Setiap perubahan yang Anda buat di form kiri akan langsung terlihat di tampilan mobile ini secara real-time.
            </p>
         </div>
      </div>
   </div>

   <!-- Floating Preview Button for Mobile -->
   <button @click="showMobilePreview = true" class="lg:hidden fixed bottom-24 right-6 z-50 w-14 h-14 bg-cobalt text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform">
      <i class="fa-solid fa-eye text-xl"></i>
   </button>

   <!-- Mobile Preview Modal -->
   <Transition name="fade">
      <div v-if="showMobilePreview" class="lg:hidden fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex flex-col">
         <div class="flex items-center justify-between p-6 text-white">
            <div class="flex items-center gap-3">
               <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
               <span class="text-xs font-black uppercase tracking-widest">Live Preview</span>
            </div>
            <button @click="showMobilePreview = false" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20">
               <i class="fa-solid fa-times"></i>
            </button>
         </div>
         
         <div class="flex-1 px-6 pb-6">
            <div class="w-full h-full bg-white rounded-[2.5rem] border-[8px] border-ink overflow-hidden relative">
               <iframe 
                  ref="mobilePreviewIframe"
                  :src="previewUrl"
                  class="w-full h-full"
                  frameborder="0"
               ></iframe>
               
               <Transition name="fade">
                  <div v-if="isPreviewLoading" class="absolute inset-0 bg-white flex flex-col items-center justify-center">
                     <div class="w-12 h-12 border-4 border-cobalt/20 border-t-cobalt rounded-full animate-spin mb-4"></div>
                     <p class="text-[10px] font-black text-cobalt uppercase tracking-widest">Memuat...</p>
                  </div>
               </Transition>
            </div>
         </div>
      </div>
   </Transition>

   <!-- Image Cropper Modal -->
   <ImageCropperModal
      :show="cropper.show"
      :imageSrc="cropper.image"
      :stencilAspectRatio="cropper.aspectRatio"
      @close="cropper.show = false"
      @crop="onCropComplete"
   />

   <!-- Global Upload Progress Modal -->
   <Transition name="modal">
      <div v-if="uploadProgress.show" class="fixed inset-0 z-[110] flex items-center justify-center p-4">
         <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-md"></div>
         <div class="relative w-full max-w-md bg-white rounded-[2.5rem] p-8 text-center shadow-2xl overflow-hidden">
            <!-- Animated Background Pulse -->
            <div class="absolute -top-24 -left-24 w-48 h-48 bg-cobalt/5 rounded-full blur-3xl animate-pulse"></div>
            
            <div class="relative z-10">
               <div class="mb-6 relative inline-block">
                  <svg class="w-24 h-24 transform -rotate-90">
                     <circle cx="48" cy="48" r="40" stroke="currentColor" stroke-width="8" fill="transparent" class="text-gray-100" />
                     <circle cx="48" cy="48" r="40" stroke="currentColor" stroke-width="8" fill="transparent" 
                        :stroke-dasharray="2 * Math.PI * 40"
                        :stroke-dashoffset="2 * Math.PI * 40 * (1 - uploadProgress.percentage / 100)"
                        stroke-linecap="round" class="text-cobalt transition-all duration-500" />
                  </svg>
                  <div class="absolute inset-0 flex items-center justify-center font-black text-ink text-xl">
                     {{ uploadProgress.percentage }}%
                  </div>
               </div>
               
               <h3 class="text-xl font-black text-ink mb-2 uppercase tracking-tight">Menyimpan Momen...</h3>
               <p class="text-sm text-slate-500 font-medium mb-6">{{ uploadProgress.message }}</p>
               
               <div class="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-border-subtle">
                  <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-cobalt shadow-sm">
                     <i class="fa-solid fa-cloud-arrow-up animate-bounce"></i>
                  </div>
                  <div class="text-left flex-1 min-w-0">
                     <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Current File</p>
                     <p class="text-xs font-bold text-ink truncate">{{ uploadProgress.currentFile }}</p>
                  </div>
               </div>
            </div>
         </div>
      </div>
   </Transition>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { uploadFileApi } from '@/api/file'
import { getInvitationById, createInvitation, updateInvitation } from '@/api/invitation'
import { fetchPublicAudio } from '@/api/master'
import { useToast } from "vue-toastification"
import { analytics } from '@/api/analytics'
import QuoteSection from './create-form/components/QuoteSection.vue'
import BrandLogo from '@/components/landing/BrandLogo.vue'
import { resolveQuoteForSave } from './create-form/components/quotePresets'
import AudioTrimmer from '@/components/invitation/AudioTrimmer.vue'
import LoveStorySection from './create-form/components/LoveStorySection.vue'
import GiftSection from './create-form/components/GiftSection.vue'
import SocialSection from './create-form/components/SocialSection.vue'
import ImageCropperModal from './create-form/components/ImageCropperModal.vue'

const toast = useToast()
const route = useRoute()
const router = useRouter()

// Format ISO UTC string from API to local datetime-local input (YYYY-MM-DDTHH:mm)
// Event times are entered and shown as WIB (templates print "WIB"), so anchor them to +07:00
// instead of the editor's browser timezone.
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const formatISOToLocalInput = (isoString) => {
   if (!isoString) return ''
   const d = new Date(isoString)
   if (isNaN(d.getTime())) return ''
   return new Date(d.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 16)
}
const wibInputToISO = (localInput) => {
   if (!localInput) return ''
   const value = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(localInput)
      ? `${localInput.length === 16 ? `${localInput}:00` : localInput}+07:00`
      : localInput
   const d = new Date(value)
   return isNaN(d.getTime()) ? '' : d.toISOString()
}

const isUploading = ref(false)
const currentStep = ref(1)
const selectedTemplateRef = ref(JSON.parse(localStorage.getItem('selectedTemplate') || '{}'))
const audioList = ref([])

// Live Preview States
const showMobilePreview = ref(false)
const isPreviewLoading = ref(true)
const previewIframe = ref(null)
const mobilePreviewIframe = ref(null)

const previewUrl = computed(() => {
   const templateSlug = selectedTemplateRef.value.slug || 'dark-elegant'
   return `/live-preview?mode=live&preview=true&templateId=${templateSlug}&frame=true`
})

const suggestedTitle = computed(() => {
   const groom = (formData.value.groomName || '').split(' ')[0]
   const bride = (formData.value.brideName || '').split(' ')[0]
   return groom && bride ? `${groom} & ${bride}` : ''
})

const DEFAULT_QUOTE = "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir. (QS. Ar-Rum: 21)"




// Cropper States
const cropper = ref({
   show: false,
   image: '',
   aspectRatio: 1,
   targetField: '' // bride, groom, couple
})

const uploadProgress = ref({
   show: false,
   percentage: 0,
   message: '',
   currentFile: ''
})

const isPremiumTemplate = computed(() => {
   return selectedTemplateRef.value.isPremium === true || selectedTemplateRef.value.isPremium === 'true'
})

const formData = ref({
   title: '', brideName: '', groomName: '', bridePhoto: '', bridePhotoFile: null,
   groomPhoto: '', groomPhotoFile: null, photoCouple: '', photoCoupleFile: null,
   gallery: [], isSingleEvent: null, dateTime: '', map: '', mapDesc: '',
   akadDateTime: '', akadMap: '', akadDesc: '', resepsiDateTime: '', resepsiMap: '', resepsiDesc: '',
   music: '', youtubeUrl: '', denah: '', denahFile: null,
   musicFile: null, musicPreview: '', audioStart: 0, audioEnd: 0,
   wishes: 'ya', rsvp: 'ya', encryptedGuest: 'ya',
   brideParents: '', groomParents: '', 
   
   // Expanded fields
   loveStories: [],
   sosmedBride: { instagram: '', tiktok: '', youtube: '', otherSocial: '' },
   sosmedGroom: { instagram: '', tiktok: '', youtube: '', otherSocial: '' },
   liveStreamingLink: '',
   foodList: [],
   giftAddresses: [],
   eWalletLink: [],
   bankAccounts: [],
   dressCode: '',
   extendedFamily: [],
   extendedFamilyText: '',
   healthProtocol: true,
   footerText: '',
   likes: true,
   quoteType: 'default',
   quote: '',
   quoteSource: '',
   religion: ''
})

const sections = ref({})
const validationErrors = ref({})

// Live Preview Sync Logic
const syncDataToPreview = (data) => {
   try {
      const rawPayload = {
         type: 'LIVE_PREVIEW_UPDATE',
         data: {
            title: data.title,
            template_slug: selectedTemplateRef.value.slug || 'dark-elegant',
            brideName: data.brideName || 'Nama Wanita',
            groomName: data.groomName || 'Nama Pria',
            photoCoupleUrl: data.photoCouple || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
            bridePhotoUrl: data.bridePhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
            groomPhotoUrl: data.groomPhoto || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
            parents: {
               brideParents: data.brideParents || 'Bpk. ... & Ibu ...',
               groomParents: data.groomParents || 'Bpk. ... & Ibu ...'
            },
            isSingleEvent: data.isSingleEvent,
            akadLocation: data.isSingleEvent 
               ? { dateTime: wibInputToISO(data.dateTime), mapUrl: data.map, description: data.mapDesc }
               : { dateTime: wibInputToISO(data.akadDateTime), mapUrl: data.akadMap, description: data.akadDesc },
            resepsiLocation: data.isSingleEvent
               ? { dateTime: wibInputToISO(data.dateTime), mapUrl: data.map, description: data.mapDesc }
               : { dateTime: wibInputToISO(data.resepsiDateTime), mapUrl: data.resepsiMap, description: data.resepsiDesc },
            ...resolveQuoteForSave(data),
            loveStory: (data.loveStories || []).map(s => ({ title: s.title, date: s.date, description: s.description, image: s.photo })),
            galleryImages: (data.gallery || []).map(img => img.preview),
            giftDeliveryAddress: [...(data.giftAddresses || [])],
            bankAccounts: (data.bankAccounts || []).map(b => ({ bankName: b.bankName, accountNumber: b.accountNumber, accountName: b.accountName, bankLogo: b.bankLogo })),
            eWalletLink: (data.eWalletLink || []).map(w => ({ wallet_provider: w.wallet_provider, wallet_number: w.wallet_number, wallet_image: w.wallet_image })),
            dressCode: data.dressCode,
            healthProtocol: data.healthProtocol,
            turutMengundang: data.extendedFamilyText,
            footerText: data.footerText,
            liveStreamingLink: data.liveStreamingLink,
            musicChoice: data.music === 'custom' ? data.musicPreview : data.music,
            audioStart: Number(data.audioStart) || 0,
            audioEnd: Number(data.audioEnd) || 0,
            selectedSections: [...Object.keys(sections.value).filter(k => sections.value[k])]
         }
      }
      const sanitizedPayload = JSON.parse(JSON.stringify(rawPayload))
      if (previewIframe.value && previewIframe.value.contentWindow) {
         previewIframe.value.contentWindow.postMessage(sanitizedPayload, '*')
      }
      if (mobilePreviewIframe.value && mobilePreviewIframe.value.contentWindow) {
         mobilePreviewIframe.value.contentWindow.postMessage(sanitizedPayload, '*')
      }
   } catch (err) {}
}

// Draft System Logic
const saveDraft = (data) => {
   if (route.params.id) return
   try {
      const draftData = { formData: { ...data }, sections: { ...sections.value }, timestamp: Date.now() }
      Object.keys(draftData.formData).forEach(key => { if (key.toLowerCase().includes('file')) delete draftData.formData[key] })
      localStorage.setItem('invitation_form_draft', JSON.stringify(draftData))
   } catch (e) {}
}
const clearDraft = () => {
   localStorage.removeItem('invitation_form_draft')
   localStorage.removeItem('nova_draft')
}

watch(formData, (newVal) => {
   syncDataToPreview(newVal)
   saveDraft(newVal)
}, { deep: true })

onMounted(async () => {
   try {
      const res = await fetchPublicAudio()
      audioList.value = Array.isArray(res) ? res : (res?.data || [])
   } catch {
      // ignore
   }

   const stored = localStorage.getItem('selectedSections')
   if (!route.params.id && !stored) {
      router.push('/create')
      return
   }

   if (stored && !route.params.id) {
      const activeSections = JSON.parse(stored)
      sections.value = activeSections.reduce((acc, key) => { acc[key] = true; return acc }, {})
   }

   // Load General Draft
   const generalDraft = localStorage.getItem('invitation_form_draft')
   if (generalDraft && !route.params.id) {
      const draft = JSON.parse(generalDraft)
      const age = (Date.now() - draft.timestamp) / (1000 * 60 * 60)
      if (age < 24) {
         if (confirm("Anda memiliki draf yang belum tersimpan. Lanjutkan mengisi?")) {
            formData.value = { ...formData.value, ...draft.formData }
            if (draft.sections) sections.value = { ...draft.sections }
            toast.success("Draf berhasil dipulihkan!")
         } else { clearDraft() }
      } else { clearDraft() }
   }

   const novaDraft = localStorage.getItem('nova_draft')
   if (novaDraft && !route.params.id) {
      try {
         const draft = JSON.parse(novaDraft)
         if (draft.groomName) formData.value.groomName = draft.groomName
         if (draft.brideName) formData.value.brideName = draft.brideName
         if (draft.groomParents) formData.value.groomParents = draft.groomParents
         if (draft.brideParents) formData.value.brideParents = draft.brideParents
         if (draft.akadDateTime) formData.value.akadDateTime = draft.akadDateTime.substring(0, 16)
         if (draft.akadLocation) formData.value.akadDesc = draft.akadLocation
         if (draft.resepsiDateTime) formData.value.resepsiDateTime = draft.resepsiDateTime.substring(0, 16)
         if (draft.resepsiLocation) formData.value.resepsiDesc = draft.resepsiLocation
         if (draft.akadDateTime && draft.resepsiDateTime) {
            formData.value.isSingleEvent = false
         } else if (draft.akadDateTime) {
            formData.value.isSingleEvent = true
            formData.value.dateTime = draft.akadDateTime.substring(0, 16)
            if (draft.akadLocation) formData.value.mapDesc = draft.akadLocation
         }
         localStorage.removeItem('nova_draft')
         toast.success('Data dari Nova berhasil dimuat! Silakan lengkapi foto dan detail lainnya.')
      } catch {
         // ignore
      }
   }

   if (route.params.id) { handleEditMode(route.params.id) }

   window.addEventListener('message', (event) => {
      if (event.data?.type === 'PREVIEW_READY') {
         isPreviewLoading.value = false
         syncDataToPreview(formData.value) 
      }
   })
})

async function handleEditMode(id) {
   try {
      const res = await getInvitationById(id)
      const data = res.data || res
      mapPayloadToFormData(data)
   } catch (error) {
      console.error("Failed to load invitation", error)
      if (error.response?.status === 403) {
         toast.error("Anda tidak memiliki akses ke undangan ini.")
         router.push('/dashboard')
      } else if (error.response?.status === 404) {
         toast.error("Undangan tidak ditemukan.")
         router.push('/dashboard')
      } else {
         toast.error("Gagal memuat data undangan.")
         router.push('/dashboard')
      }
   }
}

function mapPayloadToFormData(payload) {
   const invitationTemplate = resolveInvitationTemplate(payload)
   if (invitationTemplate.id || invitationTemplate.slug) {
      selectedTemplateRef.value = invitationTemplate
   }

   const selectedSections = Array.isArray(payload.selectedSections)
      ? payload.selectedSections
      : Array.isArray(payload.content?.selectedSections)
         ? payload.content.selectedSections
         : null

   if (selectedSections) {
      sections.value = selectedSections.reduce((acc, key) => {
         acc[key] = true
         return acc
      }, {})

      // Normalize keys for backward compatibility and alignment with admin master list
      const normalizationMap = {
         'digital-envelope': 'gift',
         'loveStory': 'love-story',
         'foodList': 'menu',
         'turut-mengundang': 'extended-family',
         'video-prewedding': 'video',
         'live-stream': 'live-streaming'
      }

      Object.keys(normalizationMap).forEach(oldKey => {
         if (sections.value[oldKey]) {
            sections.value[normalizationMap[oldKey]] = true
         }
      })
   }

   formData.value.title = payload.title || ''
   formData.value.brideName = payload.brideName || ''
   formData.value.bridePhoto = payload.bridePhotoUrl || ''
   formData.value.groomName = payload.groomName || ''
   formData.value.groomPhoto = payload.groomPhotoUrl || ''
   formData.value.photoCouple = payload.photoCoupleUrl || ''
   if (payload.parents) {
      formData.value.brideParents = payload.parents.brideParents || ''
      formData.value.groomParents = payload.parents.groomParents || ''
   } else {
      formData.value.brideParents = payload.brideParents || ''
      formData.value.groomParents = payload.groomParents || ''
   }
   formData.value.isSingleEvent = payload.isSingleEvent
   if (payload.galleryImages && Array.isArray(payload.galleryImages)) {
      formData.value.gallery = payload.galleryImages.map(url => ({ preview: url, file: null }))
   }
   formData.value.quoteType = payload.quoteType || 'default'
   formData.value.quote = payload.quoteText || ''
   formData.value.quoteSource = payload.quoteSource || ''
   formData.value.religion = payload.religion || ''
   const akad = payload.akadLocation || {}
   const resepsi = payload.resepsiLocation || {}
   if (payload.isSingleEvent) {
      formData.value.dateTime = formatISOToLocalInput(akad.dateTime)
      formData.value.map = akad.mapUrl || ''
      formData.value.mapDesc = akad.description || ''
   } else {
      formData.value.akadDateTime = formatISOToLocalInput(akad.dateTime)
      formData.value.akadMap = akad.mapUrl || ''
      formData.value.akadDesc = akad.description || ''
      formData.value.resepsiDateTime = formatISOToLocalInput(resepsi.dateTime)
      formData.value.resepsiMap = resepsi.mapUrl || ''
      formData.value.resepsiDesc = resepsi.description || ''
   }
   if (payload.loveStory && Array.isArray(payload.loveStory)) {
      formData.value.loveStories = payload.loveStory.map(s => ({ title: s.title || '', date: s.date || '', description: s.description || s.content || '', photo: s.image || s.photo || '', photoFile: null, isOpen: false }))
   }
   formData.value.youtubeUrl = payload.videoPrewedding || ''
   formData.value.sosmedBride = { instagram: payload.socialMediaBrides?.instagram || '', tiktok: payload.socialMediaBrides?.tiktok || '', youtube: payload.socialMediaBrides?.youtube || '', otherSocial: payload.socialMediaBrides?.otherSocial || '' }
   formData.value.sosmedGroom = { instagram: payload.socialMediaGroom?.instagram || '', tiktok: payload.socialMediaGroom?.tiktok || '', youtube: payload.socialMediaGroom?.youtube || '', otherSocial: payload.socialMediaGroom?.otherSocial || '' }
   formData.value.liveStreamingLink = payload.liveStreamingLink || payload.liveStreamingUrl || ''
   if (payload.menu?.items) formData.value.foodList = payload.menu.items.map(i => i.name || i)
   formData.value.giftAddresses = Array.isArray(payload.giftDeliveryAddress) ? payload.giftDeliveryAddress : (payload.giftDeliveryAddress ? [payload.giftDeliveryAddress] : [])
   formData.value.eWalletLink = payload.eWalletLink || []
   formData.value.bankAccounts = payload.bankAccounts || []
   formData.value.dressCode = payload.dressCode || ''
   formData.value.healthProtocol = payload.healthProtocol !== false
   if (payload.extendedFamily && Array.isArray(payload.extendedFamily)) {
      formData.value.extendedFamilyText = payload.extendedFamily.join(', ')
   } else if (typeof payload.extendedFamily === 'string') {
      formData.value.extendedFamilyText = payload.extendedFamily
   } else if (payload.turutMengundang) {
      formData.value.extendedFamilyText = payload.turutMengundang
   }
   if (payload.isCustomMusic) {
      formData.value.music = 'custom'
      formData.value.musicPreview = payload.musicChoice
   } else { formData.value.music = payload.musicChoice || '' }
   formData.value.audioStart = Number(payload.audioStart) || 0
   formData.value.audioEnd = Number(payload.audioEnd) || 0
}

function resolveInvitationTemplate(payload) {
   const template = payload.templateDesign || payload.content?.templateDesign || {}
   const content = payload.content || {}
   const templateDesignId = payload.templateDesignId || content.templateDesignId || template.id || selectedTemplateRef.value.id
   const templateName = template.name || payload.templateName || content.templateName || selectedTemplateRef.value.name || ''
   const fallbackSlug = route.params.id ? normalizeTemplateSlug(templateName) : selectedTemplateRef.value.slug
   const slug = template.slug || payload.template_slug || content.template_slug || fallbackSlug || ''

   return {
      ...selectedTemplateRef.value,
      ...template,
      id: templateDesignId,
      slug,
      name: templateName,
      isPremium: template.isPremium ?? payload.is_premium ?? payload.isPremium ?? selectedTemplateRef.value.isPremium,
   }
}

function normalizeTemplateSlug(name) {
   return String(name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function getSelectedTemplateDesignId() {
   return selectedTemplateRef.value.id || selectedTemplateRef.value.templateDesignId || null
}

function validateField(field) {
   let message = ''
   const data = formData.value
   if (field === 'brideName' && !data.brideName?.trim()) message = 'Wajib diisi'
   if (field === 'brideParents' && !data.brideParents?.trim()) message = 'Wajib diisi'
   if (field === 'groomName' && !data.groomName?.trim()) message = 'Wajib diisi'
   if (field === 'groomParents' && !data.groomParents?.trim()) message = 'Wajib diisi'
   if (field === 'title' && !data.title?.trim()) message = 'Wajib diisi'
   validationErrors.value[field] = message
   return !message
}

function validateStep(step) {
   validationErrors.value = {}
   const data = formData.value
   let isValid = true
   if (step === 1) {
      if (!data.brideName?.trim()) { validationErrors.value.brideName = 'Nama mempelai wanita wajib diisi'; isValid = false }
      if (!data.bridePhoto && !data.bridePhotoFile) { validationErrors.value.bridePhoto = 'Foto mempelai wanita wajib diisi'; isValid = false }
      if (!data.groomName?.trim()) { validationErrors.value.groomName = 'Nama mempelai pria wajib diisi'; isValid = false }
      if (!data.groomPhoto && !data.groomPhotoFile) { validationErrors.value.groomPhoto = 'Foto mempelai pria wajib diisi'; isValid = false }
      if (!data.title?.trim()) { validationErrors.value.title = 'Judul undangan wajib diisi'; isValid = false }
   } else if (step === 2) {
      if (data.isSingleEvent === null) { validationErrors.value.isSingleEvent = 'Format acara wajib dipilih'; isValid = false }
      if (data.isSingleEvent === true) {
         if (!data.dateTime) { validationErrors.value.dateTime = 'Waktu acara wajib diisi'; isValid = false }
         if (!data.map) { validationErrors.value.map = 'Link Google Maps wajib diisi'; isValid = false }
      } else if (data.isSingleEvent === false) {
         if (!data.akadDateTime) { validationErrors.value.akadDateTime = 'Waktu akad wajib diisi'; isValid = false }
         if (!data.akadMap) { validationErrors.value.akadMap = 'Link Maps akad wajib diisi'; isValid = false }
         if (!data.resepsiDateTime) { validationErrors.value.resepsiDateTime = 'Waktu resepsi wajib diisi'; isValid = false }
         if (!data.resepsiMap) { validationErrors.value.resepsiMap = 'Link Maps resepsi wajib diisi'; isValid = false }
      }
   } else if (step === 3) {
      if (!data.photoCouple && !data.photoCoupleFile) { validationErrors.value.photoCouple = 'Foto sampul wajib diisi'; isValid = false }
   }
   if (!isValid) toast.warning("Mohon lengkapi data yang wajib diisi")
   return isValid
}

function nextStep() {
   if (validateStep(currentStep.value)) {
      analytics.trackAction('Create Form - Step Completed', {
         step: currentStep.value,
         step_name: ['Mempelai', 'Acara', 'Media', 'Ekstra'][currentStep.value - 1],
         invitation_title: formData.value.title
      })
      currentStep.value++
      window.scrollTo({ top: 0, behavior: 'smooth' })
   }
}

// Helper methods for Dynamic Sections
function addLoveStory() { formData.value.loveStories.push({ title: '', date: '', description: '', photo: '', photoFile: null, isOpen: true }) }
function removeLoveStory(index) { formData.value.loveStories.splice(index, 1) }
async function handleLoveStoryUpload(event, index) {
   const file = event.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = () => { formData.value.loveStories[index].photo = reader.result; formData.value.loveStories[index].photoFile = file }; reader.readAsDataURL(file)
}
function addFood() { formData.value.foodList.push('') }
function removeFood(index) { formData.value.foodList.splice(index, 1) }
function addGiftAddress() { formData.value.giftAddresses.push('') }
function removeGiftAddress(index) { formData.value.giftAddresses.splice(index, 1) }
function addWallet() { formData.value.eWalletLink.push({ wallet_provider: '', wallet_number: '', wallet_image: '', wallet_image_file: null }) }
function removeWallet(index) { formData.value.eWalletLink.splice(index, 1) }
async function handleWalletUpload(event, index) {
   const file = event.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = () => { formData.value.eWalletLink[index].wallet_image = reader.result; formData.value.eWalletLink[index].wallet_image_file = file }; reader.readAsDataURL(file)
}
function addBank() { formData.value.bankAccounts.push({ bankName: '', accountNumber: '', accountName: '', bankLogo: '', bankLogoFile: null }) }
function removeBank(index) { formData.value.bankAccounts.splice(index, 1) }
async function handleBankUpload(event, index) {
   const file = event.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = () => { formData.value.bankAccounts[index].bankLogo = reader.result; formData.value.bankAccounts[index].bankLogoFile = file }; reader.readAsDataURL(file)
}

// Helper to downscale image before cropping
async function downscaleImage(dataUrl, maxWidth = 1200) {
   return new Promise((resolve) => {
      const img = new Image(); img.onload = () => {
         const canvas = document.createElement('canvas'); let width = img.width; let height = img.height
         if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth }
         canvas.width = width; canvas.height = height; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, width, height)
         resolve(canvas.toDataURL('image/jpeg', 0.9))
      }; img.src = dataUrl
   })
}

async function handleBridePhotoUpload(e) {
   const file = e.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = async () => { 
      const optimizedImage = await downscaleImage(reader.result)
      cropper.value = { show: true, image: optimizedImage, aspectRatio: 3/4, targetField: 'bride' }
   }; reader.readAsDataURL(file); e.target.value = ''
}
async function handleGroomPhotoUpload(e) {
   const file = e.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = async () => { 
      const optimizedImage = await downscaleImage(reader.result)
      cropper.value = { show: true, image: optimizedImage, aspectRatio: 3/4, targetField: 'groom' }
   }; reader.readAsDataURL(file); e.target.value = ''
}
async function handleCouplePhotoUpload(e) {
   const file = e.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = async () => { 
      const optimizedImage = await downscaleImage(reader.result)
      cropper.value = { show: true, image: optimizedImage, aspectRatio: 1, targetField: 'couple' }
   }; reader.readAsDataURL(file); e.target.value = ''
}

function onCropComplete({ blob, preview }) {
   const field = cropper.value.targetField
   if (field === 'bride') { formData.value.bridePhoto = preview; formData.value.bridePhotoFile = new File([blob], 'bride.webp', { type: 'image/webp' }) }
   else if (field === 'groom') { formData.value.groomPhoto = preview; formData.value.groomPhotoFile = new File([blob], 'groom.webp', { type: 'image/webp' }) }
   else if (field === 'couple') { formData.value.photoCouple = preview; formData.value.photoCoupleFile = new File([blob], 'couple.webp', { type: 'image/webp' }) }
   cropper.value.show = false; validateField(field + 'Photo')
}

function handleGalleryUpload(e) {
   const files = Array.from(e.target.files || [])
   files.forEach(file => { const reader = new FileReader(); reader.onload = () => formData.value.gallery.push({ preview: reader.result, file }); reader.readAsDataURL(file) })
}
function removeGalleryImage(i) { formData.value.gallery.splice(i, 1) }

function handleDenahUpload(e) {
   const file = e.target.files?.[0]; if (!file) return
   const reader = new FileReader(); reader.onload = () => { formData.value.denah = reader.result; formData.value.denahFile = file }; reader.readAsDataURL(file)
}

async function handleMusicUpload(e) {
   const file = e.target.files?.[0]; if (!file) return
   if (file.size > 10 * 1024 * 1024) { toast.error("File musik terlalu besar (Maks 10MB)"); return }
   const reader = new FileReader(); reader.onload = () => { formData.value.musicPreview = reader.result; formData.value.musicFile = file }; reader.readAsDataURL(file)
}

async function uploadAllFiles() {
   const filesToUpload = []
   if (formData.value.bridePhotoFile) filesToUpload.push({ file: formData.value.bridePhotoFile, setter: (url) => formData.value.bridePhoto = url, name: 'Foto Mempelai Wanita' })
   if (formData.value.groomPhotoFile) filesToUpload.push({ file: formData.value.groomPhotoFile, setter: (url) => formData.value.groomPhoto = url, name: 'Foto Mempelai Pria' })
   if (formData.value.photoCoupleFile) filesToUpload.push({ file: formData.value.photoCoupleFile, setter: (url) => formData.value.photoCouple = url, name: 'Foto Sampul' })
   if (formData.value.denahFile) filesToUpload.push({ file: formData.value.denahFile, setter: (url) => formData.value.denah = url, name: 'Foto Denah' })
   if (formData.value.musicFile) filesToUpload.push({ file: formData.value.musicFile, setter: (url) => formData.value.music = url, name: 'File Musik' })
   formData.value.gallery.forEach((item, i) => { if (item.file) filesToUpload.push({ file: item.file, setter: (url) => formData.value.gallery[i].preview = url, name: `Galeri Foto ${i+1}` }) })
   formData.value.loveStories.forEach((s, i) => { if (s.photoFile) filesToUpload.push({ file: s.photoFile, setter: (url) => formData.value.loveStories[i].photo = url, name: `Love Story Photo ${i+1}` }) })
   formData.value.eWalletLink.forEach((w, i) => { if (w.wallet_image_file) filesToUpload.push({ file: w.wallet_image_file, setter: (url) => formData.value.eWalletLink[i].wallet_image = url, name: `E-Wallet QR ${i+1}` }) })
   formData.value.bankAccounts.forEach((b, i) => { if (b.bankLogoFile) filesToUpload.push({ file: b.bankLogoFile, setter: (url) => formData.value.bankAccounts[i].bankLogo = url, name: `Bank Logo ${i+1}` }) })
   if (filesToUpload.length === 0) return
   uploadProgress.value.show = true; let uploadedCount = 0
   for (const item of filesToUpload) {
      uploadProgress.value.currentFile = item.name; uploadProgress.value.message = `Mengupload ${item.name}...`
      try { const res = await uploadFileApi(item.file); item.setter(res.fileUrl); uploadedCount++; uploadProgress.value.percentage = Math.round((uploadedCount / filesToUpload.length) * 100) }
      catch (err) { uploadProgress.value.show = false; throw err }
   }
   uploadProgress.value.message = 'Semua file berhasil diupload!'; setTimeout(() => { uploadProgress.value.show = false }, 1000)
}

async function saveAndPreview() {
   if (!validateStep(4)) return
   if (!selectedTemplateRef.value.id && !route.params.id) { toast.error("Template belum dipilih. Mohon ulangi dari awal."); router.push('/create'); return }
   isUploading.value = true
   try {
      await uploadAllFiles()

      // Auto-enable gift section if data is present
      if (formData.value.eWalletLink?.length > 0 || formData.value.bankAccounts?.length > 0 || formData.value.giftAddresses?.length > 0) {
         sections.value.gift = true
      }

      const payload = {
         title: formData.value.title, slug: formData.value.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
         brideName: formData.value.brideName, bridePhotoUrl: formData.value.bridePhoto, groomName: formData.value.groomName, groomPhotoUrl: formData.value.groomPhoto, photoCoupleUrl: formData.value.photoCouple, isSingleEvent: formData.value.isSingleEvent, mergeEvents: formData.value.isSingleEvent === true,
         parents: { brideParents: formData.value.brideParents || '', groomParents: formData.value.groomParents || '' },
         akadLocation: formData.value.isSingleEvent ? { dateTime: formData.value.dateTime ? wibInputToISO(formData.value.dateTime) : '', mapUrl: formData.value.map || '', description: formData.value.mapDesc || '' } : { dateTime: formData.value.akadDateTime ? wibInputToISO(formData.value.akadDateTime) : '', mapUrl: formData.value.akadMap || '', description: formData.value.akadDesc || '' },
         resepsiLocation: formData.value.isSingleEvent ? { dateTime: formData.value.dateTime ? wibInputToISO(formData.value.dateTime) : '', mapUrl: formData.value.map || '', description: formData.value.mapDesc || '' } : { dateTime: formData.value.resepsiDateTime ? wibInputToISO(formData.value.resepsiDateTime) : '', mapUrl: formData.value.resepsiMap || '', description: formData.value.resepsiDesc || '' },
         templateDesignId: getSelectedTemplateDesignId(), loveStory: formData.value.loveStories.map(s => ({ title: s.title, date: s.date, description: s.description, image: s.photo })),
         musicChoice: formData.value.music === 'custom' ? formData.value.musicPreview : (formData.value.music || 'default'), isCustomMusic: formData.value.music === 'custom' || Boolean(formData.value.music && !formData.value.music.startsWith('/audio/')),
         audioStart: formData.value.audioStart, audioEnd: formData.value.audioEnd, encryptedGuestName: formData.value.encryptedGuest === 'ya', galleryImages: formData.value.gallery.map(img => img.preview).filter(url => url && url.startsWith('http')),
         videoPrewedding: formData.value.youtubeUrl,
         giftDeliveryAddress: formData.value.giftAddresses, enableCover: true, healthProtocol: formData.value.healthProtocol, enableGuestMessage: formData.value.wishes === 'ya', selectedSections: Object.keys(sections.value).filter(k => sections.value[k]),
         dressCode: formData.value.dressCode, extendedFamily: formData.value.extendedFamilyText ? formData.value.extendedFamilyText.split(',').map(s => s.trim()) : [], turutMengundang: formData.value.extendedFamilyText, liveStreamingLink: formData.value.liveStreamingLink,
         footerText: formData.value.footerText, likes: formData.value.likes, menu: { title: 'Menu Makanan', items: formData.value.foodList.filter(n => n.trim()) },
         socialMediaBrides: { instagram: formData.value.sosmedBride.instagram, tiktok: formData.value.sosmedBride.tiktok, youtube: formData.value.sosmedBride.youtube, otherSocial: formData.value.sosmedBride.otherSocial },
         socialMediaGroom: { instagram: formData.value.sosmedGroom.instagram, tiktok: formData.value.sosmedGroom.tiktok, youtube: formData.value.sosmedGroom.youtube, otherSocial: formData.value.sosmedGroom.otherSocial },
         eWalletLink: formData.value.eWalletLink, bankAccounts: formData.value.bankAccounts, floorPlanImageUrl: formData.value.denah, quoteType: formData.value.quoteType, ...resolveQuoteForSave(formData.value), religion: formData.value.religion || null
      }
      const editId = route.params.id || localStorage.getItem('editInvitationId'); let result
      if (editId) {
         try { const res = await updateInvitation(editId, payload); result = res.data || res }
         catch (error) { if (!route.params.id && /not found|404/i.test(error?.message || '')) { localStorage.removeItem('editInvitationId'); const res = await createInvitation(payload); result = res.data || res; localStorage.setItem('editInvitationId', result.id) } else throw error }
      } else { const res = await createInvitation(payload); result = res.data || res; localStorage.setItem('editInvitationId', result.id) }
      
      analytics.trackAction('Create Form - Submitted', {
         invitation_id: result.id,
         invitation_title: result.title,
         template_id: result.templateDesignId,
         is_edit: !!editId
      })

      clearDraft(); toast.success("Berhasil menyimpan!"); router.push({ path: '/preview', query: { slug: result.slug } })
   } catch (error) { console.error(error); const errorMsg = error.message || 'Gagal menyimpan!'; toast.error(Array.isArray(errorMsg) ? errorMsg[0] : errorMsg) }
   finally { isUploading.value = false }
}
</script>

<style scoped>
.form-label { display: block; font-weight: 700; color: #2D3748; margin-bottom: 0.6rem; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; }
.form-input { width: 100%; padding: 0.9rem 1.25rem; border-radius: 1.25rem; border: 2px solid #F7FAFC; background-color: #F7FAFC; transition: all 0.3s ease; font-size: 0.95rem; }
.form-input:focus { outline: none; border-color: #a47148; background-color: white; }
.form-error { color: #E53E3E; font-size: 0.7rem; font-weight: 600; margin-top: 0.5rem; }
.animate-fade-in { animation: fadeIn 0.5s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.custom-scrollbar::-webkit-scrollbar { width: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E0; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
