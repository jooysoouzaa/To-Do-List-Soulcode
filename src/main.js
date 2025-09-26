import "./style.css";

function atualizarRelogio() {
  const relogioElement = document.getElementById("relogio");
  if (relogioElement) {
    const agora = new Date();
    const horaFormatada = agora.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    relogioElement.textContent = horaFormatada;
  }
}
atualizarRelogio();
setInterval(atualizarRelogio, 1000);

const STORAGE_KEY = "listaDeTarefas";

function carregarTarefas() {
  try {
    const tarefasJSON = localStorage.getItem(STORAGE_KEY);
    return tarefasJSON ? JSON.parse(tarefasJSON) : [];
  } catch (e) {
    console.error("Erro ao carregar tarefas do LocalStorage:", e);
    return [];
  }
}

function salvarTarefas(tarefas) {
  try {
    const tarefasJSON = JSON.stringify(tarefas);
    localStorage.setItem(STORAGE_KEY, tarefasJSON);
  } catch (e) {
    console.error("Erro ao salvar tarefas no LocalStorage:", e);
  }
}

let tarefas = carregarTarefas();

// --------------------------------------

let currentFilter = "Todas";

const btnNovaTarefa = document.getElementById("btn-nova-tarefa");
const modalNovaTarefa = document.getElementById("modal-nova-tarefa");
const btnVoltarNovaTarefa = document.getElementById("btn-voltar-nova-tarefa");
const formNovaTarefa = document.getElementById("form-nova-tarefa");
const listaTarefasBody = document.getElementById("lista-tarefas-body");

const modalConfirmacaoExclusao = document.getElementById(
  "modal-confirmacao-exclusao"
);
const btnConfirmarExclusao = document.getElementById("btn-confirmar-exclusao");
const btnCancelarExclusao = document.getElementById("btn-cancelar-exclusao");

const modalConfirmacaoConclusao = document.getElementById(
  "modal-confirmacao-conclusao"
);
const btnConfirmarConclusao = document.getElementById(
  "btn-confirmar-conclusao"
);
const btnCancelarConclusao = document.getElementById("btn-cancelar-conclusao");

const filtrosContainer = document.getElementById("filtros");
// --------------------------------------

function formatarData(timestamp) {
  const data = new Date(timestamp);
  return data
    .toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(",", "");
}

function encontrarTarefaIndex(id) {
  return tarefas.findIndex((t) => t.id === id);
}

// --------------------------------------

function atualizarEstiloFiltros(filtroAtivo) {
  document.querySelectorAll(".btn-filtro").forEach((btn) => {
    if (btn.getAttribute("data-filtro") === filtroAtivo) {
      // Estilo Ativo
      btn.classList.remove("bg-gray-200", "text-gray-700", "hover:bg-gray-300");
      btn.classList.add("bg-blue-600", "text-white");
    } else {
      // Estilo Inativo
      btn.classList.remove("bg-blue-600", "text-white");
      btn.classList.add("bg-gray-200", "text-gray-700", "hover:bg-gray-300");
    }
  });
}

// --------------------------------------

