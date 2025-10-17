// Lógica de interacción: expandir, aceptar/rechazar con confirm modal y fade-out, animaciones por scroll.

(function () {
    // Helpers
    const q = sel => document.querySelector(sel);
    const qa = sel => Array.from(document.querySelectorAll(sel));

    // IntersectionObserver para animar las tarjetas al aparecer
    const observer = ('IntersectionObserver' in window) ? new IntersectionObserver((entries, obs) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in-view');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.08 }) : null;

    qa('.pub-card').forEach(card => {
        if (observer) observer.observe(card);
        else card.classList.add('in-view');
    });

    // Toggle expand/collapse
    document.addEventListener('click', (e) => {
        const vm = e.target.closest('.view-more');
        if (vm) {
            const card = vm.closest('.pub-card');
            const expanded = card.classList.toggle('expanded');
            vm.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            // update live region for accessibility (optional)
            return;
        }
    });

    // Confirm modal (returns Promise<boolean>)
    function showConfirm(message) {
        return new Promise(resolve => {
            // build modal
            const overlay = document.createElement('div');
            overlay.className = 'confirm-overlay';
            overlay.innerHTML = `
                <div class="confirm-box" role="dialog" aria-modal="true" aria-label="Confirmación">
                    <div class="confirm-text">${message}</div>
                    <div class="confirm-buttons">
                        <button class="btn btn-ghost no-btn">No</button>
                        <button class="btn btn-success yes-btn">Sí</button>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);
            // focus handling
            const yes = overlay.querySelector('.yes-btn');
            const no = overlay.querySelector('.no-btn');
            yes.focus();

            function cleanup(result) {
                overlay.classList.add('fade-out');
                setTimeout(() => overlay.remove(), 420);
                resolve(result);
            }

            yes.addEventListener('click', () => cleanup(true));
            no.addEventListener('click', () => cleanup(false));
            overlay.addEventListener('click', (ev) => {
                if (ev.target === overlay) cleanup(false);
            });
            document.addEventListener('keydown', function onKey(e) {
                if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); cleanup(false); }
            });
        });
    }

    // remove card with fade animation
    function removeCard(card) {
        card.classList.add('fade-out');
        card.style.pointerEvents = 'none';
        setTimeout(() => {
            card.remove();
        }, 420);
    }

    // Accept / Reject handlers
    document.addEventListener('click', async (e) => {
        const acceptBtn = e.target.closest('.accept');
        const rejectBtn = e.target.closest('.reject');

        if (acceptBtn || rejectBtn) {
            const card = (acceptBtn || rejectBtn).closest('.pub-card');
            const isAccept = Boolean(acceptBtn);
            const message = isAccept
                ? '¿Estás seguro de aceptar esta publicación?'
                : '¿Estás seguro de rechazar esta publicación?';

            const confirmed = await showConfirm(message);
            if (confirmed) {
                // aquí podrías llamar a la API para actualizar estado antes de eliminar
                removeCard(card);
            }
        }
    });

    // Accessibility: close any expanded card on ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            qa('.pub-card.expanded').forEach(c => {
                c.classList.remove('expanded');
                const btn = c.querySelector('.view-more');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            });
        }
    });

})();