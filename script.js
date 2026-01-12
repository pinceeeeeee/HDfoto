// HDin Foto - Script Utama
// Program peningkatan kualitas gambar berbasis web

// ============================
// KONSTANTA DAN VARIABEL GLOBAL
// ============================

// Elemen DOM Utama
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const originalImageContainer = document.getElementById('originalImageContainer');
const enhancedImageContainer = document.getElementById('enhancedImageContainer');
const enhanceBtn = document.getElementById('enhanceBtn');
const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');

// Elemen Slider
const sharpnessSlider = document.getElementById('sharpness');
const brightnessSlider = document.getElementById('brightness');
const contrastSlider = document.getElementById('contrast');
const saturationSlider = document.getElementById('saturation');

// Elemen Nilai Slider
const sharpnessValue = document.getElementById('sharpnessValue');
const brightnessValue = document.getElementById('brightnessValue');
const contrastValue = document.getElementById('contrastValue');
const saturationValue = document.getElementById('saturationValue');

// Elemen Info Gambar
const originalRes = document.getElementById('originalRes');
const originalSize = document.getElementById('originalSize');
const enhancedRes = document.getElementById('enhancedRes');
const enhancedSize = document.getElementById('enhancedSize');

// Variabel Global Aplikasi
let originalImage = null;
let enhancedImage = null;
let canvas = null;
let ctx = null;
let imageData = null;
let isProcessing = false;
let currentFileName = '';

// ============================
// INISIALISASI APLIKASI
// ============================

document.addEventListener('DOMContentLoaded', function() {
    console.log('HDin Foto sedang dimuat...');
    initApp();
});

function initApp() {
    console.log('Menginisialisasi aplikasi...');
    
    // Setup semua komponen
    setupSliders();
    setupButtons();
    setupPresets();
    setupDragAndDrop();
    setupComparisonSlider();
    
    // Tampilkan notifikasi sambutan
    setTimeout(() => {
        showNotification('Selamat datang di HDin Foto! Unggah gambar untuk mulai.', 'info');
    }, 1500);
    
    console.log('Aplikasi siap digunakan.');
}

// ============================
// SETUP KOMPONEN
// ============================

function setupSliders() {
    console.log('Menyiapkan slider...');
    
    const sliders = [
        { slider: sharpnessSlider, value: sharpnessValue, id: 'sharpness' },
        { slider: brightnessSlider, value: brightnessValue, id: 'brightness' },
        { slider: contrastSlider, value: contrastValue, id: 'contrast' },
        { slider: saturationSlider, value: saturationValue, id: 'saturation' }
    ];
    
    sliders.forEach(({ slider, value, id }) => {
        slider.addEventListener('input', function() {
            value.textContent = this.value;
            
            // Auto-enhance jika gambar sudah dimuat
            if (originalImage && !isProcessing) {
                clearTimeout(window.autoEnhanceTimeout);
                window.autoEnhanceTimeout = setTimeout(() => {
                    if (originalImage) enhanceImage();
                }, 500);
            }
        });
        
        // Set nilai awal
        value.textContent = slider.value;
    });
}

function setupButtons() {
    console.log('Menyiapkan tombol...');
    
    // Tombol Enhance
    enhanceBtn.addEventListener('click', function() {
        if (!originalImage) {
            showNotification('Silakan unggah gambar terlebih dahulu', 'error');
            return;
        }
        
        if (isProcessing) {
            showNotification('Sedang memproses gambar...', 'info');
            return;
        }
        
        enhanceImage();
    });
    
    // Tombol Reset
    resetBtn.addEventListener('click', function() {
        resetControls();
    });
    
    // Tombol Download
    downloadBtn.addEventListener('click', function() {
        if (!enhancedImage) {
            showNotification('Tidak ada gambar yang dapat diunduh', 'error');
            return;
        }
        
        downloadImage();
    });
}

function setupPresets() {
    console.log('Menyiapkan preset...');
    
    const presetButtons = document.querySelectorAll('.preset-btn');
    
    presetButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!originalImage) {
                showNotification('Silakan unggah gambar terlebih dahulu', 'error');
                return;
            }
            
            const preset = this.getAttribute('data-preset');
            applyPreset(preset);
        });
    });
}

