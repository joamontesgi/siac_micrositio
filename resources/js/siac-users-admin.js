const api = "/api/usuarios";
let controller = null;

// Se invoca en cada cambio de sesión: solo se enlazan los eventos una vez
// (antes cada llamada añadía otro listener y un clic enviaba varios POST).
export async function setupUsersAdmin(getCurrentUser) {
    const panel = document.querySelector("#siac-users-admin");
    if (!panel) return;
    if (controller) {
        controller.getCurrentUser = getCurrentUser;
        return controller.refresh();
    }
    controller = { getCurrentUser };

    const listBody = document.querySelector("#siac-users-list");
    const status = document.querySelector("#siac-users-status");
    const createForm = document.querySelector("#siac-users-create");
    const say = (text, error = false) => {
        if (!status) return;
        status.textContent = text;
        status.dataset.error = String(error);
    };

    async function refresh() {
        say("Cargando usuarios…");
        try {
            const res = await fetch(api, { credentials: "same-origin" });
            const data = await res.json().catch(() => ({}));
            if (res.status === 403) {
                createForm?.setAttribute('hidden', '');
                listBody.innerHTML = "";
                say(data.error || "Tu cuenta no puede crear usuarios. Solicita acceso a un administrador.", true);
                return;
            }
            createForm?.removeAttribute('hidden');
            if (!res.ok) {
                panel.hidden = false;
                say(data.error || "No fue posible cargar usuarios.", true);
                listBody.innerHTML = "";
                return;
            }
            panel.hidden = false;
            renderList(data.users || []);
            say(`Total: ${(data.users || []).length} usuario(s).`);
        } catch {
            panel.hidden = false;
            say("No fue posible conectar con el servicio de usuarios.", true);
        }
    }

    function renderList(users) {
        listBody.replaceChildren();
        if (!users.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 3;
            cell.textContent = "Sin usuarios registrados.";
            row.append(cell);
            listBody.append(row);
            return;
        }
        const current = (controller.getCurrentUser()?.email || "").toLowerCase();
        users.forEach(user => {
            const row = document.createElement("tr");
            const email = document.createElement("td");
            email.textContent = user.email || "";
            const created = document.createElement("td");
            created.textContent = user.createdAt ? new Date(user.createdAt).toLocaleDateString("es-CO") : "—";
            const actions = document.createElement("td");
            if ((user.email || "").toLowerCase() !== current) {
                const del = document.createElement("button");
                del.type = "button";
                del.className = "btn btn-sm btn-outline-danger";
                del.textContent = "Eliminar";
                del.addEventListener("click", async () => {
                    if (!confirm(`¿Eliminar a ${user.email}?`)) return;
                    say("Eliminando…");
                    const res = await fetch(api, {
                        method: "DELETE",
                        credentials: "same-origin",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: user.id }),
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok) { say(data.error || "No se pudo eliminar.", true); return; }
                    await refresh();
                });
                actions.append(del);
            } else {
                actions.textContent = "Tú";
            }
            row.append(email, created, actions);
            listBody.append(row);
        });
    }

    let creating = false;
    createForm?.addEventListener("submit", async event => {
        event.preventDefault();
        if (creating) return;
        creating = true;
        const submitButton = createForm.querySelector('[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        const email = createForm.querySelector('[name="email"]').value.trim();
        const password = createForm.querySelector('[name="password"]').value;
        say("Creando usuario…");
        try {
            const res = await fetch(api, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) { say(data.error || "No se pudo crear el usuario.", true); return; }
            createForm.reset();
            say(`Usuario ${data.user?.email || email} creado.`);
            await refresh();
        } catch {
            say("Error de red al crear el usuario.", true);
        } finally {
            creating = false;
            if (submitButton) submitButton.disabled = false;
        }
    });

    controller.refresh = refresh;
    await refresh();
}