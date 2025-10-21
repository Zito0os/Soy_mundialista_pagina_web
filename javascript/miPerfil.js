document.addEventListener('DOMContentLoaded', () => {
    const btnEditar = document.getElementById('btnEditar');
    const btnEditar2 = document.getElementById('btnEditar2'); // mobile edit
    const mobileEditar = document.getElementById('mobileEditar');
    const btnBorrar = document.getElementById('btnBorrar');
    const btnBorrar2 = document.getElementById('btnBorrar2');
    const btnPublicaciones = document.getElementById('btnPublicaciones');
    const btnFavs = document.getElementById('btnFavs');
    const postsSection = document.getElementById('postsSection');
    const postsGrid = document.getElementById('postsGrid');
    const chips = document.querySelectorAll('.chip');
    const filePhoto = document.getElementById('filePhoto');
    const btnChangePhoto = document.getElementById('btnChangePhoto');
    const profilePhoto = document.getElementById('profilePhoto');

    // Scroll to posts
    btnPublicaciones && btnPublicaciones.addEventListener('click', () => postsSection.scrollIntoView({ behavior: 'smooth' }));

    // Simple edit mode: toggle contentEditable for fields
    let editing = false;
    function toggleEditMode() {
        editing = !editing;
        const editable = ['username','nombre','edad','genero','pais','nacionalidad','correo','descripcion'];
        if (editing) {
            btnEditar && (btnEditar.textContent = 'Guardar');
            btnEditar2 && (btnEditar2.textContent = 'Guardar');
            mobileEditar && (mobileEditar.textContent = 'Guardar');
            editable.forEach(id => {
                const el = document.getElementById(id);
                if (el) { el.contentEditable = 'true'; el.classList.add('editing'); }
            });
            // focus first editable
            document.getElementById('nombre')?.focus();
        } else {
            btnEditar && (btnEditar.textContent = 'Editar');
            btnEditar2 && (btnEditar2.textContent = 'Editar');
            mobileEditar && (mobileEditar.textContent = 'Editar');
            editable.forEach(id => {
                const el = document.getElementById(id);
                if (el) { el.contentEditable = 'false'; el.classList.remove('editing'); }
            });
            // save simulation
            showToast('Cambios guardados (simulado)');
        }
    }
    btnEditar && btnEditar.addEventListener('click', toggleEditMode);
    btnEditar2 && btnEditar2.addEventListener('click', toggleEditMode);
    mobileEditar && mobileEditar.addEventListener('click', toggleEditMode);

    // Delete account
    function confirmDelete() {
        if (confirm('¿Estás seguro de que deseas borrar tu cuenta? Esta acción no se puede deshacer.')) {
            showToast('Cuenta borrada (simulado)');
            // Aquí podrías redirigir o limpiar UI
        }
    }
    btnBorrar && btnBorrar.addEventListener('click', confirmDelete);
    btnBorrar2 && btnBorrar2.addEventListener('click', confirmDelete);

    // Like / favorite interactions (delegation)
    postsGrid && postsGrid.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.like-btn');
        const favBtn = e.target.closest('.fav-btn');
        const commentBtn = e.target.closest('.comment-btn');
        if (likeBtn) toggleLike(likeBtn);
        if (favBtn) toggleFav(favBtn);
        if (commentBtn) toggleComments(commentBtn);
    });

    // Toggle like
    function toggleLike(btn) {
        const countEl = btn.querySelector('.count');
        let count = parseInt(btn.dataset.count || countEl.textContent || '0', 10);
        const liked = btn.classList.toggle('liked');
        btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
        if (liked) {
            count += 1;
            btn.dataset.count = count;
            animatePulse(btn);
        } else {
            count = Math.max(0, count - 1);
            btn.dataset.count = count;
        }
        countEl.textContent = count;
    }

    // Toggle favorite
    function toggleFav(btn) {
        const countEl = btn.querySelector('.count');
        let count = parseInt(countEl.textContent || '0', 10);
        const fav = btn.classList.toggle('favorited');
        btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
        
        // Marcar la tarjeta como favorita o no
        const postCard = btn.closest('.post-card');
        if (postCard) {
            if (fav) {
                postCard.dataset.isFavorite = 'true';
                count += 1;
                animatePulse(btn);
                showToast('Agregado a favoritos ⭐');
            } else {
                postCard.dataset.isFavorite = 'false';
                count = Math.max(0, count - 1);
                showToast('Removido de favoritos');
            }
        }
        
        countEl.textContent = count;
    }

    // Toggle comments section
    function toggleComments(btn) {
        const postCard = btn.closest('.post-card');
        if (!postCard) return;
        
        const commentsSection = postCard.querySelector('.comments-section');
        if (!commentsSection) return;

        const isVisible = commentsSection.style.display !== 'none';
        
        if (isVisible) {
            // Hide comments
            commentsSection.style.display = 'none';
        } else {
            // Show comments
            commentsSection.style.display = 'block';
            // Scroll to comments smoothly
            setTimeout(() => {
                commentsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        }
    }

    // Handle comment submission
    postsGrid && postsGrid.addEventListener('click', (e) => {
        const sendBtn = e.target.closest('.btn-send-comment');
        if (sendBtn) handleCommentSubmit(sendBtn);
    });

    function handleCommentSubmit(btn) {
        const commentForm = btn.closest('.comment-form');
        if (!commentForm) return;

        const textarea = commentForm.querySelector('.comment-input');
        const commentText = textarea.value.trim();

        if (!commentText) {
            showToast('Por favor escribe un comentario');
            return;
        }

        // Get the post card and comments list
        const postCard = btn.closest('.post-card');
        const commentsList = postCard.querySelector('.comments-list');
        const commentBtn = postCard.querySelector('.comment-btn');

        // Create new comment element
        const newComment = document.createElement('div');
        newComment.className = 'comment-item';
        newComment.style.opacity = '0';
        newComment.innerHTML = `
            <img src="imagenes/Ronaldo_Brasil.png" alt="Usuario" class="comment-avatar">
            <div class="comment-content">
                <div class="comment-header">
                    <span class="comment-author">@juan_perez</span>
                    <span class="comment-time">Justo ahora</span>
                </div>
                <p class="comment-text">${escapeHtml(commentText)}</p>
            </div>
        `;

        // Add comment to the list
        commentsList.insertBefore(newComment, commentsList.firstChild);

        // Animate the new comment
        setTimeout(() => {
            newComment.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            newComment.style.opacity = '1';
        }, 10);

        // Update comment count
        const countEl = commentBtn.querySelector('.count');
        let currentCount = parseInt(commentBtn.dataset.comments || countEl.textContent || '0', 10);
        currentCount += 1;
        commentBtn.dataset.comments = currentCount;
        countEl.textContent = currentCount;

        // Clear textarea
        textarea.value = '';

        // Show success message
        showToast('Comentario publicado ✓');

        // Scroll to new comment
        setTimeout(() => {
            newComment.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Pulse animation
    function animatePulse(el) {
        if (el.animate) {
            el.animate([
                { transform: 'scale(1)', opacity: 1 },
                { transform: 'scale(1.12)', opacity: 1 },
                { transform: 'scale(1)', opacity: 1 }
            ], { duration: 340, easing: 'cubic-bezier(.2,.9,.2,1)' });
        }
    }

    // Chips filter
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const filter = chip.dataset.filter;
            filterPosts(filter);
        });
    });

    function filterPosts(filter) {
        document.querySelectorAll('.post-card').forEach(card => {
            if (filter === 'all') {
                card.style.display = '';
            } else if (filter === 'fav') {
                // Mostrar solo las publicaciones marcadas como favoritas
                const isFavorite = card.dataset.isFavorite === 'true';
                card.style.display = isFavorite ? '' : 'none';
            }
        });
        
        // Mostrar mensaje si no hay favoritos
        if (filter === 'fav') {
            const visibleCards = Array.from(document.querySelectorAll('.post-card'))
                .filter(card => card.style.display !== 'none');
            
            if (visibleCards.length === 0) {
                showToast('No tienes publicaciones en favoritos');
            }
        }
    }

    // Change photo
    btnChangePhoto && btnChangePhoto.addEventListener('click', () => filePhoto.click());
    filePhoto && filePhoto.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        profilePhoto.src = url;
        showToast('Foto actualizada (local)');
    });

    // Small toast
    function showToast(text) {
        const t = document.createElement('div');
        t.className = 'mini-toast';
        t.textContent = text;
        document.body.appendChild(t);
        t.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
        setTimeout(() => {
            const anim = t.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 260, easing: 'ease-in' });
            anim.onfinish = () => t.remove();
        }, 1600);
    }

    // Keyboard helper
    document.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'l' && document.activeElement && document.activeElement.closest('.post-card')) {
            const like = document.activeElement.closest('.post-card').querySelector('.like-btn');
            like && toggleLike(like);
        }
    });

    // Reveal animation
    requestAnimationFrame(() => {
        document.querySelectorAll('.perfil-card, .info-card, .post-card').forEach((el, i) => {
            el.style.opacity = 0;
            el.style.transform = 'translateY(12px)';
            setTimeout(() => {
                el.style.transition = 'opacity .45s ease, transform .45s cubic-bezier(.2,.9,.3,1)';
                el.style.opacity = 1;
                el.style.transform = 'translateY(0)';
            }, 80 + i * 60);
        });
    });
});
