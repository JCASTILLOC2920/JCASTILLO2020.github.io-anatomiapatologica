// js/image-editor.js
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('image-editor-modal');
    const editorImage = document.getElementById('editor-image');
    const closeBtn = document.getElementById('close-editor');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    const applyBtn = document.getElementById('apply-edit-btn');
    
    let cropper;
    let currentPhotoSlot;

    function openEditor(imageSrc, photoSlot) {
        currentPhotoSlot = photoSlot;
        editorImage.src = imageSrc;
        if(modal) modal.style.display = 'flex';
        
        if (cropper) {
            cropper.destroy();
        }
        
        if(editorImage) {
            cropper = new Cropper(editorImage, {
                aspectRatio: 4 / 3,
                viewMode: 1,
                autoCropArea: 0.9,
                responsive: true,
                background: false,
                zoomable: true,
                movable: true,
                cropBoxResizable: true,
            });
        }
    }

    function closeEditor() {
        if(modal) modal.style.display = 'none';
        if (cropper) {
            cropper.destroy();
            cropper = null;
        }
    }

    function applyChanges() {
        if (!cropper) return;

        const canvas = cropper.getCroppedCanvas({
            width: 800,
            height: 600,
            imageSmoothingQuality: 'high'
        });

        const context = canvas.getContext('2d');
        const contrast = document.getElementById('contrast-slider').value;
        const saturation = document.getElementById('saturation-slider').value;
        const brightness = document.getElementById('brightness-slider').value;
        context.filter = `contrast(${contrast}%) saturate(${saturation}%) brightness(${brightness}%)`;
        context.drawImage(canvas, 0, 0, canvas.width, canvas.height);

        const editedImageURL = canvas.toDataURL('image/jpeg', 0.9);

        const previewImg = document.getElementById(`photo${currentPhotoSlot}-img`);
        const previewContainer = document.getElementById(`photo${currentPhotoSlot}-preview`);
        
        if(previewImg) previewImg.src = editedImageURL;
        if(previewContainer) previewContainer.style.display = 'block';

        closeEditor();
    }

    // Event listeners
    ['photo1-select-btn', 'photo2-select-btn'].forEach((btnId, index) => {
        const btn = document.getElementById(btnId);
        if(btn) btn.addEventListener('click', () => {
            document.getElementById(`photo${index + 1}-upload`).click();
        });
    });

    ['photo1-upload', 'photo2-upload'].forEach((uploadId, index) => {
        const uploadInput = document.getElementById(uploadId);
        if(uploadInput) uploadInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    openEditor(event.target.result, index + 1);
                };
                reader.readAsDataURL(file);
            }
        });
    });

    if(closeBtn) closeBtn.addEventListener('click', closeEditor);
    if(cancelBtn) cancelBtn.addEventListener('click', closeEditor);
    if(applyBtn) applyBtn.addEventListener('click', applyChanges);

    const sliders = ['contrast', 'saturation', 'brightness'];
    sliders.forEach(filter => {
        const slider = document.getElementById(`${filter}-slider`);
        if(slider) slider.addEventListener('input', () => {
            document.getElementById(`${filter}-value`).textContent = slider.value;
        });
    });

    const resetFiltersBtn = document.getElementById('reset-filters-btn');
    if(resetFiltersBtn) resetFiltersBtn.addEventListener('click', () => {
        sliders.forEach(filter => {
            const slider = document.getElementById(`${filter}-slider`);
            slider.value = 100;
            document.getElementById(`${filter}-value`).textContent = 100;
        });
    });

    window.removePhoto = function(slot) {
        const uploadInput = document.getElementById(`photo${slot}-upload`);
        const previewContainer = document.getElementById(`photo${slot}-preview`);
        const img = document.getElementById(`photo${slot}-img`);
        if(uploadInput) uploadInput.value = '';
        if(previewContainer) previewContainer.style.display = 'none';
        if(img) img.src = '';
    }
});