function setupDragAndDrop() {
    console.log('Menyiapkan drag & drop...');
    
    // Event listeners untuk upload area
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = '#4cc9f0';
        this.style.background = 'rgba(255, 255, 255, 0.12)';
    });
    
    uploadArea.addEventListener('dragleave', function() {
        this.style.borderColor = '#4361ee';
        this.style.background = 'rgba(255, 255, 255, 0.08)';
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = '#4361ee';
        this.style.background = 'rgba(255, 255, 255, 0.08)';
        
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            handleImageFile(file);
        }
    });
    
    // Event listener untuk file input
    fileInput.addEventListener('change', function() {
        if (this.files.length) {
            handleImageFile(this.files[0]);
        }
    });
}

function setupComparisonSlider() {
    console.log('Menyiapkan slider perbandingan...');
    
    const sliderThumb = document.querySelector('.slider-thumb');
    const sliderTrack = document.querySelector('.slider-track');
    const originalImgBox = document.querySelector('.image-box:first-child .image-placeholder');
    const enhancedImgBox = document.querySelector('.image-box:last-child .image-placeholder');
    
    let isDragging = false;
    
    // Mouse events
    sliderThumb.addEventListener('mousedown', function(e) {
        isDragging = true;
        sliderThumb.style.cursor = 'grabbing';
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        updateSliderPosition(e.clientX, originalImgBox, enhancedImgBox, sliderThumb, sliderTrack);
    });
    
    document.addEventListener('mouseup', function() {
        isDragging = false;
        sliderThumb.style.cursor = 'grab';
    });
    
    // Touch events untuk mobile
    sliderThumb.addEventListener('touchstart', function(e) {
        isDragging = true;
        e.preventDefault();
    });
    
    document.addEventListener('touchmove', function(e) {
        if (!isDragging || !e.touches.length) return;
        updateSliderPosition(e.touches[0].clientX, originalImgBox, enhancedImgBox, sliderThumb, sliderTrack);
        e.preventDefault();
    });
    
    document.addEventListener('touchend', function() {
        isDragging = false;
    });
}

function updateSliderPosition(clientX, originalBox, enhancedBox, thumb, track) {
    const trackRect = track.getBoundingClientRect();
    let x = clientX - trackRect.left;
    
    // Batasi dalam track
    x = Math.max(0, Math.min(x, trackRect.width));
    
    // Update posisi thumb
    thumb.style.left = `${x}px`;
    
    // Hitung persentase
    const percent = x / trackRect.width;
    
    // Terapkan efek perbandingan
    if (originalImage && enhancedImage) {
        originalBox.style.clipPath = `inset(0 ${100 - percent * 100}% 0 0)`;
        enhancedBox.style.clipPath = `inset(0 0 0 ${percent * 100}%)`;
    }
}

// ============================
// FUNGSI UTAMA
// ============================