function renderizarTarefas() {
  listaTarefasBody.innerHTML = ""; // Limpa a tabela

  let tarefasFiltradas = tarefas;

  // APLICA O FILTRO
  if (currentFilter === "Pendentes") {
    tarefasFiltradas = tarefas.filter((t) => t.situacao === "Pendente");
  } else if (currentFilter === "Concluídas") {
    tarefasFiltradas = tarefas.filter((t) => t.situacao === "Concluída");
  }

  tarefasFiltradas.forEach((tarefa) => {
    const rowClass =
      tarefa.situacao === "Concluída"
        ? "text-gray-500 line-through"
        : "text-white";
    const situacaoClass =
      tarefa.situacao === "Concluída"
        ? "text-green-600 font-semibold"
        : "text-yellow-600 font-semibold";

    const row = document.createElement("tr");
    row.className = "transition duration-150";
    row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap ${rowClass}">${
      tarefa.titulo
    }</td>
            <td class="px-6 py-4 whitespace-nowrap ${rowClass}">${tarefa.descricao.substring(
      0,
      50
    )}${tarefa.descricao.length > 50 ? "..." : ""}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-white">${formatarData(
              tarefa.dataCriacao
            )}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm ${situacaoClass}">${
      tarefa.situacao
    }</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2 flex justify-center">
                <button data-id="${tarefa.id}" data-action="excluir" 
                        class="btn-excluir bg-red-100 text-red-600 p-2 rounded-full hover:bg-red-200 transition">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 10-2 0v6a1 1 0 102 0V8z" clip-rule="evenodd"></path></svg>
                </button>
                <button data-id="${tarefa.id}" data-action="concluir" ${
      tarefa.situacao === "Concluída" ? "disabled" : ""
    }
                        class="btn-concluir ${
                          tarefa.situacao === "Concluída"
                            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                            : "bg-green-100 text-green-600 hover:bg-green-200"
                        } p-2 rounded-full transition">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path></svg>
                </button>
            </td>
        `;
    listaTarefasBody.appendChild(row);
  });

  atualizarEstiloFiltros(currentFilter);
}

// --------------------------------------

function adicionarNovaTarefa(titulo, descricao) {
  const dataAtual = Date.now();
  const novaTarefa = {
    id: String(dataAtual),
    titulo: titulo,
    descricao: descricao,
    dataCriacao: dataAtual,
    situacao: "Pendente",
  };

  tarefas.unshift(novaTarefa);
  salvarTarefas(tarefas);

  if (currentFilter !== "Concluídas") {
    renderizarTarefas();
  } else {
    renderizarTarefas();
  }
}

function excluirTarefa(id) {
  tarefas = tarefas.filter((t) => t.id !== id);
  salvarTarefas(tarefas);
  renderizarTarefas();
  modalConfirmacaoExclusao.classList.add("hidden");
}

function concluirTarefa(id) {
  const index = encontrarTarefaIndex(id);
  if (index !== -1) {
    tarefas[index].situacao = "Concluída";
    salvarTarefas(tarefas);
    renderizarTarefas();
    modalConfirmacaoConclusao.classList.add("hidden");
  }
}

// --------------------------------------

btnNovaTarefa.addEventListener("click", () => {
  modalNovaTarefa.classList.remove("hidden");
});

btnVoltarNovaTarefa.addEventListener("click", () => {
  modalNovaTarefa.classList.add("hidden");
  formNovaTarefa.reset();
});

formNovaTarefa.addEventListener("submit", (e) => {
  e.preventDefault();
  const titulo = document.getElementById("titulo-tarefa").value.trim();
  const descricao = document.getElementById("descricao-tarefa").value.trim();

  if (titulo) {
    adicionarNovaTarefa(titulo, descricao);
    formNovaTarefa.reset();
    modalNovaTarefa.classList.add("hidden");
  }
});

listaTarefasBody.addEventListener("click", (e) => {
  const target = e.target.closest("button");
  if (!target) return;

  const tarefaId = target.getAttribute("data-id");
  const acao = target.getAttribute("data-action");

  if (!tarefaId) return;

  if (acao === "excluir") {
    btnConfirmarExclusao.setAttribute("data-tarefa-id", tarefaId);
    modalConfirmacaoExclusao.classList.remove("hidden");
  } else if (acao === "concluir" && !target.disabled) {
    btnConfirmarConclusao.setAttribute("data-tarefa-id", tarefaId);
    modalConfirmacaoConclusao.classList.remove("hidden");
  }
});

btnCancelarExclusao.addEventListener("click", () => {
  modalConfirmacaoExclusao.classList.add("hidden");
});

btnConfirmarExclusao.addEventListener("click", (e) => {
  const id = e.currentTarget.getAttribute("data-tarefa-id");
  if (id) {
    excluirTarefa(id);
  }
});

btnCancelarConclusao.addEventListener("click", () => {
  modalConfirmacaoConclusao.classList.add("hidden");
});

btnConfirmarConclusao.addEventListener("click", (e) => {
  const id = e.currentTarget.getAttribute("data-tarefa-id");
  if (id) {
    concluirTarefa(id);
  }
});

// --------------------------------------

filtrosContainer.addEventListener("click", (e) => {
  const target = e.target.closest(".btn-filtro");
  if (!target) return;

  const novoFiltro = target.getAttribute("data-filtro");
  if (novoFiltro && novoFiltro !== currentFilter) {
    currentFilter = novoFiltro;
    renderizarTarefas();
  }
});

renderizarTarefas();