function handleImageFile(file) {
    console.log('Memproses file:', file.name);
    
    // Validasi tipe file
    if (!file.type.startsWith('image/')) {
        showNotification('File harus berupa gambar (JPG, PNG, GIF)', 'error');
        return;
    }
    
    // Validasi ukuran file (maks 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Ukuran file maksimal 5MB', 'error');
        return;
    }
    
    currentFileName = file.name.replace(/\.[^/.]+$/, ""); // Hapus ekstensi
    
    // Tampilkan indikator loading
    uploadArea.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <h3>Memuat gambar...</h3>
        <p>${file.name}</p>
    `;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        originalImage = new Image();
        originalImage.onload = function() {
            console.log('Gambar dimuat:', originalImage.naturalWidth + 'x' + originalImage.naturalHeight);
            displayOriginalImage();
            showNotification('Gambar berhasil dimuat', 'success');
            
            // Otomatis terapkan peningkatan
            setTimeout(() => {
                enhanceImage();
            }, 300);
        };
        originalImage.onerror = function() {
            showNotification('Gagal memuat gambar', 'error');
            resetUploadArea();
        };
        originalImage.src = e.target.result;
    };
    
    reader.onerror = function() {
        showNotification('Gagal membaca file', 'error');
        resetUploadArea();
    };
    
    reader.readAsDataURL(file);
}

function displayOriginalImage() {
    console.log('Menampilkan gambar asli...');
    
    // Kosongkan kontainer
    originalImageContainer.innerHTML = '';
    
    // Buat elemen gambar
    const img = document.createElement('img');
    img.src = originalImage.src;
    img.alt = 'Foto Asli';
    img.onload = function() {
        // Reset upload area
        resetUploadArea();
    };
    originalImageContainer.appendChild(img);
    
    // Update informasi
    originalRes.textContent = `${originalImage.naturalWidth} × ${originalImage.naturalHeight}`;
    originalSize.textContent = formatFileSize(originalImage.src.length * 0.75);
    
    // Reset hasil sebelumnya
    enhancedImageContainer.innerHTML = '<p>Hasil akan muncul di sini</p>';
    enhancedRes.textContent = '-';
    enhancedSize.textContent = '-';
    enhancedImage = null;
    
    // Aktifkan tombol
    enhanceBtn.disabled = false;
    downloadBtn.disabled = true;
}

function enhanceImage() {
    if (!originalImage || isProcessing) return;
    
    console.log('Meningkatkan kualitas gambar...');
    
    isProcessing = true;
    enhanceBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';
    enhanceBtn.disabled = true;
    
    // Gunakan setTimeout untuk menghindari blocking UI
    setTimeout(() => {
        try {
            processImageEnhancement();
        } catch (error) {
            console.error('Error saat meningkatkan gambar:', error);
            showNotification('Terjadi kesalahan saat memproses gambar', 'error');
            resetEnhanceButton();
        }
    }, 100);
}

function processImageEnhancement() {
    // Buat canvas
    canvas = document.createElement('canvas');
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    // Ambil nilai slider
    const sharpness = parseInt(sharpnessSlider.value);
    const brightness = parseInt(brightnessSlider.value);
    const contrast = parseInt(contrastSlider.value);
    const saturation = parseInt(saturationSlider.value);
    
    // Tentukan apakah ini HD Extreme (nilai slider tinggi)
    const isHDExtreme = sharpness > 80 && contrast > 70;
    
    // Hitung skala berdasarkan sharpness dan mode HD Extreme
    let scaleFactor;
    if (isHDExtreme) {
        // Untuk HD Extreme, skala lebih besar
        scaleFactor = 1.0 + (sharpness / 100) * 0.8;
    } else {
        scaleFactor = 1.0 + (sharpness / 100) * 0.5;
    }
    
    canvas.width = Math.floor(originalImage.naturalWidth * scaleFactor);
    canvas.height = Math.floor(originalImage.naturalHeight * scaleFactor);
    
    // Gambar gambar asli dengan smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    
    // Dapatkan data gambar
    imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Terapkan peningkatan dengan algoritma yang berbeda untuk HD Extreme
    if (isHDExtreme) {
        applyHDEnhancements(data, brightness, contrast, saturation, sharpness, canvas.width, canvas.height);
    } else {
        applyStandardEnhancements(data, brightness, contrast, saturation, sharpness);
    }
    
    // Kembalikan data ke canvas
    ctx.putImageData(imageData, 0, 0);
    
    // Untuk HD Extreme, tambahkan pass kedua untuk noise reduction
    if (isHDExtreme) {
        imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyNoiseReduction(imageData.data, canvas.width, canvas.height);
        ctx.putImageData(imageData, 0, 0);
    }
    
    // Buat gambar hasil
    enhancedImage = new Image();
    enhancedImage.onload = function() {
        displayEnhancedImage();
        resetEnhanceButton();
        const message = isHDExtreme 
            ? 'Kualitas gambar HD Extreme berhasil diterapkan!' 
            : 'Kualitas gambar berhasil ditingkatkan!';
        showNotification(message, 'success');
    };
    enhancedImage.onerror = function() {
        showNotification('Gagal membuat gambar hasil', 'error');
        resetEnhanceButton();
    };
    
    // Gunakan kualitas tinggi untuk JPEG
    enhancedImage.src = canvas.toDataURL('image/jpeg', 0.95);
}

function applyStandardEnhancements(data, brightness, contrast, saturation, sharpness) {
    const length = data.length;
    const brightnessAdj = (brightness - 50) * 2.55;
    const contrastAdj = (contrast - 50) / 50;
    const saturationAdj = saturation / 50;
    const sharpnessAdj = sharpness / 100;
    
    // Terapkan brightness dan contrast
    const contrastFactor = (259 * (contrastAdj * 255 + 255)) / (255 * (259 - contrastAdj * 255));
    
    for (let i = 0; i < length; i += 4) {
        // Brightness
        let r = data[i] + brightnessAdj;
        let g = data[i + 1] + brightnessAdj;
        let b = data[i + 2] + brightnessAdj;
        
        // Contrast
        r = contrastFactor * (r - 128) + 128;
        g = contrastFactor * (g - 128) + 128;
        b = contrastFactor * (b - 128) + 128;
        
        // Clamp values
        data[i] = clamp(r, 0, 255);
        data[i + 1] = clamp(g, 0, 255);
        data[i + 2] = clamp(b, 0, 255);
    }
    
    // Terapkan saturation
    if (saturationAdj !== 1) {
        for (let i = 0; i < length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Konversi ke grayscale
            const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
            
            // Interpolasi antara warna asli dan grayscale berdasarkan saturation
            data[i] = clamp(gray + (r - gray) * saturationAdj, 0, 255);
            data[i + 1] = clamp(gray + (g - gray) * saturationAdj, 0, 255);
            data[i + 2] = clamp(gray + (b - gray) * saturationAdj, 0, 255);
        }
    }
    
    // Terapkan sharpness sederhana
    if (sharpnessAdj > 0.1) {
        applyUnsharpMask(data, canvas.width, canvas.height, sharpnessAdj * 0.5);
    }
}

function applyHDEnhancements(data, brightness, contrast, saturation, sharpness, width, height) {
    const length = data.length;
    const brightnessAdj = (brightness - 50) * 3.0; // Lebih kuat untuk HD
    const contrastAdj = (contrast - 50) / 40; // Lebih halus untuk HD
    const saturationAdj = saturation / 40; // Lebih kuat untuk HD
    const sharpnessAdj = sharpness / 80; // Dikurangi untuk HD Extreme
    
    // Buat salinan data asli
    const originalData = new Uint8ClampedArray(data);
    
    // 1. Terapkan adaptive brightness (berdasarkan nilai piksel)
    for (let i = 0; i < length; i += 4) {
        const r = originalData[i];
        const g = originalData[i + 1];
        const b = originalData[i + 2];
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        
        // Brightness adaptif - lebih banyak untuk area gelap
        const adaptiveBrightness = brightnessAdj * (1 - luminance / 255);
        
        data[i] = clamp(r + adaptiveBrightness, 0, 255);
        data[i + 1] = clamp(g + adaptiveBrightness, 0, 255);
        data[i + 2] = clamp(b + adaptiveBrightness, 0, 255);
    }
    
    // 2. Terapkan contrast yang ditingkatkan
    const contrastFactor = (259 * (255 + contrastAdj * 255)) / (255 * (259 - contrastAdj * 255));
    for (let i = 0; i < length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];
        
        r = contrastFactor * (r - 128) + 128;
        g = contrastFactor * (g - 128) + 128;
        b = contrastFactor * (b - 128) + 128;
        
        data[i] = clamp(r, 0, 255);
        data[i + 1] = clamp(g, 0, 255);
        data[i + 2] = clamp(b, 0, 255);
    }
    
    // 3. Terapkan smart saturation (melindungi skin tones)
    for (let i = 0; i < length; i += 4) {
        const r = data[i] / 255;
        const g = data[i + 1] / 255;
        const b = data[i + 2] / 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;
        
        if (delta > 0.05) { // Hindari saturasi area abu-abu
            const l = (max + min) / 2;
            const s = delta / (1 - Math.abs(2 * l - 1));
            
            // Tingkatkan saturation secara selektif
            let newS = s * saturationAdj;
            newS = Math.min(newS, 1.0);
            
            // Konversi kembali ke RGB
            const hsl = rgbToHsl(data[i], data[i + 1], data[i + 2]);
            const rgb = hslToRgb(hsl[0], newS, hsl[2]);
            
            data[i] = rgb[0];
            data[i + 1] = rgb[1];
            data[i + 2] = rgb[2];
        }
    }
    
    // 4. Terapkan advanced sharpening untuk HD
    applyAdvancedSharpening(data, width, height, sharpnessAdj);
    
    // 5. Terapkan detail enhancement
    enhanceDetails(data, width, height);
}

function applyAdvancedSharpening(data, width, height, strength) {
    // Kernel sharpening yang lebih advanced untuk HD
    const kernel = [
        [-1/8, -1/8, -1/8, -1/8, -1/8],
        [-1/8,  1/4,  1/4,  1/4, -1/8],
        [-1/8,  1/4,    1,  1/4, -1/8],
        [-1/8,  1/4,  1/4,  1/4, -1/8],
        [-1/8, -1/8, -1/8, -1/8, -1/8]
    ];
    
    const tempData = new Uint8ClampedArray(data);
    const kernelSize = 5;
    const halfKernel = Math.floor(kernelSize / 2);
    
    for (let y = halfKernel; y < height - halfKernel; y++) {
        for (let x = halfKernel; x < width - halfKernel; x++) {
            for (let c = 0; c < 3; c++) {
                let sum = 0;
                
                for (let ky = -halfKernel; ky <= halfKernel; ky++) {
                    for (let kx = -halfKernel; kx <= halfKernel; kx++) {
                        const idx = ((y + ky) * width + (x + kx)) * 4 + c;
                        const kernelVal = kernel[ky + halfKernel][kx + halfKernel];
                        sum += tempData[idx] * kernelVal;
                    }
                }
                
                const idx = (y * width + x) * 4 + c;
                const original = tempData[idx];
                const sharpened = clamp(original + (sum - original) * strength * 2, 0, 255);
                data[idx] = original * (1 - strength) + sharpened * strength;
            }
        }
    }
}

function enhanceDetails(data, width, height) {
    // Algorithm untuk meningkatkan detail halus
    const tempData = new Uint8ClampedArray(data);
    
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            for (let c = 0; c < 3; c++) {
                const idx = (y * width + x) * 4 + c;
                const center = tempData[idx];
                
                // Ambil tetangga
                const top = tempData[((y-1) * width + x) * 4 + c];
                const bottom = tempData[((y+1) * width + x) * 4 + c];
                const left = tempData[(y * width + (x-1)) * 4 + c];
                const right = tempData[(y * width + (x+1)) * 4 + c];
                
                // Hitung local contrast
                const avg = (top + bottom + left + right) / 4;
                const contrast = Math.abs(center - avg);
                
                // Tingkatkan detail berdasarkan contrast lokal
                if (contrast > 10 && contrast < 100) {
                    const enhancement = 1.0 + (contrast / 200);
                    data[idx] = clamp(center * enhancement, 0, 255);
                }
            }
        }
    }
}

function applyNoiseReduction(data, width, height) {
    // Simple median filter untuk noise reduction
    const tempData = new Uint8ClampedArray(data);
    
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            for (let c = 0; c < 3; c++) {
                const values = [];
                
                // Kumpulkan nilai 3x3 neighborhood
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4 + c;
                        values.push(tempData[idx]);
                    }
                }
                
                // Urutkan dan ambil median
                values.sort((a, b) => a - b);
                const median = values[4]; // Nilai tengah dari 9 elemen
                
                const idx = (y * width + x) * 4 + c;
                // Interpolasi antara asli dan median
                data[idx] = tempData[idx] * 0.7 + median * 0.3;
            }
        }
    }
}

function applyUnsharpMask(data, width, height, strength) {
    const tempData = new Uint8ClampedArray(data);
    const blurRadius = 1;
    
    // Apply Gaussian blur (simple 3x3)
    for (let y = blurRadius; y < height - blurRadius; y++) {
        for (let x = blurRadius; x < width - blurRadius; x++) {
            for (let c = 0; c < 3; c++) {
                let sum = 0;
                let count = 0;
                
                for (let dy = -blurRadius; dy <= blurRadius; dy++) {
                    for (let dx = -blurRadius; dx <= blurRadius; dx++) {
                        const idx = ((y + dy) * width + (x + dx)) * 4 + c;
                        sum += tempData[idx];
                        count++;
                    }
                }
                
                const blurIdx = (y * width + x) * 4 + c;
                const blurred = sum / count;
                const original = tempData[blurIdx];
                
                // Unsharp mask: original + (original - blurred) * strength
                const sharpened = original + (original - blurred) * strength;
                data[blurIdx] = clamp(sharpened, 0, 255);
            }
        }
    }
}

function displayEnhancedImage() {
    console.log('Menampilkan gambar hasil...');
    
    // Kosongkan kontainer
    enhancedImageContainer.innerHTML = '';
    
    // Buat elemen gambar
    const img = document.createElement('img');
    img.src = enhancedImage.src;
    img.alt = 'Hasil HD';
    enhancedImageContainer.appendChild(img);
    
    // Update informasi
    enhancedRes.textContent = `${canvas.width} × ${canvas.height}`;
    enhancedSize.textContent = formatFileSize(enhancedImage.src.length * 0.75);
    
    // Aktifkan tombol download
    downloadBtn.disabled = false;
    
    isProcessing = false;
}

function resetEnhanceButton() {
    enhanceBtn.innerHTML = '<i class="fas fa-magic"></i> Tingkatkan Kualitas';
    enhanceBtn.disabled = false;
    isProcessing = false;
}

function resetUploadArea() {
    uploadArea.innerHTML = `
        <i class="fas fa-cloud-upload-alt"></i>
        <h3>Unggah Foto Anda</h3>
        <p>Drag & drop gambar atau klik untuk memilih</p>
        <p class="format-info">Format yang didukung: JPG, PNG, GIF (Maks. 5MB)</p>
    `;
    
    // Tambah input file lagi
    const newInput = document.createElement('input');
    newInput.type = 'file';
    newInput.id = 'fileInput';
    newInput.accept = 'image/*';
    newInput.style.position = 'absolute';
    newInput.style.top = '0';
    newInput.style.left = '0';
    newInput.style.width = '100%';
    newInput.style.height = '100%';
    newInput.style.opacity = '0';
    newInput.style.cursor = 'pointer';
    
    newInput.addEventListener('change', function() {
        if (this.files.length) {
            handleImageFile(this.files[0]);
        }
    });
    
    uploadArea.appendChild(newInput);
    fileInput = newInput; // Update reference
}

// ============================
// FUNGSI BANTU
// ============================

function applyPreset(preset) {
    let sharpnessVal, brightnessVal, contrastVal, saturationVal;
    let presetName = '';
    
    switch(preset) {
        case 'portrait':
            sharpnessVal = 70;
            brightnessVal = 55;
            contrastVal = 60;
            saturationVal = 40;
            presetName = 'Potrait';
            break;
        case 'landscape':
            sharpnessVal = 80;
            brightnessVal = 60;
            contrastVal = 70;
            saturationVal = 75;
            presetName = 'Pemandangan';
            break;
        case 'vintage':
            sharpnessVal = 40;
            brightnessVal = 45;
            contrastVal = 55;
            saturationVal = 30;
            presetName = 'Vintage';
            break;
        case 'hd':
            sharpnessVal = 95;  // Diperbaiki: dari 90 ke 95
            brightnessVal = 65;
            contrastVal = 80;   // Diperbaiki: dari 75 ke 80
            saturationVal = 70;  // Diperbaiki: dari 65 ke 70
            presetName = 'HD Extreme';
            break;
        default:
            return;
    }
    
    // Update slider values
    sharpnessSlider.value = sharpnessVal;
    brightnessSlider.value = brightnessVal;
    contrastSlider.value = contrastVal;
    saturationSlider.value = saturationVal;
    
    // Update display values
    sharpnessValue.textContent = sharpnessVal;
    brightnessValue.textContent = brightnessVal;
    contrastValue.textContent = contrastVal;
    saturationValue.textContent = saturationVal;
    
    // Apply enhancements
    enhanceImage();
    
    showNotification(`Preset "${presetName}" diterapkan`, 'info');
}

function resetControls() {
    // Reset slider values to default
    sharpnessSlider.value = 50;
    brightnessSlider.value = 50;
    contrastSlider.value = 50;
    saturationSlider.value = 50;
    
    // Update display values
    sharpnessValue.textContent = '50';
    brightnessValue.textContent = '50';
    contrastValue.textContent = '50';
    saturationValue.textContent = '50';
    
    if (originalImage) {
        showNotification('Pengaturan direset ke nilai default', 'info');
        enhanceImage();
    } else {
        showNotification('Pengaturan direset', 'info');
    }
}

function downloadImage() {
    if (!enhancedImage) return;
    
    try {
        // Buat nama file
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const filename = `hdin-foto-${currentFileName || 'hasil'}-${timestamp}.jpg`;
        
        // Buat link download
        const link = document.createElement('a');
        link.href = enhancedImage.src;
        link.download = filename;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification(`Gambar berhasil diunduh: ${filename}`, 'success');
    } catch (error) {
        console.error('Error downloading image:', error);
        showNotification('Gagal mengunduh gambar', 'error');
    }
}

function showNotification(message, type = 'info') {
    // Set text
    notificationText.textContent = message;
    
    // Set type
    notification.className = 'notification';
    notification.classList.add(type);
    
    // Show
    notification.classList.add('show');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// Helper functions untuk konversi warna
function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
        h = s = 0; // achromatic
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        
        h /= 6;
    }
    
    return [h, s, l];
}

function hslToRgb(h, s, l) {
    let r, g, b;
    
    if (s === 0) {
        r = g = b = l; // achromatic
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }
    
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}